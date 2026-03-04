import { useQuery } from "@tanstack/react-query";
import { dashboardApi } from "../api/dashboard";

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: dashboardApi.getStats,
    refetchInterval: 60000, // Refresh every minute
  });
};

export const useRevenueChart = (days: number = 30) => {
  return useQuery({
    queryKey: ["dashboard", "revenue-chart", days],
    queryFn: () => dashboardApi.getRevenueChart(days),
  });
};

export const useAppointmentStatusChart = () => {
  return useQuery({
    queryKey: ["dashboard", "appointment-chart"],
    queryFn: dashboardApi.getAppointmentStatusChart,
  });
};

export const useTodayAppointments = () => {
  return useQuery({
    queryKey: ["dashboard", "today-appointments"],
    queryFn: dashboardApi.getTodayAppointments,
    refetchInterval: 30000, // Refresh every 30 seconds
  });
};

export const useRecentActivity = (limit: number = 10) => {
  return useQuery({
    queryKey: ["dashboard", "activity", limit],
    queryFn: () => dashboardApi.getRecentActivity(limit),
    refetchInterval: 30000, // Refresh every 30 seconds
  });
};
