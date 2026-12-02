package com.smartirrigation.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "rule_labels")
public class RuleLabel {

    @Id
    private String label;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "rule_id", nullable = false)
    private TreatmentRule rule;

    protected RuleLabel() {
    }

    public String getLabel() {
        return label;
    }

    public TreatmentRule getRule() {
        return rule;
    }
}