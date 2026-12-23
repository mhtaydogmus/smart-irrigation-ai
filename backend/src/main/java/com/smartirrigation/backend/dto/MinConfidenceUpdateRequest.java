package com.smartirrigation.backend.dto;

/** @param minConfidence between 0 and 1, e.g. 0.6 for 60% */
public record MinConfidenceUpdateRequest(Double minConfidence) {
}
