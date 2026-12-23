package com.smartirrigation.backend.entity;

import java.time.Instant;

import jakarta.persistence.*;

/** One message exchanged with the ESP32 over MQTT. */
@Entity
@Table(name = "device_events")
public class DeviceEvent {

    public enum Direction { OUTBOUND, INBOUND }

    public enum Type { SCAN_COMMAND, MANUAL_STOP, TEST_COMMAND, ESP32_STATUS }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Direction direction;

    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false)
    private Type eventType;

    private String topic;

    private String payload;

    @Column(name = "mqtt_status")
    private String mqttStatus;

    @Column(name = "scan_id")
    private Long scanId;

    protected DeviceEvent() {
    }

    public DeviceEvent(Direction direction, Type eventType, String topic, String payload, String mqttStatus,
            Long scanId) {
        this.createdAt = Instant.now();
        this.direction = direction;
        this.eventType = eventType;
        this.topic = topic;
        this.payload = payload;
        this.mqttStatus = mqttStatus;
        this.scanId = scanId;
    }

    public Long getId() {
        return id;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Direction getDirection() {
        return direction;
    }

    public Type getEventType() {
        return eventType;
    }

    public String getTopic() {
        return topic;
    }

    public String getPayload() {
        return payload;
    }

    public String getMqttStatus() {
        return mqttStatus;
    }

    public Long getScanId() {
        return scanId;
    }
}
