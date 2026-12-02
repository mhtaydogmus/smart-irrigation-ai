package com.smartirrigation.backend.service;

import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.smartirrigation.backend.config.DecisionProperties;
import com.smartirrigation.backend.dto.IrrigationDecision;
import com.smartirrigation.backend.entity.RuleLabel;
import com.smartirrigation.backend.repository.RuleLabelRepository;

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

    public IrrigationDecision decide(String stressType) {
        String label = stressType == null || stressType.isBlank()
                ? "unknown"
                : stressType.trim().toLowerCase(Locale.ROOT);

        RuleLabel ruleLabel = ruleLabelRepository.findById(label).orElse(null);
        if (ruleLabel == null) {
            log.warn("Unknown stress type '{}' (expected Healthy, K, Mg or Fe), no nutrient/irrigation action taken",
                    label);
            return new IrrigationDecision(label, "Unknown (" + label + ")", 0, 0);
        }

        int dosageMl = ruleLabel.getRule().getDosageMl();
        String diagnosis = ruleLabel.getRule().getDiagnosis();
        int valveSec = (int) Math.ceil(dosageMl / flowRateMlPerSec);
        return new IrrigationDecision(label, diagnosis, dosageMl, valveSec);
    }
}