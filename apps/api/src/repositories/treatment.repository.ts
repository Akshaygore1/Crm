import { Pool } from "pg";
import type { TreatmentStatus } from "@repo/types";

export interface TreatmentEntity {
  id: string;
  patient_id: string;
  doctor_id: string;
  department_id: string | null;
  appointment_id: string | null;
  procedure_name: string;
  procedure_code: string | null;
  diagnosis: string | null;
  description: string | null;
  status: string;
  scheduled_date: Date | null;
  completed_date: Date | null;
  estimated_cost: number;
  actual_cost: number;
  notes: string | null;
  follow_up_required: boolean;
  follow_up_date: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface TreatmentWithDetails extends TreatmentEntity {
  patient_name?: string;
  doctor_name?: string;
  department_name?: string;
}

export class TreatmentRepository {
  constructor(private db: Pool) {}

  async create(data: {
    patientId: string;
    doctorId: string;
    departmentId?: string;
    appointmentId?: string;
    procedureName: string;
    procedureCode?: string;
    diagnosis?: string;
    description?: string;
    scheduledDate?: string;
    estimatedCost?: number;
    notes?: string;
  }): Promise<TreatmentEntity> {
    const query = `
      INSERT INTO treatments (
        patient_id, doctor_id, department_id, appointment_id,
        procedure_name, procedure_code, diagnosis, description,
        scheduled_date, estimated_cost, notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;
    const { rows } = await this.db.query(query, [
      data.patientId,
      data.doctorId,
      data.departmentId || null,
      data.appointmentId || null,
      data.procedureName,
      data.procedureCode || null,
      data.diagnosis || null,
      data.description || null,
      data.scheduledDate || null,
      data.estimatedCost || 0,
      data.notes || null,
    ]);
    return rows[0];
  }

  async findById(id: string): Promise<TreatmentWithDetails | null> {
    const query = `
      SELECT t.*, 
             p.name as patient_name,
             u.name as doctor_name,
             d.name as department_name
      FROM treatments t
      LEFT JOIN patients p ON t.patient_id = p.id
      LEFT JOIN users u ON t.doctor_id = u.id
      LEFT JOIN departments d ON t.department_id = d.id
      WHERE t.id = $1
    `;
    const { rows } = await this.db.query(query, [id]);
    return rows[0] || null;
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    filters: {
      patientId?: string;
      doctorId?: string;
      departmentId?: string;
      status?: TreatmentStatus;
      startDate?: string;
      endDate?: string;
    } = {}
  ): Promise<{ treatments: TreatmentWithDetails[]; total: number }> {
    let query = `
      SELECT t.*, 
             p.name as patient_name,
             u.name as doctor_name,
             d.name as department_name
      FROM treatments t
      LEFT JOIN patients p ON t.patient_id = p.id
      LEFT JOIN users u ON t.doctor_id = u.id
      LEFT JOIN departments d ON t.department_id = d.id
      WHERE 1=1
    `;
    let countQuery = "SELECT COUNT(*) FROM treatments t WHERE 1=1";
    const params: any[] = [];
    let paramIndex = 1;

    if (filters.patientId) {
      query += ` AND t.patient_id = $${paramIndex}`;
      countQuery += ` AND t.patient_id = $${paramIndex}`;
      params.push(filters.patientId);
      paramIndex++;
    }

    if (filters.doctorId) {
      query += ` AND t.doctor_id = $${paramIndex}`;
      countQuery += ` AND t.doctor_id = $${paramIndex}`;
      params.push(filters.doctorId);
      paramIndex++;
    }

    if (filters.departmentId) {
      query += ` AND t.department_id = $${paramIndex}`;
      countQuery += ` AND t.department_id = $${paramIndex}`;
      params.push(filters.departmentId);
      paramIndex++;
    }

    if (filters.status) {
      query += ` AND t.status = $${paramIndex}`;
      countQuery += ` AND t.status = $${paramIndex}`;
      params.push(filters.status);
      paramIndex++;
    }

    if (filters.startDate) {
      query += ` AND t.scheduled_date >= $${paramIndex}`;
      countQuery += ` AND t.scheduled_date >= $${paramIndex}`;
      params.push(filters.startDate);
      paramIndex++;
    }

    if (filters.endDate) {
      query += ` AND t.scheduled_date <= $${paramIndex}`;
      countQuery += ` AND t.scheduled_date <= $${paramIndex}`;
      params.push(filters.endDate);
      paramIndex++;
    }

    const offset = (page - 1) * limit;
    query += ` ORDER BY t.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const [treatmentsResult, countResult] = await Promise.all([
      this.db.query(query, params),
      this.db.query(countQuery, params.slice(0, -2)),
    ]);

    return {
      treatments: treatmentsResult.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  async findByPatientId(patientId: string): Promise<TreatmentWithDetails[]> {
    const query = `
      SELECT t.*, 
             p.name as patient_name,
             u.name as doctor_name,
             d.name as department_name
      FROM treatments t
      LEFT JOIN patients p ON t.patient_id = p.id
      LEFT JOIN users u ON t.doctor_id = u.id
      LEFT JOIN departments d ON t.department_id = d.id
      WHERE t.patient_id = $1
      ORDER BY t.created_at DESC
    `;
    const { rows } = await this.db.query(query, [patientId]);
    return rows;
  }

  async update(
    id: string,
    updates: {
      doctorId?: string;
      departmentId?: string;
      appointmentId?: string;
      procedureName?: string;
      procedureCode?: string;
      diagnosis?: string;
      description?: string;
      status?: TreatmentStatus;
      scheduledDate?: string;
      completedDate?: string;
      estimatedCost?: number;
      actualCost?: number;
      notes?: string;
      followUpRequired?: boolean;
      followUpDate?: string;
    }
  ): Promise<TreatmentEntity | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    const fieldMappings: Record<string, string> = {
      doctorId: "doctor_id",
      departmentId: "department_id",
      appointmentId: "appointment_id",
      procedureName: "procedure_name",
      procedureCode: "procedure_code",
      diagnosis: "diagnosis",
      description: "description",
      status: "status",
      scheduledDate: "scheduled_date",
      completedDate: "completed_date",
      estimatedCost: "estimated_cost",
      actualCost: "actual_cost",
      notes: "notes",
      followUpRequired: "follow_up_required",
      followUpDate: "follow_up_date",
    };

    for (const [key, dbField] of Object.entries(fieldMappings)) {
      const value = (updates as any)[key];
      if (value !== undefined) {
        fields.push(`${dbField} = $${paramIndex++}`);
        values.push(value);
      }
    }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE treatments 
      SET ${fields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const { rows } = await this.db.query(query, values);
    return rows[0] || null;
  }

  async delete(id: string): Promise<boolean> {
    const { rowCount } = await this.db.query(
      "DELETE FROM treatments WHERE id = $1",
      [id]
    );
    return (rowCount ?? 0) > 0;
  }

  async getStats(): Promise<{
    completed: number;
    pending: number;
    inProgress: number;
  }> {
    const query = `
      SELECT 
        COUNT(*) FILTER (WHERE status = 'completed') as completed,
        COUNT(*) FILTER (WHERE status = 'planned') as pending,
        COUNT(*) FILTER (WHERE status = 'in-progress') as in_progress
      FROM treatments
    `;
    const { rows } = await this.db.query(query);
    return {
      completed: parseInt(rows[0].completed, 10),
      pending: parseInt(rows[0].pending, 10),
      inProgress: parseInt(rows[0].in_progress, 10),
    };
  }
}
