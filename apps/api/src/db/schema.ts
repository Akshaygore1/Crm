import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  boolean,
  date,
  time,
  integer,
  decimal,
  jsonb,
  unique,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// ============================================
// TENANTS TABLE
// ============================================
export const tenants = pgTable("tenants", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),

  // Contact info
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),

  // Branding
  logoUrl: text("logo_url"),
  faviconUrl: text("favicon_url"),
  primaryColor: varchar("primary_color", { length: 7 }).default("#3b82f6"),
  secondaryColor: varchar("secondary_color", { length: 7 }).default("#10b981"),
  customCss: text("custom_css"),

  // Features and settings (JSONB)
  features: jsonb("features").default({}),
  settings: jsonb("settings").default({}),

  // Subscription
  subscriptionPlan: varchar("subscription_plan", { length: 50 }).default(
    "basic"
  ),
  subscriptionStatus: varchar("subscription_status", { length: 50 }).default(
    "trial"
  ),
  trialEndsAt: timestamp("trial_ends_at"),
  subscriptionEndsAt: timestamp("subscription_ends_at"),

  // Status
  isActive: boolean("is_active").default(true),

  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================
// DEPARTMENTS TABLE (Declared before users to avoid circular reference)
// ============================================
export const departments = pgTable("departments", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  headDoctorId: uuid("head_doctor_id"), // Will add reference later
  color: varchar("color", { length: 7 }).default("#3b82f6"),
  isActive: boolean("is_active").default(true),

  // Multi-tenancy (from migration 014)
  tenantId: uuid("tenant_id").references(() => tenants.id),

  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================
// USERS TABLE
// ============================================
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).notNull(),

  // Department & specialization (from migration 004)
  departmentId: uuid("department_id").references(() => departments.id),
  phone: varchar("phone", { length: 50 }),
  specialization: varchar("specialization", { length: 255 }),

  // Permissions & access (from migration 009)
  permissions: jsonb("permissions").default({}),
  isActive: boolean("is_active").default(true),
  lastLoginAt: timestamp("last_login_at"),

  // Multi-tenancy (from migration 014)
  tenantId: uuid("tenant_id").references(() => tenants.id),
  isSuperAdmin: boolean("is_super_admin").default(false),

  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================
// TENANT ADMINS TABLE
// ============================================
export const tenantAdmins = pgTable(
  "tenant_admins",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 50 }).default("owner"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => ({
    uniqueTenantUser: unique().on(table.tenantId, table.userId),
  })
);

// ============================================
// PATIENTS TABLE
// ============================================
export const patients = pgTable("patients", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 50 }).notNull(),
  dateOfBirth: date("date_of_birth").notNull(),
  gender: varchar("gender", { length: 20 }).notNull(),
  address: text("address"),
  bloodGroup: varchar("blood_group", { length: 10 }),
  allergies: text("allergies"),
  emergencyContactName: varchar("emergency_contact_name", {
    length: 255,
  }).notNull(),
  emergencyContactPhone: varchar("emergency_contact_phone", {
    length: 50,
  }).notNull(),

  // Extended fields (from migration 008)
  medicalRecordNumber: varchar("medical_record_number", {
    length: 50,
  }).unique(),
  insuranceProvider: varchar("insurance_provider", { length: 255 }),
  insuranceId: varchar("insurance_id", { length: 100 }),
  insuranceGroupNumber: varchar("insurance_group_number", { length: 100 }),
  occupation: varchar("occupation", { length: 255 }),
  maritalStatus: varchar("marital_status", { length: 20 }),
  preferredLanguage: varchar("preferred_language", { length: 50 }).default(
    "English"
  ),
  preferredContactMethod: varchar("preferred_contact_method", {
    length: 20,
  }).default("phone"),
  notes: text("notes"),
  isActive: boolean("is_active").default(true),

  // Audit
  createdBy: uuid("created_by").references(() => users.id),

  // Multi-tenancy (from migration 014)
  tenantId: uuid("tenant_id").references(() => tenants.id),

  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================
