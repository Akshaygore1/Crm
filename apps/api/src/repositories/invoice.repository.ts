import {
  eq,
  and,
  gte,
  lte,
  lt,
  notInArray,
  desc,
  count,
  sql,
} from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import type { InvoiceStatus, PaymentMethod } from "@repo/types";
import { invoices, invoiceItems, patients, users } from "../db/schema";
import type * as schema from "../db/schema";

export interface InvoiceEntity {
  id: string;
  patient_id: string;
  invoice_number: string;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  paid_amount: number;
  balance: number;
  status: string;
  issue_date: Date;
  due_date: Date;
  paid_date: Date | null;
  payment_method: string | null;
  payment_reference: string | null;
  insurance_claim_id: string | null;
  insurance_amount: number;
  notes: string | null;
  created_by: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface InvoiceItemEntity {
  id: string;
  invoice_id: string;
  treatment_id: string | null;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
  created_at: Date;
}

export interface InvoiceWithDetails extends InvoiceEntity {
  patient_name?: string;
  patient_email?: string;
  patient_phone?: string;
  created_by_name?: string;
  items?: InvoiceItemEntity[];
}

export class InvoiceRepository {
  constructor(private db: PostgresJsDatabase<typeof schema>) {}

  async generateInvoiceNumber(): Promise<string> {
    const result = await this.db.execute(sql`
      SELECT COUNT(*) as count FROM invoices 
      WHERE EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE)
    `);
    const count = parseInt((result[0] as any).count, 10) + 1;
    const year = new Date().getFullYear();
    return `INV-${year}-${count.toString().padStart(5, "0")}`;
  }

  async create(data: {
    patientId: string;
    items: Array<{
      treatmentId?: string;
      description: string;
      quantity: number;
      unitPrice: number;
    }>;
    taxRate?: number;
    discountAmount?: number;
    dueDate: string;
    notes?: string;
    createdBy?: string;
  }): Promise<InvoiceWithDetails> {
    // Calculate amounts
    const subtotal = data.items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );
    const taxRate = data.taxRate || 0;
    const taxAmount = subtotal * (taxRate / 100);
    const discountAmount = data.discountAmount || 0;
    const totalAmount = subtotal + taxAmount - discountAmount;

    const invoiceNumber = await this.generateInvoiceNumber();

    // Use Drizzle transaction
    return await this.db.transaction(async (tx) => {
      // Create invoice
      const [invoice] = await tx
        .insert(invoices)
        .values({
          patientId: data.patientId,
          invoiceNumber,
          subtotal: subtotal.toString(),
          taxRate: taxRate.toString(),
          taxAmount: taxAmount.toString(),
          discountAmount: discountAmount.toString(),
          totalAmount: totalAmount.toString(),
          dueDate: data.dueDate,
          notes: data.notes || null,
          createdBy: data.createdBy || null,
        })
        .returning();

      // Create invoice items
      const items: InvoiceItemEntity[] = [];
      for (const item of data.items) {
        const [createdItem] = await tx
          .insert(invoiceItems)
          .values({
            invoiceId: invoice.id,
            treatmentId: item.treatmentId || null,
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice.toString(),
          })
          .returning();
        items.push(this.mapItemToEntity(createdItem));
      }

      return { ...this.mapToEntity(invoice), items };
    });
  }

