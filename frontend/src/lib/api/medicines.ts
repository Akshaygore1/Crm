import type {
  Medicine,
  CreateMedicineDTO,
  UpdateMedicineDTO,
  MedicineListQuery,
  ApiResponse,
  PaginatedResponse,
} from "@/types";
import { apiClient } from "./client";

export const medicinesApi = {
  getMedicines: async (query?: MedicineListQuery) => {
    const { data } = await apiClient.get<PaginatedResponse<Medicine>>(
      "/medicines",
      { params: query }
    );
    return data;
  },

  getMedicine: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<Medicine>>(
      `/medicines/${id}`
    );
    return data.data;
  },

  createMedicine: async (medicineData: CreateMedicineDTO) => {
    const { data } = await apiClient.post<ApiResponse<Medicine>>(
      "/medicines",
      medicineData
    );
    return data.data;
  },

  updateMedicine: async (id: string, medicineData: UpdateMedicineDTO) => {
    const { data } = await apiClient.put<ApiResponse<Medicine>>(
      `/medicines/${id}`,
      medicineData
    );
    return data.data;
  },

  deleteMedicine: async (id: string) => {
    await apiClient.delete(`/medicines/${id}`);
  },

  getCategories: async () => {
    const { data } = await apiClient.get<ApiResponse<string[]>>(
      "/medicines/categories"
    );
    return data.data;
  },
};
