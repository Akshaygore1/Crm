import { eq, and, gte, lte, desc, count, sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import {
  prescriptions,
  prescriptionMedicines,
  patients,
  users,
} from "../db/schema.js";
import type * as schema from "../db/schema.js";

export interface PrescriptionMedicineEntity {
  id: string;
  prescription_id: string;
  medicine_id: string | null;
  medicine_name: string;
  dosage: string;
  morning: boolean;
  afternoon: boolean;
  evening: boolean;
  night: boolean;
  before_food: boolean;
  duration_days: number;
  instructions: string | null;
  created_at: Date;
}

export interface PrescriptionEntity {
  id: string;
  prescription_number: string;
  patient_id: string;
  doctor_id: string;
  treatment_id: string | null;
  treatment_name: string;
  diagnosis: string | null;
  prescription_date: Date;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface PrescriptionWithDetails extends PrescriptionEntity {
  patient_name?: string;
  patient_dob?: string;
  patient_gender?: string;
  patient_phone?: string;
  doctor_name?: string;
  doctor_specialization?: string;
  doctor_registration_number?: string;
  medicines: PrescriptionMedicineEntity[];
}

export class PrescriptionRepository {
  constructor(private db: PostgresJsDatabase<typeof schema>) {}

  async create(data: {
    patientId: string;
    doctorId: string;
    treatmentId?: string;
    treatmentName: string;
    diagnosis?: string;
    prescriptionDate?: string;
    notes?: string;
    medicines: {
      medicineId?: string;
      medicineName: string;
      dosage: string;
      morning?: boolean;
      afternoon?: boolean;
      evening?: boolean;
      night?: boolean;
      beforeFood?: boolean;
      durationDays?: number;
      instructions?: string;
    }[];
  }): Promise<PrescriptionWithDetails> {
    // Insert prescription
    const [prescription] = await this.db
      .insert(prescriptions)
      .values({
        patientId: data.patientId,
        doctorId: data.doctorId,
        treatmentId: data.treatmentId || null,
        treatmentName: data.treatmentName,
        diagnosis: data.diagnosis || null,
        prescriptionDate: data.prescriptionDate || sql`CURRENT_DATE`,
        notes: data.notes || null,
      })
      .returning();

    // Insert medicines
    if (data.medicines.length > 0) {
      await this.db.insert(prescriptionMedicines).values(
        data.medicines.map((med) => ({
          prescriptionId: prescription.id,
          medicineId: med.medicineId || null,
          medicineName: med.medicineName,
          dosage: med.dosage,
          morning: med.morning ?? false,
          afternoon: med.afternoon ?? false,
          evening: med.evening ?? false,
          night: med.night ?? false,
          beforeFood: med.beforeFood ?? true,
          durationDays: med.durationDays ?? 1,
          instructions: med.instructions || null,
        }))
      );
    }

    // Fetch and return the complete prescription
    return this.findById(prescription.id) as Promise<PrescriptionWithDetails>;
  }

  async findById(id: string): Promise<PrescriptionWithDetails | null> {
    const result = await this.db
      .select({
        prescription: prescriptions,
        patientName: patients.name,
        patientDob: patients.dateOfBirth,
        patientGender: patients.gender,
        patientPhone: patients.phone,
        doctorName: users.name,
        doctorSpecialization: users.specialization,
        doctorRegistrationNumber: users.registrationNumber,
      })
      .from(prescriptions)
      .leftJoin(patients, eq(prescriptions.patientId, patients.id))
      .leftJoin(users, eq(prescriptions.doctorId, users.id))
      .where(eq(prescriptions.id, id))
      .limit(1);

    if (!result.length) return null;

    // Fetch medicines
    const medicines = await this.db
      .select()
      .from(prescriptionMedicines)
      .where(eq(prescriptionMedicines.prescriptionId, id));

    return this.mapToEntityWithDetails(
      result[0].prescription,
      result[0].patientName,
      result[0].patientDob,
      result[0].patientGender,
      result[0].patientPhone,
      result[0].doctorName,
      result[0].doctorSpecialization,
      result[0].doctorRegistrationNumber,
      medicines
    );
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    filters: {
      patientId?: string;
      doctorId?: string;
      startDate?: string;
      endDate?: string;
    } = {}
  ): Promise<{ prescriptions: PrescriptionWithDetails[]; total: number }> {
    const conditions = [];

    if (filters.patientId) {
      conditions.push(eq(prescriptions.patientId, filters.patientId));
    }
    if (filters.doctorId) {
      conditions.push(eq(prescriptions.doctorId, filters.doctorId));
    }
    if (filters.startDate) {
      conditions.push(gte(prescriptions.prescriptionDate, filters.startDate));
    }
    if (filters.endDate) {
      conditions.push(lte(prescriptions.prescriptionDate, filters.endDate));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const offset = (page - 1) * limit;

    const [prescriptionList, [{ value: total }]] = await Promise.all([
      this.db
        .select({
          prescription: prescriptions,
          patientName: patients.name,
          patientDob: patients.dateOfBirth,
          patientGender: patients.gender,
          patientPhone: patients.phone,
          doctorName: users.name,
          doctorSpecialization: users.specialization,
          doctorRegistrationNumber: users.registrationNumber,
        })
        .from(prescriptions)
        .leftJoin(patients, eq(prescriptions.patientId, patients.id))
        .leftJoin(users, eq(prescriptions.doctorId, users.id))
        .where(whereClause)
        .orderBy(desc(prescriptions.createdAt))
        .limit(limit)
        .offset(offset),
      this.db
        .select({ value: count() })
        .from(prescriptions)
        .where(whereClause),
    ]);

    // Fetch all medicines for these prescriptions
    const prescriptionIds = prescriptionList.map((p) => p.prescription.id);
    let medicinesMap: Record<string, typeof prescriptionMedicines.$inferSelect[]> = {};

    if (prescriptionIds.length > 0) {
      const allMedicines = await this.db
        .select()
        .from(prescriptionMedicines)
        .where(
          sql`${prescriptionMedicines.prescriptionId} IN (${sql.join(
            prescriptionIds.map((id) => sql`${id}`),
            sql`, `
          )})`
        );

      medicinesMap = allMedicines.reduce((acc, med) => {
        if (!acc[med.prescriptionId]) {
          acc[med.prescriptionId] = [];
        }
        acc[med.prescriptionId].push(med);
        return acc;
      }, {} as Record<string, typeof prescriptionMedicines.$inferSelect[]>);
    }

    return {
      prescriptions: prescriptionList.map((p) =>
        this.mapToEntityWithDetails(
          p.prescription,
          p.patientName,
          p.patientDob,
          p.patientGender,
          p.patientPhone,
          p.doctorName,
          p.doctorSpecialization,
          p.doctorRegistrationNumber,
          medicinesMap[p.prescription.id] || []
        )
      ),
      total: Number(total),
    };
  }

  async findByPatientId(patientId: string): Promise<PrescriptionWithDetails[]> {
    const result = await this.db
      .select({
        prescription: prescriptions,
        patientName: patients.name,
        patientDob: patients.dateOfBirth,
        patientGender: patients.gender,
        patientPhone: patients.phone,
        doctorName: users.name,
        doctorSpecialization: users.specialization,
        doctorRegistrationNumber: users.registrationNumber,
      })
      .from(prescriptions)
      .leftJoin(patients, eq(prescriptions.patientId, patients.id))
      .leftJoin(users, eq(prescriptions.doctorId, users.id))
      .where(eq(prescriptions.patientId, patientId))
      .orderBy(desc(prescriptions.createdAt));

    // Fetch all medicines
    const prescriptionIds = result.map((p) => p.prescription.id);
    let medicinesMap: Record<string, typeof prescriptionMedicines.$inferSelect[]> = {};

    if (prescriptionIds.length > 0) {
      const allMedicines = await this.db
        .select()
        .from(prescriptionMedicines)
        .where(
          sql`${prescriptionMedicines.prescriptionId} IN (${sql.join(
            prescriptionIds.map((id) => sql`${id}`),
            sql`, `
          )})`
        );

      medicinesMap = allMedicines.reduce((acc, med) => {
        if (!acc[med.prescriptionId]) {
          acc[med.prescriptionId] = [];
        }
        acc[med.prescriptionId].push(med);
        return acc;
      }, {} as Record<string, typeof prescriptionMedicines.$inferSelect[]>);
    }

    return result.map((p) =>
      this.mapToEntityWithDetails(
        p.prescription,
        p.patientName,
        p.patientDob,
        p.patientGender,
        p.patientPhone,
        p.doctorName,
        p.doctorSpecialization,
        p.doctorRegistrationNumber,
        medicinesMap[p.prescription.id] || []
      )
    );
  }

  async update(
    id: string,
    updates: {
      treatmentId?: string;
      treatmentName?: string;
      diagnosis?: string;
      prescriptionDate?: string;
      notes?: string;
      medicines?: {
        medicineId?: string;
        medicineName: string;
        dosage: string;
        morning?: boolean;
        afternoon?: boolean;
        evening?: boolean;
        night?: boolean;
        beforeFood?: boolean;
        durationDays?: number;
        instructions?: string;
      }[];
    }
  ): Promise<PrescriptionWithDetails | null> {
    const updateData: Record<string, any> = {};

    if (updates.treatmentId !== undefined)
      updateData.treatmentId = updates.treatmentId;
    if (updates.treatmentName !== undefined)
      updateData.treatmentName = updates.treatmentName;
    if (updates.diagnosis !== undefined) updateData.diagnosis = updates.diagnosis;
    if (updates.prescriptionDate !== undefined)
      updateData.prescriptionDate = updates.prescriptionDate;
    if (updates.notes !== undefined) updateData.notes = updates.notes;

    if (Object.keys(updateData).length > 0) {
      updateData.updatedAt = sql`CURRENT_TIMESTAMP`;

      await this.db
        .update(prescriptions)
        .set(updateData)
        .where(eq(prescriptions.id, id));
    }

    // Update medicines if provided
    if (updates.medicines) {
      // Delete existing medicines
      await this.db
        .delete(prescriptionMedicines)
        .where(eq(prescriptionMedicines.prescriptionId, id));

      // Insert new medicines
      if (updates.medicines.length > 0) {
        await this.db.insert(prescriptionMedicines).values(
          updates.medicines.map((med) => ({
            prescriptionId: id,
            medicineId: med.medicineId || null,
            medicineName: med.medicineName,
            dosage: med.dosage,
            morning: med.morning ?? false,
            afternoon: med.afternoon ?? false,
            evening: med.evening ?? false,
            night: med.night ?? false,
            beforeFood: med.beforeFood ?? true,
            durationDays: med.durationDays ?? 1,
            instructions: med.instructions || null,
          }))
        );
      }
    }

    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    // Medicines will be cascade deleted
    const result = await this.db
      .delete(prescriptions)
      .where(eq(prescriptions.id, id));
    return result.count > 0;
  }

  private mapToEntity(
    prescription: typeof prescriptions.$inferSelect
  ): PrescriptionEntity {
    return {
      id: prescription.id,
      prescription_number: prescription.prescriptionNumber || "",
      patient_id: prescription.patientId,
      doctor_id: prescription.doctorId,
      treatment_id: prescription.treatmentId,
      treatment_name: prescription.treatmentName,
      diagnosis: prescription.diagnosis,
      prescription_date: prescription.prescriptionDate
        ? new Date(prescription.prescriptionDate)
        : new Date(),
      notes: prescription.notes,
      created_at: prescription.createdAt!,
      updated_at: prescription.updatedAt!,
    };
  }

  private mapMedicineToEntity(
    medicine: typeof prescriptionMedicines.$inferSelect
  ): PrescriptionMedicineEntity {
    return {
      id: medicine.id,
      prescription_id: medicine.prescriptionId,
      medicine_id: medicine.medicineId,
      medicine_name: medicine.medicineName,
      dosage: medicine.dosage,
      morning: medicine.morning ?? false,
      afternoon: medicine.afternoon ?? false,
      evening: medicine.evening ?? false,
      night: medicine.night ?? false,
      before_food: medicine.beforeFood ?? true,
      duration_days: medicine.durationDays ?? 1,
      instructions: medicine.instructions,
      created_at: medicine.createdAt!,
    };
  }

  private mapToEntityWithDetails(
    prescription: typeof prescriptions.$inferSelect,
    patientName: string | null,
    patientDob: string | null,
    patientGender: string | null,
    patientPhone: string | null,
    doctorName: string | null,
    doctorSpecialization: string | null,
    doctorRegistrationNumber: string | null,
    medicines: typeof prescriptionMedicines.$inferSelect[]
  ): PrescriptionWithDetails {
    return {
      ...this.mapToEntity(prescription),
      patient_name: patientName || undefined,
      patient_dob: patientDob || undefined,
      patient_gender: patientGender || undefined,
      patient_phone: patientPhone || undefined,
      doctor_name: doctorName || undefined,
      doctor_specialization: doctorSpecialization || undefined,
      doctor_registration_number: doctorRegistrationNumber || undefined,
      medicines: medicines.map((m) => this.mapMedicineToEntity(m)),
    };
  }
}
