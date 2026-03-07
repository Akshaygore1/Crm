import type {
  PrescriptionWithDetails,
  CreatePrescriptionDTO,
  UpdatePrescriptionDTO,
  PrescriptionListQuery,
  ApiResponse,
  PaginatedResponse,
} from "@/types";
import { apiClient } from "./client";

export const prescriptionsApi = {
  getPrescriptions: async (query?: PrescriptionListQuery) => {
    const { data } = await apiClient.get<
      PaginatedResponse<PrescriptionWithDetails>
    >("/prescriptions", { params: query });
    return data;
  },

  getPrescription: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<PrescriptionWithDetails>>(
      `/prescriptions/${id}`
    );
    return data.data;
  },

  getPatientPrescriptions: async (patientId: string) => {
    const { data } = await apiClient.get<
      ApiResponse<PrescriptionWithDetails[]>
    >(`/prescriptions/patient/${patientId}`);
    return data.data;
  },

  createPrescription: async (prescriptionData: CreatePrescriptionDTO) => {
    const { data } = await apiClient.post<
      ApiResponse<PrescriptionWithDetails>
    >("/prescriptions", prescriptionData);
    return data.data;
  },

  updatePrescription: async (
    id: string,
    prescriptionData: UpdatePrescriptionDTO
  ) => {
    const { data } = await apiClient.put<ApiResponse<PrescriptionWithDetails>>(
      `/prescriptions/${id}`,
      prescriptionData
    );
    return data.data;
  },

  deletePrescription: async (id: string) => {
    await apiClient.delete(`/prescriptions/${id}`);
  },
};
