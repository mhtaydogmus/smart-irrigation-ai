package com.smartirrigation.backend.repository;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.smartirrigation.backend.entity.DeviceEvent;

public interface DeviceEventRepository extends JpaRepository<DeviceEvent, Long> {

    List<DeviceEvent> findAllByOrderByCreatedAtDescIdDesc(Pageable pageable);
}
