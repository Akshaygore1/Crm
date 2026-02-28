import type {
  Department,
  CreateDepartmentDTO,
  UpdateDepartmentDTO,
  DepartmentListQuery,
  ApiResponse,
  PaginatedResponse,
} from "@repo/types";
import { apiClient } from "./client";

export const departmentsApi = {
  getDepartments: async (query?: DepartmentListQuery) => {
    const { data } = await apiClient.get<PaginatedResponse<Department>>(
      "/departments",
      { params: query }
    );
    return data;
  },

  getDepartment: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<Department>>(
      `/departments/${id}`
    );
    return data.data;
  },

  createDepartment: async (departmentData: CreateDepartmentDTO) => {
    const { data } = await apiClient.post<ApiResponse<Department>>(
      "/departments",
      departmentData
    );
    return data.data;
  },

  updateDepartment: async (id: string, departmentData: UpdateDepartmentDTO) => {
    const { data } = await apiClient.put<ApiResponse<Department>>(
      `/departments/${id}`,
      departmentData
    );
    return data.data;
  },

  deleteDepartment: async (id: string) => {
    await apiClient.delete(`/departments/${id}`);
  },
};
