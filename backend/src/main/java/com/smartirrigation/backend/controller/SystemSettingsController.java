package com.smartirrigation.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartirrigation.backend.dto.GreenhouseCameraUpdateRequest;
import com.smartirrigation.backend.dto.MinConfidenceUpdateRequest;
import com.smartirrigation.backend.dto.SystemSettingsView;
import com.smartirrigation.backend.service.SystemSettingsService;

/** System-wide decision settings from the system_settings table. */
@RestController
@RequestMapping("/api/v1/settings")
public class SystemSettingsController {

    private final SystemSettingsService systemSettingsService;

    public SystemSettingsController(SystemSettingsService systemSettingsService) {
        this.systemSettingsService = systemSettingsService;
    }

    @GetMapping
    public SystemSettingsView get() {
        return systemSettingsService.get();
    }

    /** Body: {"minConfidence": 0.6} */
    @PutMapping("/min-confidence")
    public SystemSettingsView updateMinConfidence(@RequestBody MinConfidenceUpdateRequest request) {
        return systemSettingsService.updateMinConfidence(request);
    }

    /** Body: {"cameraIndex": 1}, or null for the edge service's default camera */
    @PutMapping("/greenhouse-camera")
    public SystemSettingsView updateGreenhouseCamera(@RequestBody GreenhouseCameraUpdateRequest request) {
        return systemSettingsService.updateGreenhouseCamera(request);
    }
}
