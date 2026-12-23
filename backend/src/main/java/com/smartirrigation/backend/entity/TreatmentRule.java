package com.smartirrigation.backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "treatment_rules")
public class TreatmentRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String diagnosis;

    /** How long the ESP32 opens the valve for this treatment. */
    @Column(name = "valve_sec", nullable = false)
    private int valveSec;

    /** ESP32 command keyword: HEALTHY, IRON, MAGNESIUM or POTASSIUM. */
    @Column(name = "device_command", nullable = false)
    private String deviceCommand;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    protected TreatmentRule() {
    }

    public Long getId() {
        return id;
    }

    public String getDiagnosis() {
        return diagnosis;
    }

    public int getValveSec() {
        return valveSec;
    }

    public String getDeviceCommand() {
        return deviceCommand;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void updateValveSec(int valveSec) {
        this.valveSec = valveSec;
        this.updatedAt = LocalDateTime.now();
    }
}
