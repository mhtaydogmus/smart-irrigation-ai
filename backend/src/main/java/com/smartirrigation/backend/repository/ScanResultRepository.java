package com.smartirrigation.backend.repository;

import java.util.List;

import com.smartirrigation.backend.entity.ScanResult;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ScanResultRepository extends JpaRepository<ScanResult, Long> {

    List<ScanResult> findAllByOrderByCapturedAtAscIdAsc();
}
