// Invoice types
export type InvoiceStatus =
  | "draft"
  | "pending"
  | "paid"
  | "partial"
  | "overdue"
  | "cancelled"
  | "refunded";
export type PaymentMethod =
  | "cash"
  | "card"
  | "insurance"
  | "bank_transfer"
  | "check"
  | "other";

export interface Invoice {
  id: string;
  patientId: string;
  invoiceNumber: string;

  // Amounts
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  paidAmount: number;
  balance: number;

  // Status
  status: InvoiceStatus;

  // Dates
  issueDate: string;
  dueDate: string;
  paidDate?: string;

  // Payment info
  paymentMethod?: PaymentMethod;
  paymentReference?: string;

  // Insurance
  insuranceClaimId?: string;
  insuranceAmount: number;

  // Notes
  notes?: string;

  // Audit
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

// Invoice with related data
export interface InvoiceWithDetails extends Invoice {
  patientName?: string;
  patientEmail?: string;
  patientPhone?: string;
  items?: InvoiceItem[];
  createdByName?: string;
}

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  treatmentId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  createdAt: string;
}

export interface CreateInvoiceDTO {
  patientId: string;
  items: CreateInvoiceItemDTO[];
  taxRate?: number;
  discountAmount?: number;
  dueDate: string;
  notes?: string;
}

export interface CreateInvoiceItemDTO {
  treatmentId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface UpdateInvoiceDTO {
  taxRate?: number;
  discountAmount?: number;
  dueDate?: string;
  notes?: string;
  status?: InvoiceStatus;
}

export interface RecordPaymentDTO {
  amount: number;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  notes?: string;
}

export interface InvoiceListQuery {
  page?: number;
  limit?: number;
  patientId?: string;
  status?: InvoiceStatus;
  startDate?: string;
  endDate?: string;
  overdue?: boolean;
}
