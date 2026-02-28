import { apiClient } from "./client";
import type {
  DashboardStats,
  RevenueChartData,
  AppointmentChartData,
  TodayAppointment,
  ActivityLog,
  ApiResponse,
} from "@repo/types";

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const response =
      await apiClient.get<ApiResponse<DashboardStats>>("/dashboard/stats");
    return (
      response.data.data ?? {
        totalPatients: 0,
        patientsThisMonth: 0,
        patientsGrowth: 0,
        todayAppointments: 0,
        upcomingAppointments: 0,
        appointmentsThisWeek: 0,
        monthlyRevenue: 0,
        revenueGrowth: 0,
        pendingInvoices: 0,
        overdueInvoices: 0,
        overdueAmount: 0,
        completedTreatments: 0,
        pendingTreatments: 0,
      }
    );
  },

  getRevenueChart: async (days: number = 30): Promise<RevenueChartData[]> => {
    const response = await apiClient.get<ApiResponse<RevenueChartData[]>>(
      `/dashboard/revenue-chart?days=${days}`
    );
    return response.data.data ?? [];
  },

  getAppointmentStatusChart: async (): Promise<AppointmentChartData[]> => {
    const response = await apiClient.get<ApiResponse<AppointmentChartData[]>>(
      "/dashboard/appointment-chart"
    );
    return response.data.data ?? [];
  },

  getTodayAppointments: async (): Promise<TodayAppointment[]> => {
    const response = await apiClient.get<ApiResponse<TodayAppointment[]>>(
      "/dashboard/today-appointments"
    );
    return response.data.data ?? [];
  },

  getRecentActivity: async (limit: number = 10): Promise<ActivityLog[]> => {
    const response = await apiClient.get<ApiResponse<ActivityLog[]>>(
      `/dashboard/activity?limit=${limit}`
    );
    return response.data.data ?? [];
  },
};
