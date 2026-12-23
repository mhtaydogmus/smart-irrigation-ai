package com.smartirrigation.backend.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.smartirrigation.backend.config.DecisionProperties;
import com.smartirrigation.backend.dto.DurationUpdateRequest;
import com.smartirrigation.backend.dto.TreatmentRuleView;
import com.smartirrigation.backend.entity.RuleLabel;
import com.smartirrigation.backend.entity.TreatmentRule;
import com.smartirrigation.backend.repository.RuleLabelRepository;
import com.smartirrigation.backend.repository.TreatmentRuleRepository;

@Service
public class TreatmentRuleService {

    private static final Logger log = LoggerFactory.getLogger(TreatmentRuleService.class);
    /** Upper bound so a typo cannot keep the valve open for minutes. */
    static final int MAX_VALVE_SEC = 60;

    private final TreatmentRuleRepository treatmentRuleRepository;
    private final RuleLabelRepository ruleLabelRepository;
    private final double flowRateMlPerSec;

    public TreatmentRuleService(TreatmentRuleRepository treatmentRuleRepository,
            RuleLabelRepository ruleLabelRepository, DecisionProperties decisionProperties) {
        this.treatmentRuleRepository = treatmentRuleRepository;
        this.ruleLabelRepository = ruleLabelRepository;
        this.flowRateMlPerSec = decisionProperties.flowRateMlPerSec();
    }

    @Transactional(readOnly = true)
    public List<TreatmentRuleView> findAll() {
        Map<Long, List<String>> labelsByRule = ruleLabelRepository.findAll().stream()
                .collect(Collectors.groupingBy(l -> l.getRule().getId(),
                        Collectors.mapping(RuleLabel::getLabel, Collectors.toList())));
        return treatmentRuleRepository.findAllByOrderByIdAsc().stream()
                .map(r -> toView(r, labelsByRule.getOrDefault(r.getId(), List.of())))
                .toList();
    }

    @Transactional
    public TreatmentRuleView updateValveSec(Long id, DurationUpdateRequest request) {
        if (request == null || request.valveSec() == null
                || request.valveSec() < 0 || request.valveSec() > MAX_VALVE_SEC) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "valveSec must be between 0 and " + MAX_VALVE_SEC);
        }
        TreatmentRule rule = treatmentRuleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No treatment rule with id " + id));

        int previous = rule.getValveSec();
        rule.updateValveSec(request.valveSec());
        log.info("Treatment rule {} ({}) valve time changed {} s -> {} s", id, rule.getDiagnosis(), previous,
                request.valveSec());

        List<String> labels = ruleLabelRepository.findAll().stream()
                .filter(l -> l.getRule().getId().equals(id))
                .map(RuleLabel::getLabel)
                .toList();
        return toView(rule, labels);
    }

    private TreatmentRuleView toView(TreatmentRule r, List<String> labels) {
        return new TreatmentRuleView(r.getId(), r.getDiagnosis(), r.getValveSec(),
                (int) Math.round(r.getValveSec() * flowRateMlPerSec), r.getDeviceCommand(), r.getUpdatedAt(), labels);
    }
}
