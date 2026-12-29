package com.smartirrigation.backend.service;

import java.nio.file.Path;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Base64;
import java.util.Locale;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.smartirrigation.backend.client.EdgeVisionClient;
import com.smartirrigation.backend.dto.CaptureResponse;
import com.smartirrigation.backend.dto.IrrigationDecision;
import com.smartirrigation.backend.dto.MqttDispatch;
import com.smartirrigation.backend.dto.SnapshotResult;
import com.smartirrigation.backend.entity.DeviceEvent;
import com.smartirrigation.backend.entity.ScanResult;
import com.smartirrigation.backend.exception.AiServiceException;
import com.smartirrigation.backend.exception.NoImageAvailableException;
import com.smartirrigation.backend.exception.SystemBusyException;
import com.smartirrigation.backend.repository.ScanResultRepository;
import com.smartirrigation.backend.state.LockHandle;
import com.smartirrigation.backend.store.SnapshotStore;

@Service
public class SnapshotService {

    private static final Logger log = LoggerFactory.getLogger(SnapshotService.class);
    static final String LATEST_IMAGE_URL = "/api/v1/diagnostics/latest-image";

    private final EdgeVisionClient edgeVisionClient;
    private final SnapshotStore snapshotStore;
    private final SystemStateService systemStateService;
    private final DecisionEngineService decisionEngineService;
    private final MqttPublisherService mqttPublisherService;
    private final ScanResultRepository scanResultRepository;
    private final SystemSettingsService systemSettingsService;
    private final DeviceEventService deviceEventService;
    private final ScanImageStorage scanImageStorage;

    public SnapshotService(EdgeVisionClient edgeVisionClient,
            SnapshotStore snapshotStore,
            SystemStateService systemStateService,
            DecisionEngineService decisionEngineService,
            MqttPublisherService mqttPublisherService,
            ScanResultRepository scanResultRepository,
            SystemSettingsService systemSettingsService,
            DeviceEventService deviceEventService,
            ScanImageStorage scanImageStorage) {
        this.edgeVisionClient = edgeVisionClient;
        this.snapshotStore = snapshotStore;
        this.systemStateService = systemStateService;
        this.decisionEngineService = decisionEngineService;
        this.mqttPublisherService = mqttPublisherService;
        this.scanResultRepository = scanResultRepository;
        this.systemSettingsService = systemSettingsService;
        this.deviceEventService = deviceEventService;
        this.scanImageStorage = scanImageStorage;
    }

    public SnapshotResult takeSnapshot() {
        return runScan(ScanTrigger.REST_API, null).orElseThrow(SystemBusyException::new);
    }

    /** The uploaded file's own name without any folder, cut to fit scan_results.file_name. For display only. */
    private static String displayName(String originalName, String fallback) {
        if (originalName == null) {
            return fallback;
        }
        String name = originalName.substring(
                Math.max(originalName.lastIndexOf('/'), originalName.lastIndexOf('\\')) + 1).trim();
        if (name.isEmpty()) {
            return fallback;
        }
        return name.length() > 255 ? name.substring(0, 255) : name;
    }

    public SnapshotResult analyzeImage(byte[] image, String originalName) {
    Optional<LockHandle> lock =
            systemStateService.tryAcquireLock("IMAGE_UPLOAD");

    if (lock.isEmpty()) {
        throw new SystemBusyException();
    }

    try {
        // Fotoğrafı AI servisine gönder.
        String imageBase64 = Base64.getEncoder().encodeToString(image);
        CaptureResponse analyzed = edgeVisionClient.analyzeImage(imageBase64);
        CaptureResponse capture = analyzed.withFileName(displayName(originalName, analyzed.fileName()));

        // Analiz edilen son görüntüyü kaydet.
        snapshotStore.save(capture);

        // AI sonucuna göre sulama önerisini hesapla.
        IrrigationDecision decision =
                decisionEngineService.decide(capture.stressType());
        MqttDispatch dispatch = publishIfConfident(capture, decision);
        Long scanId = saveScanResult(capture, decision, dispatch);
        deviceEventService.recordOutbound(DeviceEvent.Type.SCAN_COMMAND, dispatch, scanId);

        return new SnapshotResult(
                capture.fileName(),
                capture.stressDetected(),
                decision.stressType(),
                decision.diagnosis(),
                capture.confidence(),
                capture.inferenceSource(),
                decision.dosageMl(),
                decision.valveSec(),
                dispatch.status(),
                dispatch.payload(),
                capture.imageWidth(),
                capture.imageHeight(),
                decode(capture.imageBase64()).length,
                capture.capturedAt(),
                LATEST_IMAGE_URL
        );
    } finally {
        systemStateService.release(lock.get());
    }
}

    private MqttDispatch publishIfConfident(CaptureResponse capture, IrrigationDecision decision) {
        // Uploads below the minimum confidence (system_settings table) never reach the ESP32;
        // the frontend marks them as inconclusive.
        double minConfidence = systemSettingsService.minConfidence();
        if (capture.confidence() < minConfidence) {
            log.warn("Upload diagnosed as '{}' with only {} confidence (minimum {}), no ESP32 command sent",
                    decision.stressType(), capture.confidence(), minConfidence);
            return new MqttDispatch(MqttDispatch.Status.SKIPPED, null, null);
        }
        return mqttPublisherService.publish(decision);
    }

