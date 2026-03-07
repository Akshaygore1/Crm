-- Up Migration: Remove all tenant-related tables and columns

-- Step 1: Drop foreign key constraints and indexes on tenant_id columns
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_tenant_id_tenants_id_fk;
DROP INDEX IF EXISTS idx_users_tenant_id;

ALTER TABLE patients DROP CONSTRAINT IF EXISTS patients_tenant_id_tenants_id_fk;
DROP INDEX IF EXISTS idx_patients_tenant_id;

ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_tenant_id_tenants_id_fk;
DROP INDEX IF EXISTS idx_appointments_tenant_id;

ALTER TABLE departments DROP CONSTRAINT IF EXISTS departments_tenant_id_tenants_id_fk;
DROP INDEX IF EXISTS idx_departments_tenant_id;

ALTER TABLE treatments DROP CONSTRAINT IF EXISTS treatments_tenant_id_tenants_id_fk;
DROP INDEX IF EXISTS idx_treatments_tenant_id;

ALTER TABLE invoices DROP CONSTRAINT IF EXISTS invoices_tenant_id_tenants_id_fk;
DROP INDEX IF EXISTS idx_invoices_tenant_id;

ALTER TABLE invoice_items DROP CONSTRAINT IF EXISTS invoice_items_tenant_id_tenants_id_fk;
DROP INDEX IF EXISTS idx_invoice_items_tenant_id;

ALTER TABLE communication_logs DROP CONSTRAINT IF EXISTS communication_logs_tenant_id_tenants_id_fk;
DROP INDEX IF EXISTS idx_communication_logs_tenant_id;

ALTER TABLE activity_logs DROP CONSTRAINT IF EXISTS activity_logs_tenant_id_tenants_id_fk;
DROP INDEX IF EXISTS idx_activity_logs_tenant_id;

ALTER TABLE medicines DROP CONSTRAINT IF EXISTS medicines_tenant_id_tenants_id_fk;

ALTER TABLE prescriptions DROP CONSTRAINT IF EXISTS prescriptions_tenant_id_tenants_id_fk;

-- Step 2: Drop tenant_id columns from all tables
ALTER TABLE users DROP COLUMN IF EXISTS tenant_id;
ALTER TABLE patients DROP COLUMN IF EXISTS tenant_id;
ALTER TABLE appointments DROP COLUMN IF EXISTS tenant_id;
ALTER TABLE departments DROP COLUMN IF EXISTS tenant_id;
ALTER TABLE treatments DROP COLUMN IF EXISTS tenant_id;
ALTER TABLE invoices DROP COLUMN IF EXISTS tenant_id;
ALTER TABLE invoice_items DROP COLUMN IF EXISTS tenant_id;
ALTER TABLE communication_logs DROP COLUMN IF EXISTS tenant_id;
ALTER TABLE activity_logs DROP COLUMN IF EXISTS tenant_id;
ALTER TABLE medicines DROP COLUMN IF EXISTS tenant_id;
ALTER TABLE prescriptions DROP COLUMN IF EXISTS tenant_id;

-- Step 3: Drop is_super_admin column from users table
ALTER TABLE users DROP COLUMN IF EXISTS is_super_admin;

-- Step 4: Drop tenant-related tables
DROP TABLE IF EXISTS tenant_admins;
DROP TABLE IF EXISTS tenants;

-- Down Migration
-- Note: Restoring tenant structure would require re-running migrations 012, 013, and 014
-- This is not reversible without data loss
