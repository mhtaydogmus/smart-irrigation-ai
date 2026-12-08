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

    protected ScanResult() {
    }

    public ScanResult(String fileName, String stressType, double confidence, String inferenceSource,
            LocalDateTime capturedAt, String diagnosis, int dosageMl, int valveSec) {
        this.fileName = fileName;
        this.stressType = stressType;
        this.confidence = confidence;
        this.inferenceSource = inferenceSource;
        this.capturedAt = capturedAt;
        this.diagnosis = diagnosis;
        this.dosageMl = dosageMl;
        this.valveSec = valveSec;
    }

    public Long getId() {
        return id;
    }
}