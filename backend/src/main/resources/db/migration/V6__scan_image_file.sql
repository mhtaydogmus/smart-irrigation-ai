-- File name of the analysed photo inside the scan image directory (storage.image-directory).
-- Only the name is stored, never a path. NULL for scans saved before images were kept.
ALTER TABLE scan_results ADD COLUMN image_file VARCHAR(255);
