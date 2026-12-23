package com.smartirrigation.backend.service;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.eclipse.paho.client.mqttv3.IMqttActionListener;
import org.eclipse.paho.client.mqttv3.IMqttDeliveryToken;
import org.eclipse.paho.client.mqttv3.IMqttToken;
import org.eclipse.paho.client.mqttv3.MqttAsyncClient;
import org.eclipse.paho.client.mqttv3.MqttCallbackExtended;
import org.eclipse.paho.client.mqttv3.MqttConnectOptions;
import org.eclipse.paho.client.mqttv3.MqttException;
import org.eclipse.paho.client.mqttv3.MqttMessage;
import org.eclipse.paho.client.mqttv3.persist.MemoryPersistence;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.smartirrigation.backend.config.MqttProperties;
import com.smartirrigation.backend.dto.IrrigationDecision;
import com.smartirrigation.backend.dto.MqttDispatch;
import com.smartirrigation.backend.dto.MqttDispatch.Status;

import jakarta.annotation.PreDestroy;

/**
 * Talks to the ESP32 over MQTT: publishes plain-text commands (IRON:3, MAGNESIUM:3, POTASSIUM:4, HEALTHY, STOP)
 * to the command topic and listens on the status topic for the ESP32's ACK / completion messages.
 */
@Service
public class MqttPublisherService implements MqttCallbackExtended {

    private static final Logger log = LoggerFactory.getLogger(MqttPublisherService.class);
    private static final int QOS_AT_LEAST_ONCE = 1;
    private static final boolean NOT_RETAINED = false;
    private static final int CONNECT_TIMEOUT_SEC = 5;
    private static final int KEEP_ALIVE_SEC = 30;
    private static final long PUBLISH_TIMEOUT_MS = 5000;
    private static final long DISCONNECT_TIMEOUT_MS = 2000;
    private static final Pattern LEADING_WORD = Pattern.compile("^[A-Z]+");

    public static final String STOP = "STOP";

    private final MqttProperties props;
    private final SystemStateService systemStateService;
    private final DeviceEventService deviceEventService;
    private final String clientId;
    private final List<String> completionKeywords;

    private MqttAsyncClient client;
    /** Once connected, Paho's automatic reconnect takes over; before that, the watchdog retries the first connect. */
    private volatile boolean everConnected;
    private volatile String lastStatusMessage;
    private volatile Instant lastStatusAt;

    public MqttPublisherService(MqttProperties props, SystemStateService systemStateService,
            DeviceEventService deviceEventService) {
        this.props = props;
        this.systemStateService = systemStateService;
        this.deviceEventService = deviceEventService;
        this.clientId = props.clientIdPrefix() + UUID.randomUUID();
        this.completionKeywords = props.completionKeywords().stream()
                .map(k -> k.trim().toUpperCase(Locale.ROOT))
                .toList();
        log.info("MQTT {} (broker={}, command topic={}, status topic={}, clientId={}, include-duration={})",
                props.enabled() ? "ENABLED" : "SIMULATION mode", props.broker().url(),
                props.topic().command(), props.topic().status(), clientId, props.payload().includeDuration());
    }

    // ------------------------------------------------------------------ publish

    /** Publishes the ESP32 command for a decision engine result. Unknown labels are not sent. */
    public MqttDispatch publish(IrrigationDecision decision) {
        String command = toCommand(decision);
        if (command == null) {
            log.info("No ESP32 command for unknown label '{}', nothing sent", decision.stressType());
            return new MqttDispatch(Status.SKIPPED, props.topic().command(), null);
        }
        return sendCommand(command);
    }

    /** Publishes the given plain-text payload as-is to the command topic (QoS 1, not retained). */
    public MqttDispatch sendCommand(String payload) {
        String topic = props.topic().command();

        if (!props.enabled()) {
            log.info("[MQTT SIMULATION] topic={} qos={} payload={}", topic, QOS_AT_LEAST_ONCE, payload);
            return new MqttDispatch(Status.SIMULATED, topic, payload);
        }

        try {
            MqttAsyncClient c = connectedClient();
            c.publish(topic, payload.getBytes(StandardCharsets.UTF_8), QOS_AT_LEAST_ONCE, NOT_RETAINED)
                    .waitForCompletion(PUBLISH_TIMEOUT_MS);
            log.info("[MQTT] Published to {}: {}", topic, payload);
            return new MqttDispatch(Status.PUBLISHED, topic, payload);
        } catch (MqttException e) {
            log.error("[MQTT] Publish of '{}' to {} via {} failed: {}", payload, topic, props.broker().url(), e.getMessage());
            return new MqttDispatch(Status.FAILED, topic, payload);
        }
    }

