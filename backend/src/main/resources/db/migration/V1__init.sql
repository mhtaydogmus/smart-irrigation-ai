CREATE TABLE treatment_rules (
  id          BIGSERIAL PRIMARY KEY,
  diagnosis   VARCHAR(100) NOT NULL,
  dosage_ml   INT NOT NULL CHECK (dosage_ml >= 0),
  source      VARCHAR(255),
  updated_at  TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE rule_labels (
  label    VARCHAR(100) PRIMARY KEY,
  rule_id  BIGINT NOT NULL REFERENCES treatment_rules(id)
);

CREATE TABLE scan_results (
  id                BIGSERIAL PRIMARY KEY,
  file_name         VARCHAR(255) NOT NULL,
  stress_type       VARCHAR(100) NOT NULL,
  confidence        DOUBLE PRECISION NOT NULL,
  inference_source  VARCHAR(20) NOT NULL,
  captured_at       TIMESTAMP NOT NULL,
  rule_id           BIGINT REFERENCES treatment_rules(id),
  diagnosis         VARCHAR(100) NOT NULL,
  dosage_ml         INT NOT NULL,
  valve_sec         INT NOT NULL,
  created_at        TIMESTAMP NOT NULL DEFAULT now()
);

INSERT INTO treatment_rules (id, diagnosis, dosage_ml) VALUES
 (1,'Healthy',0),
 (2,'K (Potassium Deficiency)',40),
 (3,'Mg (Magnesium Deficiency)',30),
 (4,'Fe (Iron Deficiency)',30);

INSERT INTO rule_labels (label, rule_id) VALUES
 ('healthy',1),
 ('k',2),('potassium_deficiency',2),('potassium',2),
 ('mg',3),('magnesium_deficiency',3),('magnesium',3),
 ('fe',4),('iron_deficiency',4),('iron',4);

SELECT setval(pg_get_serial_sequence('treatment_rules','id'), 4);