// APPOINTMENTS TABLE
// ============================================
export const appointments = pgTable("appointments", {
  id: uuid("id").primaryKey().defaultRandom(),
  patientId: uuid("patient_id").references(() => patients.id, {
    onDelete: "cascade",
  }),
  doctorId: uuid("doctor_id").references(() => users.id),
  departmentId: uuid("department_id").references(() => departments.id),

  // Scheduling
  appointmentDate: date("appointment_date").notNull(),
  appointmentTime: time("appointment_time").notNull(),
  duration: integer("duration").default(30),

  // Status (from migration 011)
  status: varchar("status", { length: 50 }).notNull(),

  // Details
  reason: text("reason").notNull(),
  notes: text("notes"),

  // Multi-tenancy (from migration 014)
  tenantId: uuid("tenant_id").references(() => tenants.id),

  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================
// TREATMENTS TABLE
// ============================================
export const treatments = pgTable("treatments", {
  id: uuid("id").primaryKey().defaultRandom(),
  patientId: uuid("patient_id")
    .notNull()
    .references(() => patients.id, { onDelete: "cascade" }),
  doctorId: uuid("doctor_id")
    .notNull()
    .references(() => users.id),
  departmentId: uuid("department_id").references(() => departments.id),
  appointmentId: uuid("appointment_id").references(() => appointments.id),

  // Treatment details
  procedureName: varchar("procedure_name", { length: 255 }).notNull(),
  procedureCode: varchar("procedure_code", { length: 50 }),
  diagnosis: text("diagnosis"),
  description: text("description"),

  // Status tracking
  status: varchar("status", { length: 50 }).notNull().default("planned"),

  // Scheduling
  scheduledDate: date("scheduled_date"),
  completedDate: date("completed_date"),

  // Cost
  estimatedCost: decimal("estimated_cost", { precision: 10, scale: 2 }).default(
    "0"
  ),
  actualCost: decimal("actual_cost", { precision: 10, scale: 2 }).default("0"),

  // Follow-up
  notes: text("notes"),
  followUpRequired: boolean("follow_up_required").default(false),
  followUpDate: date("follow_up_date"),

  // Multi-tenancy (from migration 014)
  tenantId: uuid("tenant_id").references(() => tenants.id),

  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================
// INVOICES TABLE
// ============================================
export const invoices = pgTable("invoices", {
  id: uuid("id").primaryKey().defaultRandom(),
  patientId: uuid("patient_id")
    .notNull()
    .references(() => patients.id, { onDelete: "cascade" }),

  // Invoice identification
  invoiceNumber: varchar("invoice_number", { length: 50 }).notNull().unique(),

  // Amounts
  subtotal: decimal("subtotal", { precision: 10, scale: 2 })
    .notNull()
    .default("0"),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).default("0"),
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }).default("0"),
  discountAmount: decimal("discount_amount", {
    precision: 10,
    scale: 2,
  }).default("0"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 })
    .notNull()
    .default("0"),
  paidAmount: decimal("paid_amount", { precision: 10, scale: 2 }).default("0"),
  // Balance is a generated column: total_amount - paid_amount
  balance: decimal("balance", { precision: 10, scale: 2 }).generatedAlwaysAs(
    sql`total_amount - paid_amount`
  ),

  // Status
  status: varchar("status", { length: 50 }).notNull().default("draft"),

  // Dates
  issueDate: date("issue_date")
    .notNull()
    .default(sql`CURRENT_DATE`),
  dueDate: date("due_date").notNull(),
  paidDate: date("paid_date"),

  // Payment info
  paymentMethod: varchar("payment_method", { length: 50 }),
  paymentReference: varchar("payment_reference", { length: 255 }),

  // Insurance
  insuranceClaimId: varchar("insurance_claim_id", { length: 100 }),
  insuranceAmount: decimal("insurance_amount", {
    precision: 10,
    scale: 2,
  }).default("0"),

  // Notes
  notes: text("notes"),

  // Audit
  createdBy: uuid("created_by").references(() => users.id),

  // Multi-tenancy (from migration 014)
  tenantId: uuid("tenant_id").references(() => tenants.id),

  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ============================================
// INVOICE ITEMS TABLE
// ============================================
export const invoiceItems = pgTable("invoice_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  invoiceId: uuid("invoice_id")
    .notNull()
    .references(() => invoices.id, { onDelete: "cascade" }),
  treatmentId: uuid("treatment_id").references(() => treatments.id),

  // Item details
  description: varchar("description", { length: 255 }).notNull(),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  // Total is a generated column: quantity * unit_price
  total: decimal("total", { precision: 10, scale: 2 }).generatedAlwaysAs(
    sql`quantity * unit_price`
  ),

  // Multi-tenancy (from migration 014)
  tenantId: uuid("tenant_id").references(() => tenants.id),

  // Timestamp
  createdAt: timestamp("created_at").defaultNow(),
});

// ============================================
// COMMUNICATION LOGS TABLE
// ============================================
export const communicationLogs = pgTable("communication_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  patientId: uuid("patient_id")
    .notNull()
    .references(() => patients.id, { onDelete: "cascade" }),
  appointmentId: uuid("appointment_id").references(() => appointments.id),

  // Channel and type
  channel: varchar("channel", { length: 20 }).notNull(),
  messageType: varchar("message_type", { length: 50 }).notNull(),

  // Content
  subject: varchar("subject", { length: 255 }),
  content: text("content").notNull(),

  // Recipient
  recipientAddress: varchar("recipient_address", { length: 255 }).notNull(),

  // Status tracking
  status: varchar("status", { length: 20 }).notNull().default("pending"),

  // Timestamps
  scheduledAt: timestamp("scheduled_at"),
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),

  // Error handling
  errorMessage: text("error_message"),
  retryCount: integer("retry_count").default(0),

  // Audit
  createdBy: uuid("created_by").references(() => users.id),

  // Multi-tenancy (from migration 014)
  tenantId: uuid("tenant_id").references(() => tenants.id),

  // Timestamp
  createdAt: timestamp("created_at").defaultNow(),
});

// ============================================
// ACTIVITY LOGS TABLE
// ============================================
export const activityLogs = pgTable("activity_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id),

  // Action details
  action: varchar("action", { length: 50 }).notNull(),
  entityType: varchar("entity_type", { length: 50 }).notNull(),
  entityId: uuid("entity_id"),

  // Description
  description: text("description").notNull(),

  // Additional context
  metadata: jsonb("metadata").default({}),

  // Request info
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),

  // Multi-tenancy (from migration 014)
  tenantId: uuid("tenant_id").references(() => tenants.id),

  // Timestamp
  createdAt: timestamp("created_at").defaultNow(),
});

// ============================================
// FEATURES TABLE
// ============================================
export const features = pgTable("features", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 100 }).notNull().unique(),
  description: text("description"),
  category: varchar("category", { length: 100 }),
  isPremium: boolean("is_premium").default(false),
  isAddon: boolean("is_addon").default(false),
  sortOrder: integer("sort_order").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});
