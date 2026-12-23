-- The ESP32 command keyword now lives next to the dosage, so the decision engine
-- reads everything about a treatment from the database.
ALTER TABLE treatment_rules ADD COLUMN device_command VARCHAR(20);

UPDATE treatment_rules SET device_command = 'HEALTHY'   WHERE id = 1;
UPDATE treatment_rules SET device_command = 'POTASSIUM' WHERE id = 2;
UPDATE treatment_rules SET device_command = 'MAGNESIUM' WHERE id = 3;
UPDATE treatment_rules SET device_command = 'IRON'      WHERE id = 4;

ALTER TABLE treatment_rules ALTER COLUMN device_command SET NOT NULL;

-- What happened to the ESP32 command of each scan (PUBLISHED, SIMULATED, SKIPPED, FAILED).
-- Rows saved before this migration have no status.
ALTER TABLE scan_results ADD COLUMN mqtt_status VARCHAR(20);

-- Back-fill the rule of rows saved before the decision engine recorded it.
UPDATE scan_results s
SET rule_id = l.rule_id
FROM rule_labels l
WHERE s.rule_id IS NULL AND l.label = lower(s.stress_type);
