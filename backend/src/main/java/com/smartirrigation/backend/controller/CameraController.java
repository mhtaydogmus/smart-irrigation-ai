package com.smartirrigation.backend.controller;

import java.util.List;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartirrigation.backend.client.EdgeVisionClient;
import com.smartirrigation.backend.dto.EdgeCamera;

/** Cameras connected to the edge computer. */
@RestController
@RequestMapping("/api/v1/cameras")
public class CameraController {

    private final EdgeVisionClient edgeVisionClient;

    public CameraController(EdgeVisionClient edgeVisionClient) {
        this.edgeVisionClient = edgeVisionClient;
    }

    /** Opens each camera briefly for a preview photo. Runs no analysis and sends no ESP32 command. */
    @GetMapping
    public ResponseEntity<List<EdgeCamera>> detect() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(edgeVisionClient.detectCameras());
    }
}
