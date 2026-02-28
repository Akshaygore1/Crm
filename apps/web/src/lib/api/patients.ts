import type {
  Patient,
  CreatePatientDTO,
  UpdatePatientDTO,
  PatientListQuery,
  ApiResponse,
  PaginatedResponse,
} from "@repo/types";
import { apiClient } from "./client";

export const patientsApi = {
  getPatients: async (query?: PatientListQuery) => {
    const { data } = await apiClient.get<PaginatedResponse<Patient>>(
      "/patients",
      { params: query }
    );
    return data;
  },

  getPatient: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<Patient>>(
      `/patients/${id}`
    );
    return data.data;
  },

  createPatient: async (patientData: CreatePatientDTO) => {
    const { data } = await apiClient.post<ApiResponse<Patient>>(
      "/patients",
      patientData
    );
    return data.data;
  },

  updatePatient: async (id: string, patientData: UpdatePatientDTO) => {
    const { data } = await apiClient.put<ApiResponse<Patient>>(
      `/patients/${id}`,
      patientData
    );
    return data.data;
  },

  deletePatient: async (id: string) => {
    await apiClient.delete(`/patients/${id}`);
  },
};
