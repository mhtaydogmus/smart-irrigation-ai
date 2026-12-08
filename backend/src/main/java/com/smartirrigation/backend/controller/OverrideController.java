package com.smartirrigation.backend.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartirrigation.backend.dto.MqttDispatch;
import com.smartirrigation.backend.service.MqttPublisherService;
import com.smartirrigation.backend.service.SystemStateService;
import com.smartirrigation.backend.state.SystemState;

@RestController
@RequestMapping("/api/v1/override")
public class OverrideController {

    private static final Logger log = LoggerFactory.getLogger(OverrideController.class);

    public record StopResponse(MqttDispatch mqtt, boolean busyLockReleased, SystemState state) {
    }

    private final MqttPublisherService mqttPublisherService;
    private final SystemStateService systemStateService;

    public OverrideController(MqttPublisherService mqttPublisherService, SystemStateService systemStateService) {
        this.mqttPublisherService = mqttPublisherService;
        this.systemStateService = systemStateService;
    }

    /** Emergency / manual stop: publishes STOP to the ESP32 and resets the system to IDLE. */
    @PostMapping("/stop")
    public StopResponse stop() {
        log.warn("MANUAL OVERRIDE: STOP requested");
        MqttDispatch dispatch = mqttPublisherService.sendCommand(MqttPublisherService.STOP);
        boolean released = systemStateService.forceIdle("manual STOP override");
        return new StopResponse(dispatch, released, systemStateService.getState());
    }
}
