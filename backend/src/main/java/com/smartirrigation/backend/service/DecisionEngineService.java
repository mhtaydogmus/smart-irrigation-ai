package com.smartirrigation.backend.service;

import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartirrigation.backend.config.DecisionProperties;
import com.smartirrigation.backend.dto.IrrigationDecision;
import com.smartirrigation.backend.entity.TreatmentRule;
import com.smartirrigation.backend.repository.RuleLabelRepository;

/**
 * Turns an AI label into a treatment. The rules (diagnosis, valve seconds, ESP32 command) live in the
 * treatment_rules table and the labels that map to them in rule_labels, so a value changed in the
 * database applies to the next scan without a restart. The ml figure is derived from the seconds
 * and the configured flow rate.
 */
@Service
public class DecisionEngineService {

    private static final Logger log = LoggerFactory.getLogger(DecisionEngineService.class);

    private final double flowRateMlPerSec;
    private final RuleLabelRepository ruleLabelRepository;

    public DecisionEngineService(DecisionProperties props, RuleLabelRepository ruleLabelRepository) {
        if (props.flowRateMlPerSec() <= 0) {
            throw new IllegalStateException("decision.flow-rate-ml-per-sec must be > 0");
        }
        this.flowRateMlPerSec = props.flowRateMlPerSec();
        this.ruleLabelRepository = ruleLabelRepository;
    }

    @Transactional(readOnly = true)
    public IrrigationDecision decide(String stressType) {
        String label = stressType == null || stressType.isBlank()
                ? "unknown"
                : stressType.trim().toLowerCase(Locale.ROOT);

        TreatmentRule rule = ruleLabelRepository.findById(label).map(l -> l.getRule()).orElse(null);
        if (rule == null) {
            log.warn("Unknown stress type '{}' (no row in rule_labels), no nutrient/irrigation action taken", label);
            return new IrrigationDecision(label, "Unknown (" + label + ")", 0, 0, null, null);
        }

        int valveSec = rule.getValveSec();
        int dosageMl = (int) Math.round(valveSec * flowRateMlPerSec);
        return new IrrigationDecision(label, rule.getDiagnosis(), dosageMl, valveSec,
                rule.getDeviceCommand(), rule.getId());
    }
}
