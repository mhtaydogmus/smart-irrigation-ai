package com.smartirrigation.backend.dto;

import java.time.LocalDateTime;
import java.util.List;

/** @param dosageMl water delivered in valveSec at the configured flow rate, for display */
public record TreatmentRuleView(
        Long id,
        String diagnosis,
        int valveSec,
        int dosageMl,
        String deviceCommand,
        LocalDateTime updatedAt,
        List<String> labels) {
}
