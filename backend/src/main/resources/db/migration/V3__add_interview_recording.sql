ALTER TABLE interviews
    ADD COLUMN IF NOT EXISTS recording_file_path VARCHAR(500),
    ADD COLUMN IF NOT EXISTS recording_size_bytes BIGINT,
    ADD COLUMN IF NOT EXISTS recording_duration_seconds INTEGER;
