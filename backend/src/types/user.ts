// User types
export type UserRole =
  | "admin"
  | "doctor"
  | "receptionist"
  | "billing"
  | "nurse"
  | "staff";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  departmentId?: string;
  phone?: string;
  specialization?: string;
  permissions?: UserPermissions;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserPermissions {
  patients?: {
    view?: boolean;
    create?: boolean;
    edit?: boolean;
    delete?: boolean;
  };
  appointments?: {
    view?: boolean;
    create?: boolean;
    edit?: boolean;
    delete?: boolean;
  };
  treatments?: {
    view?: boolean;
    create?: boolean;
    edit?: boolean;
    delete?: boolean;
  };
  invoices?: {
    view?: boolean;
    create?: boolean;
    edit?: boolean;
    delete?: boolean;
  };
  reports?: {
    view?: boolean;
  };
  settings?: {
    view?: boolean;
    edit?: boolean;
  };
  staff?: {
    view?: boolean;
    create?: boolean;
    edit?: boolean;
    delete?: boolean;
  };
}

export interface CreateUserDTO {
  email: string;
  name: string;
  password: string;
  role: UserRole;
  departmentId?: string;
  phone?: string;
  specialization?: string;
}

export interface UpdateUserDTO {
  name?: string;
  role?: UserRole;
  departmentId?: string;
  phone?: string;
  specialization?: string;
  permissions?: UserPermissions;
  isActive?: boolean;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface JWTPayload {
  id: string;
  userId: string; // Keep for backwards compatibility
  email: string;
  role: UserRole;
}

export interface UserListQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  departmentId?: string;
  isActive?: boolean;
}
