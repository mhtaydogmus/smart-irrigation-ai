package com.smartirrigation.backend.dto;

import java.time.Instant;

import com.smartirrigation.backend.entity.DeviceEvent;

public record DeviceEventView(
        Long id,
        Instant createdAt,
        DeviceEvent.Direction direction,
        DeviceEvent.Type eventType,
        String topic,
        String payload,
        String mqttStatus,
        Long scanId) {

    public static DeviceEventView from(DeviceEvent e) {
        return new DeviceEventView(e.getId(), e.getCreatedAt(), e.getDirection(), e.getEventType(), e.getTopic(),
                e.getPayload(), e.getMqttStatus(), e.getScanId());
    }
}
