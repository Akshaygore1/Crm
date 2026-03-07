import {
  PrescriptionRepository,
  PrescriptionWithDetails as PrescriptionWithDetailsEntity,
  PrescriptionMedicineEntity,
} from "../repositories/prescription.repository.js";
import { NotFoundError } from "../utils/errors.js";
import type {
  PrescriptionWithDetails,
  PrescriptionMedicine,
  CreatePrescriptionDTO,
  UpdatePrescriptionDTO,
  PrescriptionListQuery,
} from "../types/prescription.js";

export class PrescriptionService {
  constructor(private prescriptionRepository: PrescriptionRepository) {}

  async createPrescription(
    data: CreatePrescriptionDTO,
    doctorId: string
  ): Promise<PrescriptionWithDetails> {
    const prescription = await this.prescriptionRepository.create({
      ...data,
      doctorId,
    });
    return this.mapToDTO(prescription);
  }

  async getPrescriptionById(id: string): Promise<PrescriptionWithDetails> {
    const prescription = await this.prescriptionRepository.findById(id);
    if (!prescription) {
      throw new NotFoundError("Prescription not found");
    }
    return this.mapToDTO(prescription);
  }

  async getPrescriptions(query: PrescriptionListQuery) {
    const page = query.page || 1;
    const limit = query.limit || 10;

    const { prescriptions, total } = await this.prescriptionRepository.findAll(
      page,
      limit,
      {
        patientId: query.patientId,
        doctorId: query.doctorId,
        startDate: query.startDate,
        endDate: query.endDate,
      }
    );

    return {
      prescriptions: prescriptions.map((p) => this.mapToDTO(p)),
      total,
    };
  }

  async getPatientPrescriptions(
    patientId: string
  ): Promise<PrescriptionWithDetails[]> {
    const prescriptions =
      await this.prescriptionRepository.findByPatientId(patientId);
    return prescriptions.map((p) => this.mapToDTO(p));
  }

  async updatePrescription(
    id: string,
    updates: UpdatePrescriptionDTO
  ): Promise<PrescriptionWithDetails> {
    const prescription = await this.prescriptionRepository.update(id, updates);
    if (!prescription) {
      throw new NotFoundError("Prescription not found");
    }
    return this.mapToDTO(prescription);
  }

  async deletePrescription(id: string): Promise<void> {
    const deleted = await this.prescriptionRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("Prescription not found");
    }
  }

  // Helper to calculate patient age from DOB
  private calculateAge(dob: string): number {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  }

  private mapMedicineToDTO(entity: PrescriptionMedicineEntity): PrescriptionMedicine {
    return {
      id: entity.id,
      prescriptionId: entity.prescription_id,
      medicineId: entity.medicine_id ?? undefined,
      medicineName: entity.medicine_name,
      dosage: entity.dosage,
      morning: entity.morning,
      afternoon: entity.afternoon,
      evening: entity.evening,
      night: entity.night,
      beforeFood: entity.before_food,
      durationDays: entity.duration_days,
      instructions: entity.instructions ?? undefined,
      createdAt:
        entity.created_at?.toISOString?.() ?? String(entity.created_at),
    };
  }

  private mapToDTO(entity: PrescriptionWithDetailsEntity): PrescriptionWithDetails {
    return {
      id: entity.id,
      prescriptionNumber: entity.prescription_number,
      patientId: entity.patient_id,
      doctorId: entity.doctor_id,
      treatmentId: entity.treatment_id ?? undefined,
      treatmentName: entity.treatment_name,
      diagnosis: entity.diagnosis ?? undefined,
      prescriptionDate:
        entity.prescription_date?.toISOString?.()?.split("T")[0] ??
        String(entity.prescription_date),
      notes: entity.notes ?? undefined,
      createdAt:
        entity.created_at?.toISOString?.() ?? String(entity.created_at),
      updatedAt:
        entity.updated_at?.toISOString?.() ?? String(entity.updated_at),
      patientName: entity.patient_name,
      patientAge: entity.patient_dob
        ? this.calculateAge(entity.patient_dob)
        : undefined,
      patientGender: entity.patient_gender,
      patientPhone: entity.patient_phone,
      doctorName: entity.doctor_name,
      doctorSpecialization: entity.doctor_specialization,
      doctorRegistrationNumber: entity.doctor_registration_number,
      medicines: entity.medicines.map((m) => this.mapMedicineToDTO(m)),
    };
  }
}
