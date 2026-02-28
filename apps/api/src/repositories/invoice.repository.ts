import { Pool } from "pg";
import type { InvoiceStatus, PaymentMethod } from "@repo/types";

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
  constructor(private db: Pool) {}

  async generateInvoiceNumber(): Promise<string> {
    const query = `
      SELECT COUNT(*) as count FROM invoices 
      WHERE EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE)
    `;
    const { rows } = await this.db.query(query);
    const count = parseInt(rows[0].count, 10) + 1;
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
    const client = await this.db.connect();

    try {
      await client.query("BEGIN");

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

      // Create invoice
      const invoiceQuery = `
        INSERT INTO invoices (
          patient_id, invoice_number, subtotal, tax_rate, tax_amount,
          discount_amount, total_amount, due_date, notes, created_by
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *
      `;
      const invoiceResult = await client.query(invoiceQuery, [
        data.patientId,
        invoiceNumber,
        subtotal,
        taxRate,
        taxAmount,
        discountAmount,
        totalAmount,
        data.dueDate,
        data.notes || null,
        data.createdBy || null,
      ]);

      const invoice = invoiceResult.rows[0];

      // Create invoice items
      const itemsQuery = `
        INSERT INTO invoice_items (invoice_id, treatment_id, description, quantity, unit_price)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `;

      const items: InvoiceItemEntity[] = [];
      for (const item of data.items) {
        const itemResult = await client.query(itemsQuery, [
          invoice.id,
          item.treatmentId || null,
          item.description,
          item.quantity,
          item.unitPrice,
        ]);
        items.push(itemResult.rows[0]);
      }

      await client.query("COMMIT");

      return { ...invoice, items };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async findById(id: string): Promise<InvoiceWithDetails | null> {
    const query = `
      SELECT i.*, 
             p.name as patient_name,
             p.email as patient_email,
             p.phone as patient_phone,
             u.name as created_by_name
      FROM invoices i
      LEFT JOIN patients p ON i.patient_id = p.id
      LEFT JOIN users u ON i.created_by = u.id
      WHERE i.id = $1
    `;
    const { rows } = await this.db.query(query, [id]);

    if (!rows[0]) return null;

    const itemsQuery = "SELECT * FROM invoice_items WHERE invoice_id = $1";
    const itemsResult = await this.db.query(itemsQuery, [id]);

    return { ...rows[0], items: itemsResult.rows };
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
    let query = `
      SELECT i.*, 
             p.name as patient_name,
             p.email as patient_email,
             p.phone as patient_phone,
             u.name as created_by_name
      FROM invoices i
      LEFT JOIN patients p ON i.patient_id = p.id
      LEFT JOIN users u ON i.created_by = u.id
      WHERE 1=1
    `;
    let countQuery = "SELECT COUNT(*) FROM invoices i WHERE 1=1";
    const params: any[] = [];
    let paramIndex = 1;

    if (filters.patientId) {
      query += ` AND i.patient_id = $${paramIndex}`;
      countQuery += ` AND i.patient_id = $${paramIndex}`;
      params.push(filters.patientId);
      paramIndex++;
    }

    if (filters.status) {
      query += ` AND i.status = $${paramIndex}`;
      countQuery += ` AND i.status = $${paramIndex}`;
      params.push(filters.status);
      paramIndex++;
    }

    if (filters.startDate) {
      query += ` AND i.issue_date >= $${paramIndex}`;
      countQuery += ` AND i.issue_date >= $${paramIndex}`;
      params.push(filters.startDate);
      paramIndex++;
    }

    if (filters.endDate) {
      query += ` AND i.issue_date <= $${paramIndex}`;
      countQuery += ` AND i.issue_date <= $${paramIndex}`;
      params.push(filters.endDate);
      paramIndex++;
    }

    if (filters.overdue) {
      query += ` AND i.due_date < CURRENT_DATE AND i.status NOT IN ('paid', 'cancelled', 'refunded')`;
      countQuery += ` AND i.due_date < CURRENT_DATE AND i.status NOT IN ('paid', 'cancelled', 'refunded')`;
    }

    const offset = (page - 1) * limit;
    query += ` ORDER BY i.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const [invoicesResult, countResult] = await Promise.all([
      this.db.query(query, params),
      this.db.query(countQuery, params.slice(0, -2)),
    ]);

    return {
      invoices: invoicesResult.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  async findByPatientId(patientId: string): Promise<InvoiceWithDetails[]> {
    const query = `
      SELECT i.*, 
             p.name as patient_name,
             p.email as patient_email,
             p.phone as patient_phone
      FROM invoices i
      LEFT JOIN patients p ON i.patient_id = p.id
      WHERE i.patient_id = $1
      ORDER BY i.created_at DESC
    `;
    const { rows } = await this.db.query(query, [patientId]);
    return rows;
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
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (updates.taxRate !== undefined) {
      fields.push(`tax_rate = $${paramIndex++}`);
      values.push(updates.taxRate);
    }
    if (updates.discountAmount !== undefined) {
      fields.push(`discount_amount = $${paramIndex++}`);
      values.push(updates.discountAmount);
    }
    if (updates.dueDate !== undefined) {
      fields.push(`due_date = $${paramIndex++}`);
      values.push(updates.dueDate);
    }
    if (updates.notes !== undefined) {
      fields.push(`notes = $${paramIndex++}`);
      values.push(updates.notes);
    }
    if (updates.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      values.push(updates.status);
    }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE invoices 
      SET ${fields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const { rows } = await this.db.query(query, values);
    return rows[0] || null;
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

    const query = `
      UPDATE invoices 
      SET paid_amount = $1, 
          status = $2::text, 
          payment_method = $3, 
          payment_reference = $4,
          paid_date = CASE WHEN $2::text = 'paid' THEN CURRENT_DATE ELSE paid_date END,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $5
      RETURNING *
    `;

    const { rows } = await this.db.query(query, [
      newPaidAmount,
      newStatus,
      payment.paymentMethod,
      payment.paymentReference || null,
      id,
    ]);

    return rows[0] || null;
  }

  async delete(id: string): Promise<boolean> {
    const { rowCount } = await this.db.query(
      "DELETE FROM invoices WHERE id = $1",
      [id]
    );
    return (rowCount ?? 0) > 0;
  }

  async getStats(): Promise<{
    totalRevenue: number;
    monthlyRevenue: number;
    pendingAmount: number;
    overdueAmount: number;
    overdueCount: number;
    pendingCount: number;
  }> {
    const query = `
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
    `;
    const { rows } = await this.db.query(query);
    return {
      totalRevenue: parseFloat(rows[0].total_revenue) || 0,
      monthlyRevenue: parseFloat(rows[0].monthly_revenue) || 0,
      pendingAmount: parseFloat(rows[0].pending_amount) || 0,
      overdueAmount: parseFloat(rows[0].overdue_amount) || 0,
      overdueCount: parseInt(rows[0].overdue_count, 10) || 0,
      pendingCount: parseInt(rows[0].pending_count, 10) || 0,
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
    const query = `
      SELECT 
        TO_CHAR(paid_date, 'YYYY-MM-DD') as date,
        COALESCE(SUM(paid_amount), 0) as revenue,
        COUNT(*) as invoice_count
      FROM invoices
      WHERE paid_date BETWEEN $1 AND $2
        AND status = 'paid'
      GROUP BY TO_CHAR(paid_date, 'YYYY-MM-DD')
      ORDER BY date ASC
    `;
    const { rows } = await this.db.query(query, [startDate, endDate]);
    return rows.map((row) => ({
      date: row.date,
      revenue: parseFloat(row.revenue),
      invoiceCount: parseInt(row.invoice_count, 10),
    }));
  }
}
