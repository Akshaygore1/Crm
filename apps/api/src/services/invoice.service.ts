import {
  InvoiceRepository,
  InvoiceWithDetails,
  InvoiceItemEntity,
} from "../repositories/invoice.repository.js";
import { NotFoundError } from "../utils/errors.js";
import type {
  Invoice,
  InvoiceWithDetails as InvoiceWithDetailsType,
  InvoiceItem,
  CreateInvoiceDTO,
  UpdateInvoiceDTO,
  RecordPaymentDTO,
  InvoiceListQuery,
} from "@repo/types";

export class InvoiceService {
  constructor(private invoiceRepository: InvoiceRepository) {}

  async createInvoice(
    data: CreateInvoiceDTO,
    createdBy?: string
  ): Promise<InvoiceWithDetailsType> {
    const invoice = await this.invoiceRepository.create({
      ...data,
      createdBy,
    });
    return this.mapToInvoiceWithDetails(invoice);
  }

  async getInvoiceById(id: string): Promise<InvoiceWithDetailsType> {
    const invoice = await this.invoiceRepository.findById(id);
    if (!invoice) {
      throw new NotFoundError("Invoice not found");
    }
    return this.mapToInvoiceWithDetails(invoice);
  }

  async getInvoices(query: InvoiceListQuery) {
    const page = query.page || 1;
    const limit = query.limit || 10;

    const { invoices, total } = await this.invoiceRepository.findAll(
      page,
      limit,
      {
        patientId: query.patientId,
        status: query.status,
        startDate: query.startDate,
        endDate: query.endDate,
        overdue: query.overdue,
      }
    );

    return {
      invoices: invoices.map(this.mapToInvoiceWithDetails),
      total,
    };
  }

  async getPatientInvoices(
    patientId: string
  ): Promise<InvoiceWithDetailsType[]> {
    const invoices = await this.invoiceRepository.findByPatientId(patientId);
    return invoices.map(this.mapToInvoiceWithDetails);
  }

  async updateInvoice(id: string, updates: UpdateInvoiceDTO): Promise<Invoice> {
    const invoice = await this.invoiceRepository.update(id, updates);
    if (!invoice) {
      throw new NotFoundError("Invoice not found");
    }
    return this.mapToInvoice(invoice);
  }

  async recordPayment(id: string, payment: RecordPaymentDTO): Promise<Invoice> {
    const invoice = await this.invoiceRepository.recordPayment(id, payment);
    if (!invoice) {
      throw new NotFoundError("Invoice not found");
    }
    return this.mapToInvoice(invoice);
  }

  async deleteInvoice(id: string): Promise<void> {
    const deleted = await this.invoiceRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("Invoice not found");
    }
  }

  async getStats() {
    return this.invoiceRepository.getStats();
  }

  async getRevenueByPeriod(startDate: string, endDate: string) {
    return this.invoiceRepository.getRevenueByPeriod(startDate, endDate);
  }

  private mapToInvoice(entity: any): Invoice {
    return {
      id: entity.id,
      patientId: entity.patient_id,
      invoiceNumber: entity.invoice_number,
      subtotal: parseFloat(entity.subtotal) || 0,
      taxRate: parseFloat(entity.tax_rate) || 0,
      taxAmount: parseFloat(entity.tax_amount) || 0,
      discountAmount: parseFloat(entity.discount_amount) || 0,
      totalAmount: parseFloat(entity.total_amount) || 0,
      paidAmount: parseFloat(entity.paid_amount) || 0,
      balance: parseFloat(entity.balance) || 0,
      status: entity.status,
      issueDate:
        entity.issue_date?.toISOString?.()?.split("T")[0] ?? entity.issue_date,
      dueDate:
        entity.due_date?.toISOString?.()?.split("T")[0] ?? entity.due_date,
      paidDate:
        entity.paid_date?.toISOString?.()?.split("T")[0] ??
        entity.paid_date ??
        undefined,
      paymentMethod: entity.payment_method ?? undefined,
      paymentReference: entity.payment_reference ?? undefined,
      insuranceClaimId: entity.insurance_claim_id ?? undefined,
      insuranceAmount: parseFloat(entity.insurance_amount) || 0,
      notes: entity.notes ?? undefined,
      createdBy: entity.created_by ?? undefined,
      createdAt: entity.created_at?.toISOString?.() ?? entity.created_at,
      updatedAt: entity.updated_at?.toISOString?.() ?? entity.updated_at,
    };
  }

  private mapToInvoiceItem(entity: InvoiceItemEntity): InvoiceItem {
    return {
      id: entity.id,
      invoiceId: entity.invoice_id,
      treatmentId: entity.treatment_id ?? undefined,
      description: entity.description,
      quantity: entity.quantity,
      unitPrice: parseFloat(entity.unit_price.toString()),
      total: parseFloat(entity.total.toString()),
      createdAt:
        entity.created_at?.toISOString?.() ?? entity.created_at.toString(),
    };
  }

  private mapToInvoiceWithDetails = (
    entity: InvoiceWithDetails
  ): InvoiceWithDetailsType => {
    return {
      ...this.mapToInvoice(entity),
      patientName: entity.patient_name,
      patientEmail: entity.patient_email,
      patientPhone: entity.patient_phone,
      items: entity.items?.map(this.mapToInvoiceItem),
      createdByName: entity.created_by_name,
    };
  };
}
