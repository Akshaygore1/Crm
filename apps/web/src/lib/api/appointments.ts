import type {
  Appointment,
  CreateAppointmentDTO,
  UpdateAppointmentDTO,
  AppointmentListQuery,
  ApiResponse,
  PaginatedResponse,
} from "@repo/types";
import { apiClient } from "./client";

export const appointmentsApi = {
  getAppointments: async (query?: AppointmentListQuery) => {
    const { data } = await apiClient.get<PaginatedResponse<Appointment>>(
      "/appointments",
      { params: query }
    );
    return data;
  },

  getAppointment: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<Appointment>>(
      `/appointments/${id}`
    );
    return data.data;
  },

  createAppointment: async (appointmentData: CreateAppointmentDTO) => {
    const { data } = await apiClient.post<ApiResponse<Appointment>>(
      "/appointments",
      appointmentData
    );
    return data.data;
  },

  updateAppointment: async (
    id: string,
    appointmentData: UpdateAppointmentDTO
  ) => {
    const { data } = await apiClient.put<ApiResponse<Appointment>>(
      `/appointments/${id}`,
      appointmentData
    );
    return data.data;
  },

  deleteAppointment: async (id: string) => {
    await apiClient.delete(`/appointments/${id}`);
  },
};
