import { apiClient } from "./client";
import type { ApiResponse } from "@repo/types";

// Report-specific types
export interface RevenueReportData {
  totalRevenue: number;
  paidAmount: number;
  pendingAmount: number;
  overdueAmount: number;
  revenueByMonth: { month: string; revenue: number; invoiceCount: number }[];
  revenueByDepartment: { department: string; revenue: number; color: string }[];
  topTreatments: { name: string; revenue: number; count: number }[];
}

export interface AppointmentReportData {
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  noShowAppointments: number;
  completionRate: number;
  appointmentsByStatus: { status: string; count: number; color: string }[];
  appointmentsByDepartment: {
    department: string;
    count: number;
    color: string;
  }[];
  appointmentsByDoctor: { doctor: string; count: number; completed: number }[];
  appointmentTrend: { date: string; count: number }[];
}

export interface PatientReportData {
  totalPatients: number;
  newPatientsThisMonth: number;
  activePatients: number;
  patientsByGender: { gender: string; count: number }[];
  patientsByAgeGroup: { ageGroup: string; count: number }[];
  patientGrowth: {
    month: string;
    newPatients: number;
    totalPatients: number;
  }[];
  topPatientsByVisits: { name: string; visits: number; lastVisit: string }[];
}

export interface DateRangeParams {
  startDate?: string;
  endDate?: string;
  period?: "week" | "month" | "quarter" | "year";
}

export const reportsApi = {
  getRevenueReport: async (
    params?: DateRangeParams
  ): Promise<RevenueReportData> => {
    const response = await apiClient.get<ApiResponse<RevenueReportData>>(
      "/reports/revenue",
      { params }
    );
    return response.data.data!;
  },

  getAppointmentReport: async (
    params?: DateRangeParams
  ): Promise<AppointmentReportData> => {
    const response = await apiClient.get<ApiResponse<AppointmentReportData>>(
      "/reports/appointments",
      { params }
    );
    return response.data.data!;
  },

  getPatientReport: async (
    params?: DateRangeParams
  ): Promise<PatientReportData> => {
    const response = await apiClient.get<ApiResponse<PatientReportData>>(
      "/reports/patients",
      { params }
    );
    return response.data.data!;
  },

  // Export functions - these return downloadable file URLs
  exportRevenueReport: async (
    params?: DateRangeParams & { format: "csv" | "pdf" }
  ): Promise<Blob> => {
    const response = await apiClient.get("/reports/revenue/export", {
      params,
      responseType: "blob",
    });
    return response.data;
  },

  exportAppointmentReport: async (
    params?: DateRangeParams & { format: "csv" | "pdf" }
  ): Promise<Blob> => {
    const response = await apiClient.get("/reports/appointments/export", {
      params,
      responseType: "blob",
    });
    return response.data;
  },

  exportPatientReport: async (
    params?: DateRangeParams & { format: "csv" | "pdf" }
  ): Promise<Blob> => {
    const response = await apiClient.get("/reports/patients/export", {
      params,
      responseType: "blob",
    });
    return response.data;
  },
};

// Helper function to generate mock data when API is not available
// This will be used as fallback until backend endpoints are implemented
export const generateMockRevenueReport = (): RevenueReportData => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  return {
    totalRevenue: 125000,
    paidAmount: 98000,
    pendingAmount: 20000,
    overdueAmount: 7000,
    revenueByMonth: months.map((month) => ({
      month,
      revenue: 15000 + Math.random() * 10000,
      invoiceCount: 20 + Math.floor(Math.random() * 15),
    })),
    revenueByDepartment: [
      { department: "Cardiology", revenue: 45000, color: "#3B82F6" },
      { department: "Orthopedics", revenue: 35000, color: "#10B981" },
      { department: "General", revenue: 25000, color: "#8B5CF6" },
      { department: "Pediatrics", revenue: 20000, color: "#F97316" },
    ],
    topTreatments: [
      { name: "Cardiac Consultation", revenue: 25000, count: 50 },
      { name: "X-Ray", revenue: 18000, count: 120 },
      { name: "Blood Test", revenue: 15000, count: 200 },
      { name: "MRI Scan", revenue: 12000, count: 15 },
      { name: "Physical Therapy", revenue: 10000, count: 80 },
    ],
  };
};

export const generateMockAppointmentReport = (): AppointmentReportData => {
  const days = Array.from({ length: 30 }, (_, idx) => {
    const date = new Date();
    date.setDate(date.getDate() - 29 + idx);
    return date.toISOString().split("T")[0];
  });

  return {
    totalAppointments: 450,
    completedAppointments: 380,
    cancelledAppointments: 45,
    noShowAppointments: 25,
    completionRate: 84.4,
    appointmentsByStatus: [
      { status: "Completed", count: 380, color: "#10B981" },
      { status: "Scheduled", count: 85, color: "#3B82F6" },
      { status: "Cancelled", count: 45, color: "#EF4444" },
      { status: "No Show", count: 25, color: "#6B7280" },
    ],
    appointmentsByDepartment: [
      { department: "Cardiology", count: 120, color: "#3B82F6" },
      { department: "Orthopedics", count: 100, color: "#10B981" },
      { department: "General", count: 130, color: "#8B5CF6" },
      { department: "Pediatrics", count: 100, color: "#F97316" },
    ],
    appointmentsByDoctor: [
      { doctor: "Dr. Smith", count: 85, completed: 78 },
      { doctor: "Dr. Johnson", count: 72, completed: 65 },
      { doctor: "Dr. Williams", count: 68, completed: 60 },
      { doctor: "Dr. Brown", count: 55, completed: 50 },
    ],
    appointmentTrend: days.map((date) => ({
      date,
      count: 10 + Math.floor(Math.random() * 10),
    })),
  };
};

export const generateMockPatientReport = (): PatientReportData => {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  let runningTotal = 850;

  return {
    totalPatients: 1250,
    newPatientsThisMonth: 45,
    activePatients: 890,
    patientsByGender: [
      { gender: "Male", count: 580 },
      { gender: "Female", count: 620 },
      { gender: "Other", count: 50 },
    ],
    patientsByAgeGroup: [
      { ageGroup: "0-18", count: 180 },
      { ageGroup: "19-35", count: 320 },
      { ageGroup: "36-50", count: 350 },
      { ageGroup: "51-65", count: 250 },
      { ageGroup: "65+", count: 150 },
    ],
    patientGrowth: months.map((month) => {
      const newPatients = 30 + Math.floor(Math.random() * 30);
      runningTotal += newPatients;
      return {
        month,
        newPatients,
        totalPatients: runningTotal,
      };
    }),
    topPatientsByVisits: [
      { name: "John Doe", visits: 12, lastVisit: "2026-02-10" },
      { name: "Jane Smith", visits: 10, lastVisit: "2026-02-12" },
      { name: "Bob Johnson", visits: 8, lastVisit: "2026-02-08" },
      { name: "Alice Brown", visits: 7, lastVisit: "2026-02-14" },
      { name: "Charlie Wilson", visits: 6, lastVisit: "2026-02-11" },
    ],
  };
};
