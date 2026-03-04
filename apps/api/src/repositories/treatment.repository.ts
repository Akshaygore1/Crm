import { eq, and, gte, lte, desc, count, sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import type { TreatmentStatus } from "@repo/types";
import { treatments, patients, users, departments } from "../db/schema";
import type * as schema from "../db/schema";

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
  constructor(private db: PostgresJsDatabase<typeof schema>) {}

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
    const [treatment] = await this.db
      .insert(treatments)
      .values({
        patientId: data.patientId,
        doctorId: data.doctorId,
        departmentId: data.departmentId || null,
        appointmentId: data.appointmentId || null,
        procedureName: data.procedureName,
        procedureCode: data.procedureCode || null,
        diagnosis: data.diagnosis || null,
        description: data.description || null,
        scheduledDate: data.scheduledDate || null,
        estimatedCost: data.estimatedCost?.toString() || "0",
        notes: data.notes || null,
      })
      .returning();

    return this.mapToEntity(treatment);
  }

  async findById(id: string): Promise<TreatmentWithDetails | null> {
    const result = await this.db
      .select({
        treatment: treatments,
        patientName: patients.name,
        doctorName: users.name,
        departmentName: departments.name,
      })
      .from(treatments)
      .leftJoin(patients, eq(treatments.patientId, patients.id))
      .leftJoin(users, eq(treatments.doctorId, users.id))
      .leftJoin(departments, eq(treatments.departmentId, departments.id))
      .where(eq(treatments.id, id))
      .limit(1);

    if (!result.length) return null;

    return this.mapToEntityWithDetails(
      result[0].treatment,
      result[0].patientName,
      result[0].doctorName,
      result[0].departmentName
    );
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
    const conditions = [];

    if (filters.patientId) {
      conditions.push(eq(treatments.patientId, filters.patientId));
    }
    if (filters.doctorId) {
      conditions.push(eq(treatments.doctorId, filters.doctorId));
    }
    if (filters.departmentId) {
      conditions.push(eq(treatments.departmentId, filters.departmentId));
    }
    if (filters.status) {
      conditions.push(eq(treatments.status, filters.status));
    }
    if (filters.startDate) {
      conditions.push(gte(treatments.scheduledDate, filters.startDate));
    }
    if (filters.endDate) {
      conditions.push(lte(treatments.scheduledDate, filters.endDate));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const offset = (page - 1) * limit;

    const [treatmentsList, [{ value: total }]] = await Promise.all([
      this.db
        .select({
          treatment: treatments,
          patientName: patients.name,
          doctorName: users.name,
          departmentName: departments.name,
        })
        .from(treatments)
        .leftJoin(patients, eq(treatments.patientId, patients.id))
        .leftJoin(users, eq(treatments.doctorId, users.id))
        .leftJoin(departments, eq(treatments.departmentId, departments.id))
        .where(whereClause)
        .orderBy(desc(treatments.createdAt))
        .limit(limit)
        .offset(offset),
      this.db.select({ value: count() }).from(treatments).where(whereClause),
    ]);

    return {
      treatments: treatmentsList.map((t) =>
        this.mapToEntityWithDetails(
          t.treatment,
          t.patientName,
          t.doctorName,
          t.departmentName
        )
      ),
      total: Number(total),
    };
  }

  async findByPatientId(patientId: string): Promise<TreatmentWithDetails[]> {
    const result = await this.db
      .select({
        treatment: treatments,
        patientName: patients.name,
        doctorName: users.name,
        departmentName: departments.name,
      })
      .from(treatments)
      .leftJoin(patients, eq(treatments.patientId, patients.id))
      .leftJoin(users, eq(treatments.doctorId, users.id))
      .leftJoin(departments, eq(treatments.departmentId, departments.id))
      .where(eq(treatments.patientId, patientId))
      .orderBy(desc(treatments.createdAt));

    return result.map((t) =>
      this.mapToEntityWithDetails(
        t.treatment,
        t.patientName,
        t.doctorName,
        t.departmentName
      )
    );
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
    const updateData: Record<string, any> = {};

    if (updates.doctorId !== undefined) updateData.doctorId = updates.doctorId;
    if (updates.departmentId !== undefined)
      updateData.departmentId = updates.departmentId;
    if (updates.appointmentId !== undefined)
      updateData.appointmentId = updates.appointmentId;
    if (updates.procedureName !== undefined)
      updateData.procedureName = updates.procedureName;
    if (updates.procedureCode !== undefined)
      updateData.procedureCode = updates.procedureCode;
    if (updates.diagnosis !== undefined)
      updateData.diagnosis = updates.diagnosis;
    if (updates.description !== undefined)
      updateData.description = updates.description;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.scheduledDate !== undefined)
      updateData.scheduledDate = updates.scheduledDate;
    if (updates.completedDate !== undefined)
      updateData.completedDate = updates.completedDate;
    if (updates.estimatedCost !== undefined)
      updateData.estimatedCost = updates.estimatedCost.toString();
    if (updates.actualCost !== undefined)
      updateData.actualCost = updates.actualCost.toString();
    if (updates.notes !== undefined) updateData.notes = updates.notes;
    if (updates.followUpRequired !== undefined)
      updateData.followUpRequired = updates.followUpRequired;
    if (updates.followUpDate !== undefined)
      updateData.followUpDate = updates.followUpDate;

    if (Object.keys(updateData).length === 0) {
      const found = await this.findById(id);
      return found ? this.mapToEntity(found as any) : null;
    }

    updateData.updatedAt = sql`CURRENT_TIMESTAMP`;

    const [updated] = await this.db
      .update(treatments)
      .set(updateData)
      .where(eq(treatments.id, id))
      .returning();

    return updated ? this.mapToEntity(updated) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db
      .delete(treatments)
      .where(eq(treatments.id, id));
    return result.count > 0;
  }

  async getStats(): Promise<{
    completed: number;
    pending: number;
    inProgress: number;
  }> {
    // Using raw SQL for FILTER clause which Drizzle doesn't support directly
    const result = await this.db.execute(sql`
      SELECT 
        COUNT(*) FILTER (WHERE status = 'completed') as completed,
        COUNT(*) FILTER (WHERE status = 'planned') as pending,
        COUNT(*) FILTER (WHERE status = 'in-progress') as in_progress
      FROM treatments
    `);

    const row = result[0] as any;
    return {
      completed: parseInt(row.completed, 10),
      pending: parseInt(row.pending, 10),
      inProgress: parseInt(row.in_progress, 10),
    };
  }

  private mapToEntity(
    treatment: typeof treatments.$inferSelect
  ): TreatmentEntity {
    return {
      id: treatment.id,
      patient_id: treatment.patientId,
      doctor_id: treatment.doctorId,
      department_id: treatment.departmentId,
      appointment_id: treatment.appointmentId,
      procedure_name: treatment.procedureName,
      procedure_code: treatment.procedureCode,
      diagnosis: treatment.diagnosis,
      description: treatment.description,
      status: treatment.status,
      scheduled_date: treatment.scheduledDate
        ? new Date(treatment.scheduledDate)
        : null,
      completed_date: treatment.completedDate
        ? new Date(treatment.completedDate)
        : null,
      estimated_cost: parseFloat(treatment.estimatedCost ?? "0"),
      actual_cost: parseFloat(treatment.actualCost ?? "0"),
      notes: treatment.notes,
      follow_up_required: treatment.followUpRequired ?? false,
      follow_up_date: treatment.followUpDate
        ? new Date(treatment.followUpDate)
        : null,
      created_at: treatment.createdAt!,
      updated_at: treatment.updatedAt!,
    };
  }

  private mapToEntityWithDetails(
    treatment: typeof treatments.$inferSelect,
    patientName: string | null,
    doctorName: string | null,
    departmentName: string | null
  ): TreatmentWithDetails {
    return {
      ...this.mapToEntity(treatment),
      patient_name: patientName || undefined,
      doctor_name: doctorName || undefined,
      department_name: departmentName || undefined,
    };
  }
}
