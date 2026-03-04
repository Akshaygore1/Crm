// Treatment types
export type TreatmentStatus =
  | "planned"
  | "in-progress"
  | "completed"
  | "cancelled";

export interface Treatment {
  id: string;
  patientId: string;
  doctorId: string;
  departmentId?: string;
  appointmentId?: string;

  // Treatment details
  procedureName: string;
  procedureCode?: string;
  diagnosis?: string;
  description?: string;

  // Status
  status: TreatmentStatus;

  // Scheduling
  scheduledDate?: string;
  completedDate?: string;

  // Cost
  estimatedCost: number;
  actualCost: number;

  // Notes
  notes?: string;
  followUpRequired: boolean;
  followUpDate?: string;

  createdAt: string;
  updatedAt: string;
}

// Extended treatment with related entity names
export interface TreatmentWithDetails extends Treatment {
  patientName?: string;
  doctorName?: string;
  departmentName?: string;
}

export interface CreateTreatmentDTO {
  patientId: string;
  doctorId: string;
  departmentId?: string;
  appointmentId?: string;
  procedureName: string;
  procedureCode?: string;
  diagnosis?: string;
  description?: string;
  scheduledDate?: string;
  estimatedCost?: number;
  notes?: string;
}

export interface UpdateTreatmentDTO {
  doctorId?: string;
  departmentId?: string;
  appointmentId?: string;
  procedureName?: string;
  procedureCode?: string;
  diagnosis?: string;
  description?: string;
  status?: TreatmentStatus;
  scheduledDate?: string;
  completedDate?: string;
  estimatedCost?: number;
  actualCost?: number;
  notes?: string;
  followUpRequired?: boolean;
  followUpDate?: string;
}

export interface TreatmentListQuery {
  page?: number;
  limit?: number;
  patientId?: string;
  doctorId?: string;
  departmentId?: string;
  status?: TreatmentStatus;
  startDate?: string;
  endDate?: string;
}
