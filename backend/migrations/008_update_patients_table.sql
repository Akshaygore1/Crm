-- Up Migration
-- Add additional fields to patients table for hospital CRM

ALTER TABLE patients
  ADD COLUMN medical_record_number VARCHAR(50) UNIQUE,
  ADD COLUMN insurance_provider VARCHAR(255),
  ADD COLUMN insurance_id VARCHAR(100),
  ADD COLUMN insurance_group_number VARCHAR(100),
  ADD COLUMN occupation VARCHAR(255),
  ADD COLUMN marital_status VARCHAR(20) CHECK (marital_status IN ('single', 'married', 'divorced', 'widowed', 'other')),
  ADD COLUMN preferred_language VARCHAR(50) DEFAULT 'English',
  ADD COLUMN preferred_contact_method VARCHAR(20) DEFAULT 'phone' CHECK (preferred_contact_method IN ('phone', 'email', 'sms', 'whatsapp')),
  ADD COLUMN notes TEXT,
  ADD COLUMN is_active BOOLEAN DEFAULT true;

CREATE INDEX idx_patients_mrn ON patients(medical_record_number);
CREATE INDEX idx_patients_insurance ON patients(insurance_provider);
CREATE INDEX idx_patients_active ON patients(is_active);

-- Down Migration
-- ALTER TABLE patients 
--   DROP COLUMN medical_record_number,
--   DROP COLUMN insurance_provider,
--   DROP COLUMN insurance_id,
--   DROP COLUMN insurance_group_number,
--   DROP COLUMN occupation,
--   DROP COLUMN marital_status,
--   DROP COLUMN preferred_language,
--   DROP COLUMN preferred_contact_method,
--   DROP COLUMN notes,
--   DROP COLUMN is_active;
