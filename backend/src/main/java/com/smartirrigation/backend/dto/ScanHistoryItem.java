package com.smartirrigation.backend.dto;

import java.time.Instant;
import java.time.ZoneOffset;

import com.smartirrigation.backend.entity.ScanResult;

/** One saved scan, with the same field names as SnapshotResult so the frontend can treat both alike. */
public record ScanHistoryItem(
        Long id,
        String fileName,
        String stressType,
        String diagnosis,
        double confidence,
        String inferenceSource,
        int dosageMl,
        int valveSec,
        String mqttStatus,
        Long ruleId,
        Instant capturedAt,
        String imageUrl) {

    public static ScanHistoryItem from(ScanResult s) {
        return new ScanHistoryItem(s.getId(), s.getFileName(), s.getStressType(), s.getDiagnosis(),
                s.getConfidence(), s.getInferenceSource(), s.getDosageMl(), s.getValveSec(), s.getMqttStatus(),
                s.getRuleId(), s.getCapturedAt().toInstant(ZoneOffset.UTC),
                s.getImageFile() == null ? null : "/api/v1/scans/" + s.getId() + "/image");
    }
}
