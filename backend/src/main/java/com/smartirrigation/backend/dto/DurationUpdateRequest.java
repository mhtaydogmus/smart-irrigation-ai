package com.smartirrigation.backend.dto;

/** @param valveSec how long the ESP32 opens the valve, in whole seconds */
public record DurationUpdateRequest(Integer valveSec) {
}
