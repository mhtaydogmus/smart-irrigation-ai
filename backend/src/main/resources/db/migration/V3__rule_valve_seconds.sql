-- Rules are now set as valve-open time in seconds, which is what the ESP32 receives.
-- Existing ml values are converted at the configured flow rate of 10 ml/s
-- (decision.flow-rate-ml-per-sec), so 40 ml -> 4 s and 30 ml -> 3 s.
ALTER TABLE treatment_rules RENAME COLUMN dosage_ml TO valve_sec;
ALTER TABLE treatment_rules RENAME CONSTRAINT treatment_rules_dosage_ml_check TO treatment_rules_valve_sec_check;
UPDATE treatment_rules SET valve_sec = CEIL(valve_sec / 10.0);
