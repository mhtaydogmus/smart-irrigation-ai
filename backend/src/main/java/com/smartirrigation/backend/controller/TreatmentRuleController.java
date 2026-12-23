package com.smartirrigation.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartirrigation.backend.dto.DurationUpdateRequest;
import com.smartirrigation.backend.dto.TreatmentRuleView;
import com.smartirrigation.backend.service.TreatmentRuleService;

/** Dosage rules stored in the treatment_rules table. */
@RestController
@RequestMapping("/api/v1/rules")
public class TreatmentRuleController {

    private final TreatmentRuleService treatmentRuleService;

    public TreatmentRuleController(TreatmentRuleService treatmentRuleService) {
        this.treatmentRuleService = treatmentRuleService;
    }

    @GetMapping
    public List<TreatmentRuleView> list() {
        return treatmentRuleService.findAll();
    }

    /** Changes how long the valve opens for a rule; the next scan uses it. Body: {"valveSec": 4} */
    @PutMapping("/{id}/valve-sec")
    public TreatmentRuleView updateValveSec(@PathVariable Long id, @RequestBody DurationUpdateRequest request) {
        return treatmentRuleService.updateValveSec(id, request);
    }
}
