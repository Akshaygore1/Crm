-- Up Migration
CREATE TABLE treatments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES users(id),
  department_id UUID REFERENCES departments(id),
  appointment_id UUID REFERENCES appointments(id),
  
  -- Treatment details
  procedure_name VARCHAR(255) NOT NULL,
  procedure_code VARCHAR(50), -- Medical procedure code (ICD/CPT)
  diagnosis TEXT,
  description TEXT,
  
  -- Status tracking
  status VARCHAR(50) NOT NULL DEFAULT 'planned' 
    CHECK (status IN ('planned', 'in-progress', 'completed', 'cancelled')),
  
  -- Scheduling
  scheduled_date DATE,
  completed_date DATE,
  
  -- Cost
  estimated_cost DECIMAL(10, 2) DEFAULT 0,
  actual_cost DECIMAL(10, 2) DEFAULT 0,
  
  -- Notes
  notes TEXT,
  follow_up_required BOOLEAN DEFAULT false,
  follow_up_date DATE,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_treatments_patient ON treatments(patient_id);
CREATE INDEX idx_treatments_doctor ON treatments(doctor_id);
CREATE INDEX idx_treatments_department ON treatments(department_id);
CREATE INDEX idx_treatments_appointment ON treatments(appointment_id);
CREATE INDEX idx_treatments_status ON treatments(status);
CREATE INDEX idx_treatments_scheduled_date ON treatments(scheduled_date);

-- Down Migration
-- DROP TABLE treatments;
