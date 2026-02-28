-- Up Migration
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  head_doctor_id UUID REFERENCES users(id),
  color VARCHAR(7) DEFAULT '#3b82f6', -- For calendar/UI color coding
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_departments_head_doctor ON departments(head_doctor_id);
CREATE INDEX idx_departments_active ON departments(is_active);

-- Add department_id to users table for staff assignment
ALTER TABLE users 
  ADD COLUMN department_id UUID REFERENCES departments(id),
  ADD COLUMN phone VARCHAR(50),
  ADD COLUMN specialization VARCHAR(255);

CREATE INDEX idx_users_department ON users(department_id);

-- Add department_id to appointments
ALTER TABLE appointments 
  ADD COLUMN department_id UUID REFERENCES departments(id);

CREATE INDEX idx_appointments_department ON appointments(department_id);

-- Down Migration
-- ALTER TABLE appointments DROP COLUMN department_id;
-- ALTER TABLE users DROP COLUMN department_id, DROP COLUMN phone, DROP COLUMN specialization;
-- DROP TABLE departments;
