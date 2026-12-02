package com.smartirrigation.backend.repository;

import com.smartirrigation.backend.entity.RuleLabel;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RuleLabelRepository extends JpaRepository<RuleLabel, String> {
}