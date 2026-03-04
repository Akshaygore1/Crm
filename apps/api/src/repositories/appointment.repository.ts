import { eq, and, desc, count, sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import type { CreateAppointmentDTO, UpdateAppointmentDTO } from "@repo/types";
import { appointments } from "../db/schema";
import type * as schema from "../db/schema";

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
  constructor(private db: PostgresJsDatabase<typeof schema>) {}

  async create(
    appointmentData: CreateAppointmentDTO
  ): Promise<AppointmentEntity> {
    const [appointment] = await this.db
      .insert(appointments)
      .values({
        patientId: appointmentData.patientId,
        doctorId: appointmentData.doctorId,
        departmentId: appointmentData.departmentId || null,
        appointmentDate: appointmentData.appointmentDate,
        appointmentTime: appointmentData.appointmentTime,
        duration: appointmentData.duration || 30,
        status: "scheduled",
        reason: appointmentData.reason,
        notes: appointmentData.notes || null,
      })
      .returning();

    return this.mapToEntity(appointment);
  }

  async findById(id: string): Promise<AppointmentEntity | null> {
    const [appointment] = await this.db
      .select()
      .from(appointments)
      .where(eq(appointments.id, id))
      .limit(1);

    return appointment ? this.mapToEntity(appointment) : null;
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

    const conditions = [];

    if (filters.patientId) {
      conditions.push(eq(appointments.patientId, filters.patientId));
    }
    if (filters.doctorId) {
      conditions.push(eq(appointments.doctorId, filters.doctorId));
    }
    if (filters.date) {
      conditions.push(eq(appointments.appointmentDate, filters.date));
    }
    if (filters.status) {
      conditions.push(eq(appointments.status, filters.status));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [appointmentsList, [{ value: total }]] = await Promise.all([
      this.db
        .select()
        .from(appointments)
        .where(whereClause)
        .orderBy(
          desc(appointments.appointmentDate),
          desc(appointments.appointmentTime)
        )
        .limit(limit)
        .offset(offset),
      this.db.select({ value: count() }).from(appointments).where(whereClause),
    ]);

    return {
      appointments: appointmentsList.map((a) => this.mapToEntity(a)),
      total: Number(total),
    };
  }

  async update(
    id: string,
    updates: UpdateAppointmentDTO
  ): Promise<AppointmentEntity | null> {
    const updateData: Record<string, any> = {};

    if (updates.patientId !== undefined)
      updateData.patientId = updates.patientId;
    if (updates.doctorId !== undefined) updateData.doctorId = updates.doctorId;
    if (updates.departmentId !== undefined)
      updateData.departmentId = updates.departmentId;
    if (updates.appointmentDate !== undefined)
      updateData.appointmentDate = updates.appointmentDate;
    if (updates.appointmentTime !== undefined)
      updateData.appointmentTime = updates.appointmentTime;
    if (updates.duration !== undefined) updateData.duration = updates.duration;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.reason !== undefined) updateData.reason = updates.reason;
    if (updates.notes !== undefined) updateData.notes = updates.notes;

    if (Object.keys(updateData).length === 0) return this.findById(id);

    updateData.updatedAt = sql`CURRENT_TIMESTAMP`;

    const [updated] = await this.db
      .update(appointments)
      .set(updateData)
      .where(eq(appointments.id, id))
      .returning();

    return updated ? this.mapToEntity(updated) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db
      .delete(appointments)
      .where(eq(appointments.id, id));
    return result.count > 0;
  }

  private mapToEntity(
    appointment: typeof appointments.$inferSelect
  ): AppointmentEntity {
    return {
      id: appointment.id,
      patient_id: appointment.patientId!,
      doctor_id: appointment.doctorId!,
      department_id: appointment.departmentId || undefined,
      appointment_date: new Date(appointment.appointmentDate),
      appointment_time: appointment.appointmentTime,
      duration: appointment.duration ?? 30,
      status: appointment.status,
      reason: appointment.reason,
      notes: appointment.notes || undefined,
      created_at: appointment.createdAt!,
      updated_at: appointment.updatedAt!,
    };
  }
}
