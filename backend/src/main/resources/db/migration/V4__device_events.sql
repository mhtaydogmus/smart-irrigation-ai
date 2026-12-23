-- Everything exchanged with the ESP32: commands the backend sent (after a scan, a manual
-- STOP or a test command) and status messages the ESP32 sent back (ACK, DONE, ...).
CREATE TABLE device_events (
  id           BIGSERIAL PRIMARY KEY,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  direction    VARCHAR(10) NOT NULL CHECK (direction IN ('OUTBOUND', 'INBOUND')),
  event_type   VARCHAR(20) NOT NULL CHECK (event_type IN ('SCAN_COMMAND', 'MANUAL_STOP', 'TEST_COMMAND', 'ESP32_STATUS')),
  topic        VARCHAR(255),
  payload      VARCHAR(255),
  -- PUBLISHED, SIMULATED or FAILED for outbound commands; NULL for inbound messages
  mqtt_status  VARCHAR(20),
  scan_id      BIGINT REFERENCES scan_results(id) ON DELETE SET NULL
);

CREATE INDEX device_events_created_at_idx ON device_events (created_at DESC);
CREATE INDEX device_events_scan_id_idx ON device_events (scan_id);
