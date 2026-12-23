package com.smartirrigation.backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "scan_results")
public class ScanResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "file_name", nullable = false)
    private String fileName;

    @Column(name = "stress_type", nullable = false)
    private String stressType;

    @Column(nullable = false)
    private double confidence;

    @Column(name = "inference_source", nullable = false)
    private String inferenceSource;

    /** UTC. */
    @Column(name = "captured_at", nullable = false)
    private LocalDateTime capturedAt;

    @Column(name = "rule_id")
    private Long ruleId;

    @Column(nullable = false)
    private String diagnosis;

    @Column(name = "dosage_ml", nullable = false)
    private int dosageMl;

    @Column(name = "valve_sec", nullable = false)
    private int valveSec;

    @Column(name = "mqtt_status")
    private String mqttStatus;

    /** File name inside the scan image directory, or null if the photo was not kept. */
    @Column(name = "image_file")
    private String imageFile;

    protected ScanResult() {
    }

    public ScanResult(String fileName, String stressType, double confidence, String inferenceSource,
            LocalDateTime capturedAt, Long ruleId, String diagnosis, int dosageMl, int valveSec, String mqttStatus,
            String imageFile) {
        this.fileName = fileName;
        this.stressType = stressType;
        this.confidence = confidence;
        this.inferenceSource = inferenceSource;
        this.capturedAt = capturedAt;
        this.ruleId = ruleId;
        this.diagnosis = diagnosis;
        this.dosageMl = dosageMl;
        this.valveSec = valveSec;
        this.mqttStatus = mqttStatus;
        this.imageFile = imageFile;
    }

    public Long getId() {
        return id;
    }

    public String getFileName() {
        return fileName;
    }

    public String getStressType() {
        return stressType;
    }

    public double getConfidence() {
        return confidence;
    }

    public String getInferenceSource() {
        return inferenceSource;
    }

    public LocalDateTime getCapturedAt() {
        return capturedAt;
    }

    public Long getRuleId() {
        return ruleId;
    }

    public String getDiagnosis() {
        return diagnosis;
    }

    public int getDosageMl() {
        return dosageMl;
    }

    public int getValveSec() {
        return valveSec;
    }

    public String getMqttStatus() {
        return mqttStatus;
    }

    public String getImageFile() {
        return imageFile;
    }
}
