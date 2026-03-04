-- Up Migration
-- Update user roles to support hospital staff hierarchy

-- First, remove the old constraint
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;

-- Add new role constraint with expanded roles
ALTER TABLE users 
  ADD CONSTRAINT users_role_check 
  CHECK (role IN ('admin', 'doctor', 'receptionist', 'billing', 'nurse', 'staff'));

-- Add permissions column for fine-grained access control
ALTER TABLE users
  ADD COLUMN permissions JSONB DEFAULT '{}',
  ADD COLUMN is_active BOOLEAN DEFAULT true,
  ADD COLUMN last_login_at TIMESTAMP;

CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);

-- Down Migration
-- ALTER TABLE users DROP CONSTRAINT users_role_check;
-- ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('doctor', 'staff', 'admin'));
-- ALTER TABLE users DROP COLUMN permissions, DROP COLUMN is_active, DROP COLUMN last_login_at;
