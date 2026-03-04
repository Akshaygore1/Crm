-- Up Migration
-- Add tenant_id column to users
ALTER TABLE users ADD COLUMN tenant_id UUID REFERENCES tenants(id);
ALTER TABLE users ADD COLUMN is_super_admin BOOLEAN DEFAULT false;

-- Add tenant_id to patients
ALTER TABLE patients ADD COLUMN tenant_id UUID REFERENCES tenants(id);

-- Add tenant_id to appointments
ALTER TABLE appointments ADD COLUMN tenant_id UUID REFERENCES tenants(id);

-- Add tenant_id to departments
ALTER TABLE departments ADD COLUMN tenant_id UUID REFERENCES tenants(id);

-- Add tenant_id to treatments
ALTER TABLE treatments ADD COLUMN tenant_id UUID REFERENCES tenants(id);

-- Add tenant_id to invoices
ALTER TABLE invoices ADD COLUMN tenant_id UUID REFERENCES tenants(id);

-- Add tenant_id to invoice_items
ALTER TABLE invoice_items ADD COLUMN tenant_id UUID REFERENCES tenants(id);

-- Add tenant_id to communication_logs
ALTER TABLE communication_logs ADD COLUMN tenant_id UUID REFERENCES tenants(id);

-- Add tenant_id to activity_logs
ALTER TABLE activity_logs ADD COLUMN tenant_id UUID REFERENCES tenants(id);

-- Create indexes for tenant_id on all tables
CREATE INDEX idx_users_tenant_id ON users(tenant_id);
CREATE INDEX idx_patients_tenant_id ON patients(tenant_id);
CREATE INDEX idx_appointments_tenant_id ON appointments(tenant_id);
CREATE INDEX idx_departments_tenant_id ON departments(tenant_id);
CREATE INDEX idx_treatments_tenant_id ON treatments(tenant_id);
CREATE INDEX idx_invoices_tenant_id ON invoices(tenant_id);
CREATE INDEX idx_invoice_items_tenant_id ON invoice_items(tenant_id);
CREATE INDEX idx_communication_logs_tenant_id ON communication_logs(tenant_id);
CREATE INDEX idx_activity_logs_tenant_id ON activity_logs(tenant_id);

-- Down Migration
-- DROP INDEX idx_activity_logs_tenant_id;
-- DROP INDEX idx_communication_logs_tenant_id;
-- DROP INDEX idx_invoice_items_tenant_id;
-- DROP INDEX idx_invoices_tenant_id;
-- DROP INDEX idx_treatments_tenant_id;
-- DROP INDEX idx_departments_tenant_id;
-- DROP INDEX idx_appointments_tenant_id;
-- DROP INDEX idx_patients_tenant_id;
-- DROP INDEX idx_users_tenant_id;
-- ALTER TABLE activity_logs DROP COLUMN tenant_id;
-- ALTER TABLE communication_logs DROP COLUMN tenant_id;
-- ALTER TABLE invoice_items DROP COLUMN tenant_id;
-- ALTER TABLE invoices DROP COLUMN tenant_id;
-- ALTER TABLE treatments DROP COLUMN tenant_id;
-- ALTER TABLE departments DROP COLUMN tenant_id;
-- ALTER TABLE appointments DROP COLUMN tenant_id;
-- ALTER TABLE patients DROP COLUMN tenant_id;
-- ALTER TABLE users DROP COLUMN is_super_admin;
-- ALTER TABLE users DROP COLUMN tenant_id;
