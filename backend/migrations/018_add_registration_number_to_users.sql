-- Up Migration: Add registration number field to users table for doctors

ALTER TABLE users ADD COLUMN IF NOT EXISTS registration_number VARCHAR(50);

-- Add index for registration number
CREATE INDEX IF NOT EXISTS idx_users_registration_number ON users(registration_number);

-- Down Migration
-- DROP INDEX IF EXISTS idx_users_registration_number;
-- ALTER TABLE users DROP COLUMN IF EXISTS registration_number;
