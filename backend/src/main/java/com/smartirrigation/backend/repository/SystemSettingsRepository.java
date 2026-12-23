package com.smartirrigation.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartirrigation.backend.entity.SystemSettings;

public interface SystemSettingsRepository extends JpaRepository<SystemSettings, Short> {
}
