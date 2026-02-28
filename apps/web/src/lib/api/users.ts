import type {
  User,
  UserListQuery,
  CreateUserDTO,
  UpdateUserDTO,
  ApiResponse,
} from "@repo/types";
import { apiClient } from "./client";

export const usersApi = {
  getUsers: async (query?: UserListQuery) => {
    const { data } = await apiClient.get<ApiResponse<User[]>>("/users", {
      params: query,
    });
    return data.data;
  },

  getUser: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<User>>(`/users/${id}`);
    return data.data;
  },

  getDoctors: async () => {
    const { data } = await apiClient.get<ApiResponse<User[]>>("/users", {
      params: { role: "doctor", isActive: true },
    });
    return data.data;
  },

  createUser: async (userData: CreateUserDTO) => {
    const { data } = await apiClient.post<ApiResponse<User>>(
      "/users",
      userData
    );
    return data.data;
  },

  updateUser: async (id: string, userData: UpdateUserDTO) => {
    const { data } = await apiClient.put<ApiResponse<User>>(
      `/users/${id}`,
      userData
    );
    return data.data;
  },

  deleteUser: async (id: string) => {
    await apiClient.delete(`/users/${id}`);
  },
};
