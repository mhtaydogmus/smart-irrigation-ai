package com.smartirrigation.backend.service;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import com.smartirrigation.backend.dto.DeviceEventView;
import com.smartirrigation.backend.dto.MqttDispatch;
import com.smartirrigation.backend.entity.DeviceEvent;
import com.smartirrigation.backend.entity.DeviceEvent.Direction;
import com.smartirrigation.backend.repository.DeviceEventRepository;

/**
 * Logs every message exchanged with the ESP32 to the device_events table. A failed insert is
 * logged and swallowed: the irrigation flow must never stop because the log could not be written.
 */
@Service
public class DeviceEventService {

    private static final Logger log = LoggerFactory.getLogger(DeviceEventService.class);
    private static final int MAX_PAYLOAD_LENGTH = 255;

    private final DeviceEventRepository deviceEventRepository;

    public DeviceEventService(DeviceEventRepository deviceEventRepository) {
        this.deviceEventRepository = deviceEventRepository;
    }

    /** Records a command the backend sent; a dispatch with no payload (nothing was sent) is ignored. */
    public void recordOutbound(DeviceEvent.Type type, MqttDispatch dispatch, Long scanId) {
        if (dispatch == null || dispatch.payload() == null) {
            return;
        }
        save(new DeviceEvent(Direction.OUTBOUND, type, dispatch.topic(), truncate(dispatch.payload()),
                dispatch.status().name(), scanId));
    }

    /** Records a status message the ESP32 published. */
    public void recordInbound(String topic, String payload) {
        save(new DeviceEvent(Direction.INBOUND, DeviceEvent.Type.ESP32_STATUS, topic, truncate(payload), null, null));
    }

    public List<DeviceEventView> latest(int limit) {
        return deviceEventRepository.findAllByOrderByCreatedAtDescIdDesc(PageRequest.of(0, limit)).stream()
                .map(DeviceEventView::from)
                .toList();
    }

    private void save(DeviceEvent event) {
        try {
            deviceEventRepository.save(event);
        } catch (Exception e) {
            log.error("Failed to save device event {} '{}', continuing", event.getEventType(), event.getPayload(), e);
        }
    }

    private static String truncate(String s) {
        return s.length() <= MAX_PAYLOAD_LENGTH ? s : s.substring(0, MAX_PAYLOAD_LENGTH);
    }
}
