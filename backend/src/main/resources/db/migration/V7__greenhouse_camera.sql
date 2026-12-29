-- Which camera of the edge computer "Scan with Greenhouse Camera" uses.
-- NULL = the edge service's own default (CAMERA_INDEX environment variable).
ALTER TABLE system_settings ADD COLUMN greenhouse_camera_index INT
  CHECK (greenhouse_camera_index >= 0);
