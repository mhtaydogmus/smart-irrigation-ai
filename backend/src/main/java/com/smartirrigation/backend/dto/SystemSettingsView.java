package com.smartirrigation.backend.dto;

import java.time.Instant;

public record SystemSettingsView(double minConfidence, Instant updatedAt) {
}
