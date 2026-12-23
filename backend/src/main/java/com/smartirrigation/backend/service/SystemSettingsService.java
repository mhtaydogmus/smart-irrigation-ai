package com.smartirrigation.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.smartirrigation.backend.dto.MinConfidenceUpdateRequest;
import com.smartirrigation.backend.dto.SystemSettingsView;
import com.smartirrigation.backend.entity.SystemSettings;
import com.smartirrigation.backend.repository.SystemSettingsRepository;

/** Reads and changes the single row of system_settings. Read on every scan, so changes apply immediately. */
@Service
public class SystemSettingsService {

    private static final Logger log = LoggerFactory.getLogger(SystemSettingsService.class);

    private final SystemSettingsRepository systemSettingsRepository;

    public SystemSettingsService(SystemSettingsRepository systemSettingsRepository) {
        this.systemSettingsRepository = systemSettingsRepository;
    }

    @Transactional(readOnly = true)
    public SystemSettingsView get() {
        SystemSettings s = load();
        return new SystemSettingsView(s.getMinConfidence(), s.getUpdatedAt());
    }

    @Transactional(readOnly = true)
    public double minConfidence() {
        return load().getMinConfidence();
    }

    @Transactional
    public SystemSettingsView updateMinConfidence(MinConfidenceUpdateRequest request) {
        Double value = request == null ? null : request.minConfidence();
        if (value == null || value.isNaN() || value < 0 || value > 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "minConfidence must be between 0 and 1");
        }
        SystemSettings s = load();
        double previous = s.getMinConfidence();
        s.updateMinConfidence(value);
        log.info("Minimum confidence changed {} -> {}", previous, value);
        return new SystemSettingsView(s.getMinConfidence(), s.getUpdatedAt());
    }

    private SystemSettings load() {
        return systemSettingsRepository.findById(SystemSettings.ID)
                .orElseThrow(() -> new IllegalStateException("system_settings row 1 is missing (see V5 migration)"));
    }
}
