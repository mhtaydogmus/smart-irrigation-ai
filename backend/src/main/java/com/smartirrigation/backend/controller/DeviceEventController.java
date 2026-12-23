package com.smartirrigation.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smartirrigation.backend.dto.DeviceEventView;
import com.smartirrigation.backend.service.DeviceEventService;

/** Log of messages exchanged with the ESP32, from the device_events table. */
@RestController
@RequestMapping("/api/v1/device-events")
public class DeviceEventController {

    private static final int MAX_LIMIT = 500;

    private final DeviceEventService deviceEventService;

    public DeviceEventController(DeviceEventService deviceEventService) {
        this.deviceEventService = deviceEventService;
    }

    /** Newest first. */
    @GetMapping
    public List<DeviceEventView> latest(@RequestParam(defaultValue = "100") int limit) {
        return deviceEventService.latest(Math.max(1, Math.min(limit, MAX_LIMIT)));
    }
}
