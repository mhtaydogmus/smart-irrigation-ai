package com.smartirrigation.backend.controller;

import java.time.Instant;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.smartirrigation.backend.dto.MqttDispatch;
import com.smartirrigation.backend.entity.DeviceEvent;
import com.smartirrigation.backend.service.DeviceEventService;
import com.smartirrigation.backend.service.MqttPublisherService;
import com.smartirrigation.backend.service.SystemStateService;
import com.smartirrigation.backend.state.SystemState;

@RestController
@RequestMapping("/api/v1/mqtt")
public class MqttController {

    private static final int MAX_COMMAND_LENGTH = 64;

    public record MqttStatus(boolean connected, String clientId, SystemState state,
                             String lastEsp32Status, Instant lastEsp32StatusAt) {
    }

    private final MqttPublisherService mqttPublisherService;
    private final SystemStateService systemStateService;
    private final DeviceEventService deviceEventService;

    public MqttController(MqttPublisherService mqttPublisherService, SystemStateService systemStateService,
            DeviceEventService deviceEventService) {
        this.mqttPublisherService = mqttPublisherService;
        this.systemStateService = systemStateService;
        this.deviceEventService = deviceEventService;
    }

    /** Sends a raw command (e.g. IRON:3, HEALTHY, STOP) straight to the ESP32, bypassing the scan pipeline. */
    @PostMapping("/test")
    public MqttDispatch test(@RequestParam String command) {
        String payload = command.trim();
        if (payload.isEmpty() || payload.length() > MAX_COMMAND_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "command must be 1-" + MAX_COMMAND_LENGTH + " characters, e.g. IRON:3");
        }
        MqttDispatch dispatch = mqttPublisherService.sendCommand(payload);
        deviceEventService.recordOutbound(DeviceEvent.Type.TEST_COMMAND, dispatch, null);
        return dispatch;
    }

    /** Connection state and the last message the ESP32 sent on the status topic. */
    @GetMapping("/status")
    public MqttStatus status() {
        return new MqttStatus(mqttPublisherService.isConnected(), mqttPublisherService.clientId(),
                systemStateService.getState(), mqttPublisherService.lastStatusMessage(),
                mqttPublisherService.lastStatusAt());
    }
}
