import {
  TreatmentRepository,
  TreatmentWithDetails,
} from "../repositories/treatment.repository.js";
import { NotFoundError } from "../utils/errors.js";
import type {
  Treatment,
  TreatmentWithDetails as TreatmentWithDetailsType,
  CreateTreatmentDTO,
  UpdateTreatmentDTO,
  TreatmentListQuery,
} from "@repo/types";

export class TreatmentService {
  constructor(private treatmentRepository: TreatmentRepository) {}

  async createTreatment(data: CreateTreatmentDTO): Promise<Treatment> {
    const treatment = await this.treatmentRepository.create(data);
    return this.mapToTreatment(treatment);
  }

  async getTreatmentById(id: string): Promise<TreatmentWithDetailsType> {
    const treatment = await this.treatmentRepository.findById(id);
    if (!treatment) {
      throw new NotFoundError("Treatment not found");
    }
    return this.mapToTreatmentWithDetails(treatment);
  }

  async getTreatments(query: TreatmentListQuery) {
    const page = query.page || 1;
    const limit = query.limit || 10;

    const { treatments, total } = await this.treatmentRepository.findAll(
      page,
      limit,
      {
        patientId: query.patientId,
        doctorId: query.doctorId,
        departmentId: query.departmentId,
        status: query.status,
        startDate: query.startDate,
        endDate: query.endDate,
      }
    );

    return {
      treatments: treatments.map((t) => this.mapToTreatmentWithDetails(t)),
      total,
    };
  }

  async getPatientTreatments(
    patientId: string
  ): Promise<TreatmentWithDetailsType[]> {
    const treatments =
      await this.treatmentRepository.findByPatientId(patientId);
    return treatments.map((t) => this.mapToTreatmentWithDetails(t));
  }

  async updateTreatment(
    id: string,
    updates: UpdateTreatmentDTO
  ): Promise<Treatment> {
    const treatment = await this.treatmentRepository.update(id, updates);
    if (!treatment) {
      throw new NotFoundError("Treatment not found");
    }
    return this.mapToTreatment(treatment);
  }

  async deleteTreatment(id: string): Promise<void> {
    const deleted = await this.treatmentRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("Treatment not found");
    }
  }

  async getStats() {
    return this.treatmentRepository.getStats();
  }

  private mapToTreatment(entity: any): Treatment {
    return {
      id: entity.id,
      patientId: entity.patient_id,
      doctorId: entity.doctor_id,
      departmentId: entity.department_id ?? undefined,
      appointmentId: entity.appointment_id ?? undefined,
      procedureName: entity.procedure_name,
      procedureCode: entity.procedure_code ?? undefined,
      diagnosis: entity.diagnosis ?? undefined,
      description: entity.description ?? undefined,
      status: entity.status,
      scheduledDate:
        entity.scheduled_date?.toISOString?.() ??
        entity.scheduled_date ??
        undefined,
      completedDate:
        entity.completed_date?.toISOString?.() ??
        entity.completed_date ??
        undefined,
      estimatedCost: parseFloat(entity.estimated_cost) || 0,
      actualCost: parseFloat(entity.actual_cost) || 0,
      notes: entity.notes ?? undefined,
      followUpRequired: entity.follow_up_required || false,
      followUpDate:
        entity.follow_up_date?.toISOString?.() ??
        entity.follow_up_date ??
        undefined,
      createdAt: entity.created_at?.toISOString?.() ?? entity.created_at,
      updatedAt: entity.updated_at?.toISOString?.() ?? entity.updated_at,
    };
  }

  private mapToTreatmentWithDetails(
    entity: TreatmentWithDetails
  ): TreatmentWithDetailsType {
    return {
      ...this.mapToTreatment(entity),
      patientName: entity.patient_name,
      doctorName: entity.doctor_name,
      departmentName: entity.department_name,
    };
  }
}
