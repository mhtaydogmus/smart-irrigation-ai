package com.smartirrigation.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "treatment_rules")
public class TreatmentRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String diagnosis;

    @Column(name = "dosage_ml", nullable = false)
    private int dosageMl;

    private String source;

    protected TreatmentRule() {
    }

    public Long getId() {
        return id;
    }

    public String getDiagnosis() {
        return diagnosis;
    }

    public int getDosageMl() {
        return dosageMl;
    }

    public String getSource() {
        return source;
    }
}