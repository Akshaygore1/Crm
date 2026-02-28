import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/auth";
import { useAuthStore } from "../store/authStore";
import type { LoginDTO, CreateUserDTO } from "@repo/types";
import { useNavigate } from "react-router-dom";

export const useLogin = () => {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (credentials: LoginDTO) => authApi.login(credentials),
    onSuccess: (response) => {
      const { user, accessToken, refreshToken } = response;
      setAuth(user, accessToken, refreshToken);
      navigate("/dashboard");
    },
  });
};

export const useRegister = () => {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (userData: CreateUserDTO) => authApi.register(userData),
    onSuccess: (response) => {
      const { user, accessToken, refreshToken } = response;
      setAuth(user, accessToken, refreshToken);
      navigate("/dashboard");
    },
  });
};

export const useLogout = () => {
  const { clearAuth } = useAuthStore();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return () => {
    clearAuth();
    queryClient.clear();
    navigate("/login");
  };
};

export const useCurrentUser = () => {
  const { user, isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: ["current-user"],
    queryFn: authApi.getCurrentUser,
    enabled: isAuthenticated(),
    initialData: user ? { data: user } : undefined,
  });
};
