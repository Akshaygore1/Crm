import type {
  Treatment,
  TreatmentWithDetails,
  CreateTreatmentDTO,
  UpdateTreatmentDTO,
  TreatmentListQuery,
  ApiResponse,
  PaginatedResponse,
} from "@repo/types";
import { apiClient } from "./client";

export const treatmentsApi = {
  getTreatments: async (query?: TreatmentListQuery) => {
    const { data } = await apiClient.get<
      PaginatedResponse<TreatmentWithDetails>
    >("/treatments", { params: query });
    return data;
  },

  getTreatment: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<TreatmentWithDetails>>(
      `/treatments/${id}`
    );
    return data.data;
  },

  createTreatment: async (treatmentData: CreateTreatmentDTO) => {
    const { data } = await apiClient.post<ApiResponse<Treatment>>(
      "/treatments",
      treatmentData
    );
    return data.data;
  },

  updateTreatment: async (id: string, treatmentData: UpdateTreatmentDTO) => {
    const { data } = await apiClient.put<ApiResponse<Treatment>>(
      `/treatments/${id}`,
      treatmentData
    );
    return data.data;
  },

  deleteTreatment: async (id: string) => {
    await apiClient.delete(`/treatments/${id}`);
  },
};