    public Optional<SnapshotResult> processDroppedImage(Path image) {
        return runScan(ScanTrigger.FOLDER_DROP, image.toAbsolutePath().toString());
    }

    public byte[] getLatestImage() {
        return snapshotStore.findLatest()
                .map(c -> decode(c.imageBase64()))
                .orElseThrow(NoImageAvailableException::new);
    }

    private Optional<SnapshotResult> runScan(ScanTrigger trigger, String imagePath) {
        Optional<LockHandle> lock = systemStateService.tryAcquireLock(trigger.name());
        if (lock.isEmpty()) {
            return Optional.empty();
        }

        SnapshotResult result;
        boolean released;
        try {
            result = executePipeline(imagePath);
        } finally {
            released = systemStateService.release(lock.get());
        }

        printSummary(trigger, result, released);
        return Optional.of(result);
    }

    private SnapshotResult executePipeline(String imagePath) {
        CaptureResponse capture = edgeVisionClient.capture(imagePath,
                imagePath == null ? systemSettingsService.greenhouseCameraIndex() : null);
        byte[] jpeg = decode(capture.imageBase64());
        snapshotStore.save(capture);

        IrrigationDecision decision = decisionEngineService.decide(capture.stressType());
        MqttDispatch dispatch = mqttPublisherService.publish(decision);
        Long scanId = saveScanResult(capture, decision, dispatch, jpeg);
        deviceEventService.recordOutbound(DeviceEvent.Type.SCAN_COMMAND, dispatch, scanId);

        return new SnapshotResult(
                capture.fileName(),
                capture.stressDetected(),
                decision.stressType(),
                decision.diagnosis(),
                capture.confidence(),
                capture.inferenceSource(),
                decision.dosageMl(),
                decision.valveSec(),
                dispatch.status(),
                dispatch.payload(),
                capture.imageWidth(),
                capture.imageHeight(),
                jpeg.length,
                capture.capturedAt(),
                LATEST_IMAGE_URL);
    }

    private Long saveScanResult(CaptureResponse capture, IrrigationDecision decision, MqttDispatch dispatch) {
        return saveScanResult(capture, decision, dispatch, decode(capture.imageBase64()));
    }

    /** Saves the photo to disk and the scan to scan_results; returns the new row id, or null if saving failed. */
    private Long saveScanResult(CaptureResponse capture, IrrigationDecision decision, MqttDispatch dispatch,
            byte[] jpeg) {
        try {
            String imageFile = scanImageStorage.save(jpeg).orElse(null);
            LocalDateTime capturedAt = capture.capturedAt() == null
                    ? LocalDateTime.now(ZoneOffset.UTC)
                    : LocalDateTime.ofInstant(capture.capturedAt(), ZoneOffset.UTC);
            return scanResultRepository.save(new ScanResult(
                    capture.fileName(),
                    capture.stressType() == null ? "unknown" : capture.stressType(),
                    capture.confidence(),
                    capture.inferenceSource() == null ? "unknown" : capture.inferenceSource(),
                    capturedAt,
                    decision.ruleId(),
                    decision.diagnosis(),
                    decision.dosageMl(),
                    decision.valveSec(),
                    dispatch.status().name(),
                    imageFile)).getId();
        } catch (Exception e) {
            log.error("Failed to save scan result, scan continues", e);
            return null;
        }
    }

    private static void printSummary(ScanTrigger trigger, SnapshotResult r, boolean released) {
        String action = switch (r.mqttStatus()) {
            case SKIPPED -> "Unknown label, no ESP32 command sent";
            case SIMULATED -> "[MQTT SIMULATION] " + r.mqttPayload();
            case PUBLISHED -> "[MQTT PUBLISHED] " + r.mqttPayload();
            case FAILED -> "[MQTT FAILED, broker unreachable] " + r.mqttPayload();
        };
        String diagnosis = "%s [label: %s] (%.1f%% confidence, %s inference)".formatted(
                r.diagnosis(), r.stressType(), r.confidence() * 100,
                r.inferenceSource() == null ? "unknown" : r.inferenceSource());
        String lock = released ? "BUSY -> IDLE" : "BUSY -> IDLE (already reset by failsafe)";

        log.info("""

                ==============================================================
                  SMART IRRIGATION - PROTOTYPE SCAN SUMMARY
                --------------------------------------------------------------
                  Trigger        : {}
                  File           : {}
                  AI Diagnosis   : {}
                  Stress         : {}
                  Decision       : dosage_ml={} -> valve_sec={}
                  Action         : {}
                  Lock           : {}
                  Image          : {}x{}, {} KB, captured {}
                ==============================================================""",
                trigger, r.fileName(), diagnosis, r.stressDetected() ? "DETECTED" : "none",
                r.dosageMl(), r.valveSec(), action, lock,
                r.imageWidth(), r.imageHeight(), String.format(Locale.ROOT, "%.1f", r.imageSizeBytes() / 1024.0),
                r.capturedAt());
    }

    private static byte[] decode(String base64) {
        try {
            return Base64.getDecoder().decode(base64);
        } catch (IllegalArgumentException e) {
            throw new AiServiceException("Edge vision service returned invalid Base64 image data", e);
        }
    }
}