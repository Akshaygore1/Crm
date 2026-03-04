// Common API response types
export interface ApiResponse<T> {
  status: "success" | "error";
  message?: string;
  data?: T;
  errors?: any[];
}

export interface PaginatedResponse<T> {
  status: "success";
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ErrorResponse {
  status: "error";
  message: string;
  errors?: any[];
}
