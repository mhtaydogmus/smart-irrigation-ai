package com.smartirrigation.backend.dto;

/** @param cameraIndex camera number on the edge computer, or null for the edge service's default */
public record GreenhouseCameraUpdateRequest(Integer cameraIndex) {
}
