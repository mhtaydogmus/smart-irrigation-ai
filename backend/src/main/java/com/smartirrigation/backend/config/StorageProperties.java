package com.smartirrigation.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** @param imageDirectory where analysed scan photos are kept; empty means {@code <repo root>/scan-images} */
@ConfigurationProperties(prefix = "storage")
public record StorageProperties(String imageDirectory) {
}
