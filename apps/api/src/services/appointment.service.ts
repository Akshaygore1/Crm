import { AppointmentRepository } from "../repositories/appointment.repository.js";
import { NotFoundError } from "../utils/errors.js";
import type {
  CreateAppointmentDTO,
  UpdateAppointmentDTO,
  Appointment,
  AppointmentListQuery,
} from "@repo/types";

export class AppointmentService {
  constructor(private appointmentRepository: AppointmentRepository) {}

  async createAppointment(
    appointmentData: CreateAppointmentDTO
  ): Promise<Appointment> {
    const appointment =
      await this.appointmentRepository.create(appointmentData);
    return this.mapToAppointment(appointment);
  }

  async getAppointmentById(id: string): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findById(id);
    if (!appointment) {
      throw new NotFoundError("Appointment not found");
    }
    return this.mapToAppointment(appointment);
  }

  async getAppointments(query: AppointmentListQuery) {
    const { appointments, total } =
      await this.appointmentRepository.findAll(query);
    return {
      appointments: appointments.map(this.mapToAppointment),
      total,
    };
  }

  async updateAppointment(
    id: string,
    updates: UpdateAppointmentDTO
  ): Promise<Appointment> {
    const appointment = await this.appointmentRepository.update(id, updates);
    if (!appointment) {
      throw new NotFoundError("Appointment not found");
    }
    return this.mapToAppointment(appointment);
  }

  async deleteAppointment(id: string): Promise<void> {
    const deleted = await this.appointmentRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("Appointment not found");
    }
  }

  private mapToAppointment(entity: any): Appointment {
    return {
      id: entity.id,
      patientId: entity.patient_id,
      doctorId: entity.doctor_id,
      departmentId: entity.department_id ?? undefined,
      appointmentDate:
        entity.appointment_date?.toISOString?.()?.split("T")[0] ??
        entity.appointment_date,
      appointmentTime: entity.appointment_time,
      duration: entity.duration,
      status: entity.status,
      reason: entity.reason,
      notes: entity.notes,
      createdAt: entity.created_at?.toISOString?.() ?? entity.created_at,
      updatedAt: entity.updated_at?.toISOString?.() ?? entity.updated_at,
    };
  }
}
