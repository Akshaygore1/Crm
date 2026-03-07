-- Up Migration: Create prescriptions and prescription_medicines tables

CREATE TABLE prescriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prescription_number VARCHAR(50) UNIQUE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES users(id),
  treatment_id UUID REFERENCES treatments(id),
  treatment_name VARCHAR(255) NOT NULL,
  diagnosis TEXT,
  prescription_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  tenant_id UUID REFERENCES tenants(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_prescriptions_patient ON prescriptions(patient_id);
CREATE INDEX idx_prescriptions_doctor ON prescriptions(doctor_id);
CREATE INDEX idx_prescriptions_treatment ON prescriptions(treatment_id);
CREATE INDEX idx_prescriptions_date ON prescriptions(prescription_date);
CREATE INDEX idx_prescriptions_tenant ON prescriptions(tenant_id);
CREATE INDEX idx_prescriptions_number ON prescriptions(prescription_number);

-- Junction table for prescription medicines
CREATE TABLE prescription_medicines (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prescription_id UUID NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
  medicine_id UUID REFERENCES medicines(id),
  medicine_name VARCHAR(255) NOT NULL,
  dosage VARCHAR(100) NOT NULL,
  morning BOOLEAN DEFAULT false,
  afternoon BOOLEAN DEFAULT false,
  evening BOOLEAN DEFAULT false,
  night BOOLEAN DEFAULT false,
  before_food BOOLEAN DEFAULT true,
  duration_days INTEGER DEFAULT 1,
  instructions TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_prescription_medicines_prescription ON prescription_medicines(prescription_id);
CREATE INDEX idx_prescription_medicines_medicine ON prescription_medicines(medicine_id);

-- Create sequence for prescription numbers
CREATE SEQUENCE IF NOT EXISTS prescription_number_seq START WITH 1;

-- Function to generate prescription number
CREATE OR REPLACE FUNCTION generate_prescription_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.prescription_number IS NULL THEN
    NEW.prescription_number := 'RX-' || EXTRACT(YEAR FROM CURRENT_DATE)::TEXT || '-' || 
                               LPAD(nextval('prescription_number_seq')::TEXT, 5, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate prescription number
CREATE TRIGGER set_prescription_number
  BEFORE INSERT ON prescriptions
  FOR EACH ROW
  EXECUTE FUNCTION generate_prescription_number();

-- Down Migration
-- DROP TRIGGER set_prescription_number ON prescriptions;
-- DROP FUNCTION generate_prescription_number();
-- DROP SEQUENCE prescription_number_seq;
-- DROP TABLE prescription_medicines;
-- DROP TABLE prescriptions;
