-- Up Migration
CREATE TABLE features (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  code VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  category VARCHAR(100),
  is_premium BOOLEAN DEFAULT false,
  is_addon BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO features (name, code, description, category, is_premium, sort_order) VALUES
('Patients Management', 'patients_module', 'Manage patient records and history', 'Core', false, 1),
('Appointments', 'appointments_module', 'Schedule and manage appointments', 'Core', false, 2),
('Treatments', 'treatments_module', 'Treatment and procedure management', 'Core', false, 3),
('Invoices & Billing', 'invoices_module', 'Create and manage invoices', 'Core', false, 4),
('Departments', 'departments_module', 'Department management', 'Core', false, 5),
('Staff Management', 'staff_module', 'Manage staff and roles', 'Core', false, 6),
('Reports & Analytics', 'reports_module', 'View reports and analytics', 'Core', false, 7),
('SMS Notifications', 'sms_notifications', 'Send SMS notifications to patients', 'Add-ons', true, 10),
('Email Notifications', 'email_notifications', 'Send email notifications', 'Add-ons', true, 11),
('WhatsApp Integration', 'whatsapp_integration', 'WhatsApp messaging integration', 'Add-ons', true, 12),
('Advanced Analytics', 'advanced_analytics', 'Advanced reporting and insights', 'Add-ons', true, 13),
('Custom Reports', 'custom_reports', 'Create custom reports', 'Add-ons', true, 14),
('API Access', 'api_access', 'REST API access for integrations', 'Add-ons', true, 15),
('Multi-location', 'multi_location', 'Support for multiple hospital branches', 'Add-ons', true, 16);

-- Down Migration
-- DROP TABLE features;