  async findById(id: string): Promise<InvoiceWithDetails | null> {
    const result = await this.db
      .select({
        invoice: invoices,
        patientName: patients.name,
        patientEmail: patients.email,
        patientPhone: patients.phone,
        createdByName: users.name,
      })
      .from(invoices)
      .leftJoin(patients, eq(invoices.patientId, patients.id))
      .leftJoin(users, eq(invoices.createdBy, users.id))
      .where(eq(invoices.id, id))
      .limit(1);

    if (!result.length) return null;

    const items = await this.db
      .select()
      .from(invoiceItems)
      .where(eq(invoiceItems.invoiceId, id));

    return {
      ...this.mapToEntity(result[0].invoice),
      patient_name: result[0].patientName || undefined,
      patient_email: result[0].patientEmail || undefined,
      patient_phone: result[0].patientPhone || undefined,
      created_by_name: result[0].createdByName || undefined,
      items: items.map((i) => this.mapItemToEntity(i)),
    };
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    filters: {
      patientId?: string;
      status?: InvoiceStatus;
      startDate?: string;
      endDate?: string;
      overdue?: boolean;
    } = {}
  ): Promise<{ invoices: InvoiceWithDetails[]; total: number }> {
    const conditions = [];

    if (filters.patientId) {
      conditions.push(eq(invoices.patientId, filters.patientId));
    }
    if (filters.status) {
      conditions.push(eq(invoices.status, filters.status));
    }
    if (filters.startDate) {
      conditions.push(gte(invoices.issueDate, filters.startDate));
    }
    if (filters.endDate) {
      conditions.push(lte(invoices.issueDate, filters.endDate));
    }
    if (filters.overdue) {
      conditions.push(
        and(
          lt(invoices.dueDate, sql`CURRENT_DATE`),
          notInArray(invoices.status, ["paid", "cancelled", "refunded"])
        )!
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const offset = (page - 1) * limit;

    const [invoicesList, [{ value: total }]] = await Promise.all([
      this.db
        .select({
          invoice: invoices,
          patientName: patients.name,
          patientEmail: patients.email,
          patientPhone: patients.phone,
          createdByName: users.name,
        })
        .from(invoices)
        .leftJoin(patients, eq(invoices.patientId, patients.id))
        .leftJoin(users, eq(invoices.createdBy, users.id))
        .where(whereClause)
        .orderBy(desc(invoices.createdAt))
        .limit(limit)
        .offset(offset),
      this.db.select({ value: count() }).from(invoices).where(whereClause),
    ]);

    return {
      invoices: invoicesList.map((i) => ({
        ...this.mapToEntity(i.invoice),
        patient_name: i.patientName || undefined,
        patient_email: i.patientEmail || undefined,
        patient_phone: i.patientPhone || undefined,
        created_by_name: i.createdByName || undefined,
      })),
      total: Number(total),
    };
  }

  async findByPatientId(patientId: string): Promise<InvoiceWithDetails[]> {
    const result = await this.db
      .select({
        invoice: invoices,
        patientName: patients.name,
        patientEmail: patients.email,
        patientPhone: patients.phone,
      })
      .from(invoices)
      .leftJoin(patients, eq(invoices.patientId, patients.id))
      .where(eq(invoices.patientId, patientId))
      .orderBy(desc(invoices.createdAt));

    return result.map((i) => ({
      ...this.mapToEntity(i.invoice),
      patient_name: i.patientName || undefined,
      patient_email: i.patientEmail || undefined,
      patient_phone: i.patientPhone || undefined,
    }));
  }

  async update(
    id: string,
    updates: {
      taxRate?: number;
      discountAmount?: number;
      dueDate?: string;
      notes?: string;
      status?: InvoiceStatus;
    }
  ): Promise<InvoiceEntity | null> {
    const updateData: Record<string, any> = {};

    if (updates.taxRate !== undefined)
      updateData.taxRate = updates.taxRate.toString();
    if (updates.discountAmount !== undefined)
      updateData.discountAmount = updates.discountAmount.toString();
    if (updates.dueDate !== undefined) updateData.dueDate = updates.dueDate;
    if (updates.notes !== undefined) updateData.notes = updates.notes;
    if (updates.status !== undefined) updateData.status = updates.status;

    if (Object.keys(updateData).length === 0) return this.findById(id) as any;

    updateData.updatedAt = sql`CURRENT_TIMESTAMP`;

    const [updated] = await this.db
      .update(invoices)
      .set(updateData)
      .where(eq(invoices.id, id))
      .returning();

    return updated ? this.mapToEntity(updated) : null;
  }

  async recordPayment(
    id: string,
    payment: {
      amount: number;
      paymentMethod: PaymentMethod;
      paymentReference?: string;
    }
  ): Promise<InvoiceEntity | null> {
    const invoice = await this.findById(id);
    if (!invoice) return null;

    const newPaidAmount =
      parseFloat(invoice.paid_amount.toString()) + payment.amount;
    const newBalance =
      parseFloat(invoice.total_amount.toString()) - newPaidAmount;

    let newStatus: InvoiceStatus = invoice.status as InvoiceStatus;
    if (newBalance <= 0) {
      newStatus = "paid";
    } else if (newPaidAmount > 0) {
      newStatus = "partial";
    }

    const [updated] = await this.db
      .update(invoices)
      .set({
        paidAmount: newPaidAmount.toString(),
        status: newStatus,
        paymentMethod: payment.paymentMethod,
        paymentReference: payment.paymentReference || null,
        paidDate: newStatus === "paid" ? sql`CURRENT_DATE` : undefined,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(invoices.id, id))
      .returning();

    return updated ? this.mapToEntity(updated) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(invoices).where(eq(invoices.id, id));
    return result.count > 0;
  }

  async getStats(): Promise<{
    totalRevenue: number;
    monthlyRevenue: number;
    pendingAmount: number;
    overdueAmount: number;
    overdueCount: number;
    pendingCount: number;
  }> {
    const result = await this.db.execute(sql`
      SELECT 
        COALESCE(SUM(paid_amount), 0) as total_revenue,
        COALESCE(SUM(CASE WHEN EXTRACT(MONTH FROM paid_date) = EXTRACT(MONTH FROM CURRENT_DATE) 
                     AND EXTRACT(YEAR FROM paid_date) = EXTRACT(YEAR FROM CURRENT_DATE) 
                     THEN paid_amount ELSE 0 END), 0) as monthly_revenue,
        COALESCE(SUM(CASE WHEN status IN ('pending', 'partial') THEN balance ELSE 0 END), 0) as pending_amount,
        COALESCE(SUM(CASE WHEN due_date < CURRENT_DATE AND status NOT IN ('paid', 'cancelled', 'refunded') 
                     THEN balance ELSE 0 END), 0) as overdue_amount,
        COUNT(*) FILTER (WHERE due_date < CURRENT_DATE AND status NOT IN ('paid', 'cancelled', 'refunded')) as overdue_count,
        COUNT(*) FILTER (WHERE status IN ('pending', 'partial')) as pending_count
      FROM invoices
    `);

    const row = result[0] as any;
    return {
      totalRevenue: parseFloat(row.total_revenue) || 0,
      monthlyRevenue: parseFloat(row.monthly_revenue) || 0,
      pendingAmount: parseFloat(row.pending_amount) || 0,
      overdueAmount: parseFloat(row.overdue_amount) || 0,
      overdueCount: parseInt(row.overdue_count, 10) || 0,
      pendingCount: parseInt(row.pending_count, 10) || 0,
    };
  }

  async getRevenueByPeriod(
    startDate: string,
    endDate: string
  ): Promise<
    Array<{
      date: string;
      revenue: number;
      invoiceCount: number;
    }>
  > {
    const result = await this.db.execute(sql`
      SELECT 
        TO_CHAR(paid_date, 'YYYY-MM-DD') as date,
        COALESCE(SUM(paid_amount), 0) as revenue,
        COUNT(*) as invoice_count
      FROM invoices
      WHERE paid_date BETWEEN ${startDate} AND ${endDate}
        AND status = 'paid'
      GROUP BY TO_CHAR(paid_date, 'YYYY-MM-DD')
      ORDER BY date ASC
    `);

    return (result as any[]).map((row) => ({
      date: row.date,
      revenue: parseFloat(row.revenue),
      invoiceCount: parseInt(row.invoice_count, 10),
    }));
  }

  private mapToEntity(invoice: typeof invoices.$inferSelect): InvoiceEntity {
    return {
      id: invoice.id,
      patient_id: invoice.patientId,
      invoice_number: invoice.invoiceNumber,
      subtotal: parseFloat(invoice.subtotal),
      tax_rate: parseFloat(invoice.taxRate ?? "0"),
      tax_amount: parseFloat(invoice.taxAmount ?? "0"),
      discount_amount: parseFloat(invoice.discountAmount ?? "0"),
      total_amount: parseFloat(invoice.totalAmount),
      paid_amount: parseFloat(invoice.paidAmount ?? "0"),
      balance: parseFloat(invoice.balance ?? "0"),
      status: invoice.status,
      issue_date: new Date(invoice.issueDate),
      due_date: new Date(invoice.dueDate),
      paid_date: invoice.paidDate ? new Date(invoice.paidDate) : null,
      payment_method: invoice.paymentMethod,
      payment_reference: invoice.paymentReference,
      insurance_claim_id: invoice.insuranceClaimId,
      insurance_amount: parseFloat(invoice.insuranceAmount ?? "0"),
      notes: invoice.notes,
      created_by: invoice.createdBy,
      created_at: invoice.createdAt!,
      updated_at: invoice.updatedAt!,
    };
  }

  private mapItemToEntity(
    item: typeof invoiceItems.$inferSelect
  ): InvoiceItemEntity {
    return {
      id: item.id,
      invoice_id: item.invoiceId,
      treatment_id: item.treatmentId,
      description: item.description,
      quantity: item.quantity,
      unit_price: parseFloat(item.unitPrice),
      total: parseFloat(item.total ?? "0"),
      created_at: item.createdAt!,
    };
  }
}
