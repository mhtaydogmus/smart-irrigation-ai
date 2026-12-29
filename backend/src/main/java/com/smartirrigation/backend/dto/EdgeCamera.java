package com.smartirrigation.backend.dto;

/**
 * A camera connected to the edge computer.
 *
 * @param previewBase64 small JPEG taken during detection, so the user can tell the cameras apart
 */
public record EdgeCamera(int index, String previewBase64) {
}
