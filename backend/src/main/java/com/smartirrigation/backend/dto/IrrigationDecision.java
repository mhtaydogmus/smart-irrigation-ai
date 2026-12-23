package com.smartirrigation.backend.dto;

/**
 * @param ruleId        id of the matching row in treatment_rules, or null for unknown labels
 * @param deviceCommand ESP32 command keyword (HEALTHY, IRON, MAGNESIUM, POTASSIUM), or null for unknown labels
 */
public record IrrigationDecision(String stressType, String diagnosis, int dosageMl, int valveSec, String deviceCommand,
        Long ruleId) {
}
