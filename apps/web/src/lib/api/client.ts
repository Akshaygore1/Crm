import axios, { type InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "../store/authStore";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

// Debug mode - set to true to see auth flow in console
const AUTH_DEBUG = import.meta.env.DEV;

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { accessToken } = useAuthStore.getState();
    if (AUTH_DEBUG) {
      console.log(`[Auth] Request to ${config.url}`, {
        hasToken: !!accessToken,
        tokenPreview: accessToken ? `${accessToken.substring(0, 20)}...` : null,
      });
    }
    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (AUTH_DEBUG) {
      console.log(`[Auth] Response error`, {
        status: error.response?.status,
        url: originalRequest?.url,
        isRetry: originalRequest?._retry,
      });
    }

    // If error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const { refreshToken } = useAuthStore.getState();

        if (AUTH_DEBUG) {
          console.log(`[Auth] Attempting token refresh`, {
            hasRefreshToken: !!refreshToken,
          });
        }

        if (!refreshToken) {
          // No refresh token, clear auth and redirect to login
          if (AUTH_DEBUG) {
            console.log(
              `[Auth] No refresh token available, redirecting to login`
            );
          }
          useAuthStore.getState().clearAuth();
          window.location.href = "/login";
          return Promise.reject(error);
        }

        // Try to refresh the token
        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken: newAccessToken } = response.data.data;

        if (AUTH_DEBUG) {
          console.log(`[Auth] Token refresh successful`, {
            newTokenPreview: newAccessToken
              ? `${newAccessToken.substring(0, 20)}...`
              : null,
          });
        }

        // Update the access token
        useAuthStore.getState().setAccessToken(newAccessToken);

        // Retry the original request with new token
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, clear auth and redirect to login
        if (AUTH_DEBUG) {
          console.log(`[Auth] Token refresh failed`, refreshError);
        }
        useAuthStore.getState().clearAuth();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
