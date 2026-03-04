import { eq, or, ilike, desc, count, sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import type { CreatePatientDTO, UpdatePatientDTO } from "@repo/types";
import { patients } from "../db/schema";
import type * as schema from "../db/schema";

export interface PatientEntity {
  id: string;
  name: string;
  email?: string;
  phone: string;
  date_of_birth: Date;
  gender: string;
  address?: string;
  blood_group?: string;
  allergies?: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  // Extended fields
  medical_record_number?: string;
  insurance_provider?: string;
  insurance_id?: string;
  insurance_group_number?: string;
  occupation?: string;
  marital_status?: string;
  preferred_language?: string;
  preferred_contact_method?: string;
  notes?: string;
  is_active: boolean;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export class PatientRepository {
  constructor(private db: PostgresJsDatabase<typeof schema>) {}

  async create(
    patientData: CreatePatientDTO,
    createdBy: string
  ): Promise<PatientEntity> {
    const [patient] = await this.db
      .insert(patients)
      .values({
        name: patientData.name,
        email: patientData.email || null,
        phone: patientData.phone,
        dateOfBirth: patientData.dateOfBirth,
        gender: patientData.gender,
        address: patientData.address || null,
        bloodGroup: patientData.bloodGroup || null,
        allergies: patientData.allergies || null,
        emergencyContactName: patientData.emergencyContactName,
        emergencyContactPhone: patientData.emergencyContactPhone,
        medicalRecordNumber: patientData.medicalRecordNumber || null,
        insuranceProvider: patientData.insuranceProvider || null,
        insuranceId: patientData.insuranceId || null,
        insuranceGroupNumber: patientData.insuranceGroupNumber || null,
        occupation: patientData.occupation || null,
        maritalStatus: patientData.maritalStatus || null,
        preferredLanguage: patientData.preferredLanguage || null,
        preferredContactMethod: patientData.preferredContactMethod || null,
        notes: patientData.notes || null,
        createdBy,
      })
      .returning();

    return this.mapToEntity(patient);
  }

  async findById(id: string): Promise<PatientEntity | null> {
    const [patient] = await this.db
      .select()
      .from(patients)
      .where(eq(patients.id, id))
      .limit(1);

    return patient ? this.mapToEntity(patient) : null;
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string
  ): Promise<{ patients: PatientEntity[]; total: number }> {
    const offset = (page - 1) * limit;

    const whereClause = search
      ? or(
          ilike(patients.name, `%${search}%`),
          ilike(patients.email, `%${search}%`),
          ilike(patients.phone, `%${search}%`)
        )
      : undefined;

    const [patientsList, [{ value: total }]] = await Promise.all([
      this.db
        .select()
        .from(patients)
        .where(whereClause)
        .orderBy(desc(patients.createdAt))
        .limit(limit)
        .offset(offset),
      this.db.select({ value: count() }).from(patients).where(whereClause),
    ]);

    return {
      patients: patientsList.map((p) => this.mapToEntity(p)),
      total: Number(total),
    };
  }

  async update(
    id: string,
    updates: UpdatePatientDTO
  ): Promise<PatientEntity | null> {
    const updateData: Record<string, any> = {};

    // Map camelCase to schema fields
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.email !== undefined) updateData.email = updates.email;
    if (updates.phone !== undefined) updateData.phone = updates.phone;
    if (updates.dateOfBirth !== undefined)
      updateData.dateOfBirth = updates.dateOfBirth;
    if (updates.gender !== undefined) updateData.gender = updates.gender;
    if (updates.address !== undefined) updateData.address = updates.address;
    if (updates.bloodGroup !== undefined)
      updateData.bloodGroup = updates.bloodGroup;
    if (updates.allergies !== undefined)
      updateData.allergies = updates.allergies;
    if (updates.emergencyContactName !== undefined)
      updateData.emergencyContactName = updates.emergencyContactName;
    if (updates.emergencyContactPhone !== undefined)
      updateData.emergencyContactPhone = updates.emergencyContactPhone;
    if (updates.medicalRecordNumber !== undefined)
      updateData.medicalRecordNumber = updates.medicalRecordNumber;
    if (updates.insuranceProvider !== undefined)
      updateData.insuranceProvider = updates.insuranceProvider;
    if (updates.insuranceId !== undefined)
      updateData.insuranceId = updates.insuranceId;
    if (updates.insuranceGroupNumber !== undefined)
      updateData.insuranceGroupNumber = updates.insuranceGroupNumber;
    if (updates.occupation !== undefined)
      updateData.occupation = updates.occupation;
    if (updates.maritalStatus !== undefined)
      updateData.maritalStatus = updates.maritalStatus;
    if (updates.preferredLanguage !== undefined)
      updateData.preferredLanguage = updates.preferredLanguage;
    if (updates.preferredContactMethod !== undefined)
      updateData.preferredContactMethod = updates.preferredContactMethod;
    if (updates.notes !== undefined) updateData.notes = updates.notes;

    if (Object.keys(updateData).length === 0) return this.findById(id);

    updateData.updatedAt = sql`CURRENT_TIMESTAMP`;

    const [updated] = await this.db
      .update(patients)
      .set(updateData)
      .where(eq(patients.id, id))
      .returning();

    return updated ? this.mapToEntity(updated) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db.delete(patients).where(eq(patients.id, id));
    return result.count > 0;
  }

  // Helper method to map database result to entity with snake_case fields
  private mapToEntity(patient: typeof patients.$inferSelect): PatientEntity {
    return {
      id: patient.id,
      name: patient.name,
      email: patient.email || undefined,
      phone: patient.phone,
      date_of_birth: new Date(patient.dateOfBirth),
      gender: patient.gender,
      address: patient.address || undefined,
      blood_group: patient.bloodGroup || undefined,
      allergies: patient.allergies || undefined,
      emergency_contact_name: patient.emergencyContactName,
      emergency_contact_phone: patient.emergencyContactPhone,
      medical_record_number: patient.medicalRecordNumber || undefined,
      insurance_provider: patient.insuranceProvider || undefined,
      insurance_id: patient.insuranceId || undefined,
      insurance_group_number: patient.insuranceGroupNumber || undefined,
      occupation: patient.occupation || undefined,
      marital_status: patient.maritalStatus || undefined,
      preferred_language: patient.preferredLanguage || undefined,
      preferred_contact_method: patient.preferredContactMethod || undefined,
      notes: patient.notes || undefined,
      is_active: patient.isActive ?? true,
      created_by: patient.createdBy!,
      created_at: patient.createdAt!,
      updated_at: patient.updatedAt!,
    };
  }
}
