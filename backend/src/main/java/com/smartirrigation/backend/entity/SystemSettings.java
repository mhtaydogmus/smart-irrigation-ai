package com.smartirrigation.backend.entity;

import java.time.Instant;

import jakarta.persistence.*;

/** The single row of the system_settings table. */
@Entity
@Table(name = "system_settings")
public class SystemSettings {

    public static final short ID = 1;

    @Id
    private Short id;

    @Column(name = "min_confidence", nullable = false)
    private double minConfidence;

    /** Null = the edge service's default camera. */
    @Column(name = "greenhouse_camera_index")
    private Integer greenhouseCameraIndex;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected SystemSettings() {
    }

    public double getMinConfidence() {
        return minConfidence;
    }

    public Integer getGreenhouseCameraIndex() {
        return greenhouseCameraIndex;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void updateMinConfidence(double minConfidence) {
        this.minConfidence = minConfidence;
        this.updatedAt = Instant.now();
    }

    public void updateGreenhouseCameraIndex(Integer greenhouseCameraIndex) {
        this.greenhouseCameraIndex = greenhouseCameraIndex;
        this.updatedAt = Instant.now();
    }
}
