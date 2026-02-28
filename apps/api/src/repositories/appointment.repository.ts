import { Pool } from "pg";
import type { CreateAppointmentDTO, UpdateAppointmentDTO } from "@repo/types";

export interface AppointmentEntity {
  id: string;
  patient_id: string;
  doctor_id: string;
  department_id?: string;
  appointment_date: Date;
  appointment_time: string;
  duration: number;
  status: string;
  reason: string;
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

export class AppointmentRepository {
  constructor(private db: Pool) {}

  async create(
    appointmentData: CreateAppointmentDTO
  ): Promise<AppointmentEntity> {
    const query = `
      INSERT INTO appointments (
        patient_id, doctor_id, department_id, appointment_date, appointment_time,
        duration, status, reason, notes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    const { rows } = await this.db.query(query, [
      appointmentData.patientId,
      appointmentData.doctorId,
      appointmentData.departmentId || null,
      appointmentData.appointmentDate,
      appointmentData.appointmentTime,
      appointmentData.duration || 30,
      "scheduled",
      appointmentData.reason,
      appointmentData.notes || null,
    ]);
    return rows[0];
  }

  async findById(id: string): Promise<AppointmentEntity | null> {
    const query = "SELECT * FROM appointments WHERE id = $1";
    const { rows } = await this.db.query(query, [id]);
    return rows[0] || null;
  }

  async findAll(filters: {
    page?: number;
    limit?: number;
    patientId?: string;
    doctorId?: string;
    date?: string;
    status?: string;
  }): Promise<{ appointments: AppointmentEntity[]; total: number }> {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const params: any[] = [];
    let paramCount = 1;

    if (filters.patientId) {
      conditions.push(`patient_id = $${paramCount++}`);
      params.push(filters.patientId);
    }
    if (filters.doctorId) {
      conditions.push(`doctor_id = $${paramCount++}`);
      params.push(filters.doctorId);
    }
    if (filters.date) {
      conditions.push(`appointment_date = $${paramCount++}`);
      params.push(filters.date);
    }
    if (filters.status) {
      conditions.push(`status = $${paramCount++}`);
      params.push(filters.status);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const query = `
      SELECT * FROM appointments
      ${whereClause}
      ORDER BY appointment_date DESC, appointment_time DESC
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    params.push(limit, offset);

    const countQuery = `SELECT COUNT(*) FROM appointments ${whereClause}`;
    const countParams = params.slice(0, -2);

    const [appointmentsResult, countResult] = await Promise.all([
      this.db.query(query, params),
      this.db.query(countQuery, countParams),
    ]);

    return {
      appointments: appointmentsResult.rows,
      total: parseInt(countResult.rows[0].count),
    };
  }

  async update(
    id: string,
    updates: UpdateAppointmentDTO
  ): Promise<AppointmentEntity | null> {
    const fields = Object.keys(updates);
    const values = Object.values(updates);

    if (fields.length === 0) return this.findById(id);

    const setClause = fields
      .map((field, idx) => {
        const snakeField = field.replace(/([A-Z])/g, "_$1").toLowerCase();
        return `${snakeField} = $${idx + 2}`;
      })
      .join(", ");

    const query = `
      UPDATE appointments
      SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;

    const { rows } = await this.db.query(query, [id, ...values]);
    return rows[0] || null;
  }

  async delete(id: string): Promise<boolean> {
    const query = "DELETE FROM appointments WHERE id = $1";
    const { rowCount } = await this.db.query(query, [id]);
    return (rowCount ?? 0) > 0;
  }
}
