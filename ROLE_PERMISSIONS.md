# Roles and Feature Permissions

This document outlines the access levels and available features for each user role within the CRM.

## Feature Access Matrix

| Feature / Action | Admin | Doctor | Receptionist | Billing | Nurse | Staff |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Dashboard Access** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **View Patients** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Edit Patients** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Delete Patients** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **View Appointments** | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| **Edit Appointments** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **View Treatments** | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| **Edit Treatments** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **View Invoices** | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| **Edit Invoices** | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| **Record Payments** | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| **Manage Staff** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Manage Departments** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **View Reports** | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |

---

## Role Definitions

### **Admin**
- **Primary Focus:** System administration and clinic management.
- **Permissions:** Unrestricted access to all modules, including staff management, department configuration, and system settings.

### **Doctor**
- **Primary Focus:** Clinical care and patient treatments.
- **Permissions:** Can manage patients, treatments, and appointments. Access to clinical reports. Cannot manage staff or financial settings.

### **Receptionist**
- **Primary Focus:** Scheduling and front-desk operations.
- **Permissions:** Can manage patient records and schedule appointments. No access to treatments or invoicing.

### **Billing**
- **Primary Focus:** Financial operations and revenue tracking.
- **Permissions:** Can view treatments for billing purposes, manage invoices, record payments, and access financial reports.

### **Nurse**
- **Primary Focus:** Clinical support and patient flow.
- **Permissions:** Can view patient data and appointment schedules. Restricted from editing records or accessing financial/administrative modules.

### **Staff (General)**
- **Primary Focus:** Basic system access.
- **Permissions:** Minimal read-only access to the dashboard and patient list.

---

## Technical Implementation
Permissions are managed in the frontend via:
- **Config:** `frontend/src/lib/config/permissions.ts`
- **Hook:** `usePermissions()` in `frontend/src/lib/hooks/usePermissions.ts`
- **Backend:** Role-based access control (RBAC) is enforced in the API routes using role strings stored in the `users` table.
