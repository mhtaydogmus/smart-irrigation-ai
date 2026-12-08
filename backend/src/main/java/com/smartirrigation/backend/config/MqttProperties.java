package com.smartirrigation.backend.config;

import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

@ConfigurationProperties(prefix = "mqtt")
public record MqttProperties(
        boolean enabled,
        @DefaultValue Broker broker,
        @DefaultValue Topic topic,
        @DefaultValue Payload payload,
        @DefaultValue("feng497-backend-") String clientIdPrefix,
        @DefaultValue({"DONE", "COMPLETED", "OK", "IDLE"}) List<String> completionKeywords) {

    public record Broker(@DefaultValue("tcp://broker.hivemq.com:1883") String url) {
    }

    public record Topic(
            @DefaultValue("FENG497projectSI/greenhouse/user1/command") String command,
            @DefaultValue("FENG497projectSI/greenhouse/user1/status") String status) {
    }

    /**
     * @param includeDuration true sends "IRON:3", false sends "IRON:" (HEALTHY and STOP never carry a value)
     */
    public record Payload(@DefaultValue("true") boolean includeDuration) {
    }
}