    String toCommand(IrrigationDecision decision) {
        String keyword = decision.deviceCommand();
        if (keyword == null) {
            return null;
        }
        if ("HEALTHY".equals(keyword)) {
            return keyword;
        }
        return keyword + ":" + (props.payload().includeDuration() ? String.valueOf(decision.valveSec()) : "");
    }

    // ------------------------------------------------------------------ connection

    @EventListener(ApplicationReadyEvent.class)
    public void start() {
        if (props.enabled()) {
            tryConnect();
        }
    }

    /** Retries the initial connect if the broker was unreachable at startup. */
    @Scheduled(fixedDelay = 15000, initialDelay = 15000)
    public void connectWatchdog() {
        if (props.enabled() && !everConnected) {
            tryConnect();
        }
    }

    private void tryConnect() {
        try {
            connectedClient();
        } catch (MqttException e) {
            log.warn("[MQTT] Could not connect to {} ({}), will retry", props.broker().url(), e.getMessage());
        }
    }

    private synchronized MqttAsyncClient connectedClient() throws MqttException {
        if (client == null) {
            client = new MqttAsyncClient(props.broker().url(), clientId, new MemoryPersistence());
            client.setCallback(this);
        }
        if (!client.isConnected() && !everConnected) {
            MqttConnectOptions options = new MqttConnectOptions();
            options.setAutomaticReconnect(true);
            options.setCleanSession(true);
            options.setConnectionTimeout(CONNECT_TIMEOUT_SEC);
            options.setKeepAliveInterval(KEEP_ALIVE_SEC);
            client.connect(options).waitForCompletion((CONNECT_TIMEOUT_SEC + 1) * 1000L);
        }
        if (!client.isConnected()) {
            throw new MqttException(MqttException.REASON_CODE_CLIENT_NOT_CONNECTED);
        }
        return client;
    }

    @Override
    public void connectComplete(boolean reconnect, String serverURI) {
        everConnected = true;
        log.info("[MQTT] {} to {} as {}", reconnect ? "Reconnected" : "Connected", serverURI, clientId);
        // Clean session: subscriptions are lost on every (re)connect, so always re-subscribe.
        // Async on purpose: blocking inside a Paho callback thread can deadlock.
        String statusTopic = props.topic().status();
        try {
            client.subscribe(statusTopic, QOS_AT_LEAST_ONCE, null, new IMqttActionListener() {
                @Override
                public void onSuccess(IMqttToken token) {
                    log.info("[MQTT] Subscribed to ESP32 status topic {}", statusTopic);
                }

                @Override
                public void onFailure(IMqttToken token, Throwable e) {
                    log.error("[MQTT] Subscribe to {} failed: {}", statusTopic, e.getMessage());
                }
            });
        } catch (MqttException e) {
            log.error("[MQTT] Subscribe to {} failed: {}", statusTopic, e.getMessage());
        }
    }

    @Override
    public void connectionLost(Throwable cause) {
        log.warn("[MQTT] Connection to {} lost ({}), automatic reconnect in progress",
                props.broker().url(), cause == null ? "unknown cause" : cause.getMessage());
    }

    // ------------------------------------------------------------------ subscribe

    @Override
    public void messageArrived(String topic, MqttMessage message) {
        String payload = new String(message.getPayload(), StandardCharsets.UTF_8).trim();
        lastStatusMessage = payload;
        lastStatusAt = Instant.now();
        log.info("[ESP32 STATUS] Received: {}", payload);
        deviceEventService.recordInbound(topic, payload);

        if (isCompletion(payload)) {
            systemStateService.forceIdle("ESP32 status '" + payload + "'");
        }
    }

    private boolean isCompletion(String payload) {
        Matcher m = LEADING_WORD.matcher(payload.toUpperCase(Locale.ROOT));
        return m.find() && completionKeywords.contains(m.group());
    }

    @Override
    public void deliveryComplete(IMqttDeliveryToken token) {
        // QoS 1 completion is awaited synchronously in sendCommand
    }

    // ------------------------------------------------------------------ info / shutdown

    public boolean isConnected() {
        MqttAsyncClient c = client;
        return c != null && c.isConnected();
    }

    public String clientId() {
        return clientId;
    }

    public String lastStatusMessage() {
        return lastStatusMessage;
    }

    public Instant lastStatusAt() {
        return lastStatusAt;
    }

    @PreDestroy
    synchronized void shutdown() {
        if (client == null) {
            return;
        }
        try {
            if (client.isConnected()) {
                client.disconnect().waitForCompletion(DISCONNECT_TIMEOUT_MS);
            }
            client.close(true);
        } catch (MqttException e) {
            log.warn("[MQTT] Error while closing client: {}", e.getMessage());
        }
    }
}
