// Department types
export interface Department {
  id: string;
  name: string;
  description?: string;
  headDoctorId?: string;
  headDoctorName?: string;
  color: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDepartmentDTO {
  name: string;
  description?: string;
  headDoctorId?: string;
  color?: string;
}

export interface UpdateDepartmentDTO {
  name?: string;
  description?: string;
  headDoctorId?: string;
  color?: string;
  isActive?: boolean;
}

export interface DepartmentListQuery {
  page?: number;
  limit?: number;
  isActive?: boolean;
}

// Department with stats for dashboard
export interface DepartmentWithStats extends Department {
  staffCount?: number;
  appointmentCount?: number;
  patientCount?: number;
}
