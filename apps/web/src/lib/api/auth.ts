import type { LoginDTO, AuthResponse, CreateUserDTO } from "@repo/types";
import { apiClient } from "./client";

export const authApi = {
  login: async (credentials: LoginDTO) => {
    const response = await apiClient.post<{ data: AuthResponse }>(
      "/auth/login",
      credentials
    );
    return response.data.data;
  },

  register: async (userData: CreateUserDTO) => {
    const response = await apiClient.post<{ data: AuthResponse }>(
      "/auth/register",
      userData
    );
    return response.data.data;
  },

  refreshToken: async (refreshToken: string) => {
    const response = await apiClient.post<{ data: { accessToken: string } }>(
      "/auth/refresh",
      {
        refreshToken,
      }
    );
    return response.data.data;
  },

  getCurrentUser: async () => {
    const response = await apiClient.get("/auth/me");
    return response.data.data;
  },
};
