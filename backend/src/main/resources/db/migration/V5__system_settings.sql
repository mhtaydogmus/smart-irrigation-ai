-- Adjustable system-wide decision settings. Single row (id = 1).
CREATE TABLE system_settings (
  id              SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  -- Uploaded photos diagnosed below this confidence send no command to the ESP32,
  -- and the frontend marks such results as "Inconclusive".
  min_confidence  DOUBLE PRECISION NOT NULL CHECK (min_confidence >= 0 AND min_confidence <= 1),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO system_settings (id, min_confidence) VALUES (1, 0.5);
