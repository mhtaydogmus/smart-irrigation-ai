package com.smartirrigation.backend.dto;

import java.time.Instant;

/** @param greenhouseCameraIndex null when the edge service's default camera is used */
public record SystemSettingsView(double minConfidence, Integer greenhouseCameraIndex, Instant updatedAt) {
}
