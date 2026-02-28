import type {
  Invoice,
  InvoiceWithDetails,
  CreateInvoiceDTO,
  UpdateInvoiceDTO,
  RecordPaymentDTO,
  InvoiceListQuery,
  ApiResponse,
  PaginatedResponse,
} from "@repo/types";
import { apiClient } from "./client";

export const invoicesApi = {
  getInvoices: async (query?: InvoiceListQuery) => {
    const { data } = await apiClient.get<PaginatedResponse<InvoiceWithDetails>>(
      "/invoices",
      { params: query }
    );
    return data;
  },

  getInvoice: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<InvoiceWithDetails>>(
      `/invoices/${id}`
    );
    return data.data;
  },

  createInvoice: async (invoiceData: CreateInvoiceDTO) => {
    const { data } = await apiClient.post<ApiResponse<Invoice>>(
      "/invoices",
      invoiceData
    );
    return data.data;
  },

  updateInvoice: async (id: string, invoiceData: UpdateInvoiceDTO) => {
    const { data } = await apiClient.put<ApiResponse<Invoice>>(
      `/invoices/${id}`,
      invoiceData
    );
    return data.data;
  },

  deleteInvoice: async (id: string) => {
    await apiClient.delete(`/invoices/${id}`);
  },

  recordPayment: async (id: string, paymentData: RecordPaymentDTO) => {
    const { data } = await apiClient.post<ApiResponse<Invoice>>(
      `/invoices/${id}/payment`,
      paymentData
    );
    return data.data;
  },
};
