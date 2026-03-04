import { useQuery } from "@tanstack/react-query";
import {
  reportsApi,
  generateMockRevenueReport,
  generateMockAppointmentReport,
  generateMockPatientReport,
  type DateRangeParams,
  type RevenueReportData,
  type AppointmentReportData,
  type PatientReportData,
} from "../api/reports";

// Use mock data for now since backend endpoints may not exist
const USE_MOCK_DATA = true;

export const useRevenueReport = (params?: DateRangeParams) => {
  return useQuery({
    queryKey: ["reports", "revenue", params],
    queryFn: async (): Promise<RevenueReportData> => {
      if (USE_MOCK_DATA) {
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 500));
        return generateMockRevenueReport();
      }
      return reportsApi.getRevenueReport(params);
    },
  });
};

export const useAppointmentReport = (params?: DateRangeParams) => {
  return useQuery({
    queryKey: ["reports", "appointments", params],
    queryFn: async (): Promise<AppointmentReportData> => {
      if (USE_MOCK_DATA) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        return generateMockAppointmentReport();
      }
      return reportsApi.getAppointmentReport(params);
    },
  });
};

export const usePatientReport = (params?: DateRangeParams) => {
  return useQuery({
    queryKey: ["reports", "patients", params],
    queryFn: async (): Promise<PatientReportData> => {
      if (USE_MOCK_DATA) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        return generateMockPatientReport();
      }
      return reportsApi.getPatientReport(params);
    },
  });
};

// Export utilities
export const downloadReport = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

// CSV export helper for client-side generation
export const exportToCSV = (
  data: Record<string, unknown>[],
  filename: string
) => {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers
        .map((header) => {
          const value = row[header];
          // Escape quotes and wrap in quotes if contains comma
          const stringValue = String(value ?? "");
          if (stringValue.includes(",") || stringValue.includes('"')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
          }
          return stringValue;
        })
        .join(",")
    ),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  downloadReport(blob, `${filename}.csv`);
};
