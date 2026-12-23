package com.smartirrigation.backend.repository;

import java.util.List;

import com.smartirrigation.backend.entity.TreatmentRule;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TreatmentRuleRepository extends JpaRepository<TreatmentRule, Long> {

    List<TreatmentRule> findAllByOrderByIdAsc();
}
