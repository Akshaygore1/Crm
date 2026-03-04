-- Up Migration
-- Update appointment status constraint to include 'confirmed' and 'in-progress' statuses

-- Drop the existing check constraint
ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_status_check;

-- Add the updated check constraint with new statuses
ALTER TABLE appointments 
  ADD CONSTRAINT appointments_status_check 
  CHECK (status IN ('scheduled', 'confirmed', 'in-progress', 'completed', 'cancelled', 'no-show'));

-- Down Migration
-- ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_status_check;
-- ALTER TABLE appointments 
--   ADD CONSTRAINT appointments_status_check 
--   CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no-show'));
