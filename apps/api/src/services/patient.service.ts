import { PatientRepository } from "../repositories/patient.repository.js";
import { NotFoundError } from "../utils/errors.js";
import type { CreatePatientDTO, UpdatePatientDTO, Patient } from "@repo/types";

export class PatientService {
  constructor(private patientRepository: PatientRepository) {}

  async createPatient(
    patientData: CreatePatientDTO,
    createdBy: string
  ): Promise<Patient> {
    const patient = await this.patientRepository.create(patientData, createdBy);
    return this.mapToPatient(patient);
  }

  async getPatientById(id: string): Promise<Patient> {
    const patient = await this.patientRepository.findById(id);
    if (!patient) {
      throw new NotFoundError("Patient not found");
    }
    return this.mapToPatient(patient);
  }

  async getPatients(page: number = 1, limit: number = 10, search?: string) {
    const { patients, total } = await this.patientRepository.findAll(
      page,
      limit,
      search
    );
    return {
      patients: patients.map(this.mapToPatient),
      total,
    };
  }

  async updatePatient(id: string, updates: UpdatePatientDTO): Promise<Patient> {
    const patient = await this.patientRepository.update(id, updates);
    if (!patient) {
      throw new NotFoundError("Patient not found");
    }
    return this.mapToPatient(patient);
  }

  async deletePatient(id: string): Promise<void> {
    const deleted = await this.patientRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("Patient not found");
    }
  }

  private mapToPatient(entity: any): Patient {
    return {
      id: entity.id,
      name: entity.name,
      email: entity.email,
      phone: entity.phone,
      dateOfBirth:
        entity.date_of_birth?.toISOString?.()?.split("T")[0] ??
        entity.date_of_birth,
      gender: entity.gender,
      address: entity.address,
      bloodGroup: entity.blood_group,
      allergies: entity.allergies,
      emergencyContactName: entity.emergency_contact_name,
      emergencyContactPhone: entity.emergency_contact_phone,
      medicalRecordNumber: entity.medical_record_number,
      insuranceProvider: entity.insurance_provider,
      insuranceId: entity.insurance_id,
      insuranceGroupNumber: entity.insurance_group_number,
      occupation: entity.occupation,
      maritalStatus: entity.marital_status,
      preferredLanguage: entity.preferred_language,
      preferredContactMethod: entity.preferred_contact_method,
      notes: entity.notes,
      isActive: entity.is_active ?? true,
      createdBy: entity.created_by,
      createdAt: entity.created_at?.toISOString?.() ?? entity.created_at,
      updatedAt: entity.updated_at?.toISOString?.() ?? entity.updated_at,
    };
  }
}
