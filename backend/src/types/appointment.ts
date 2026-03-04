// Appointment types
export type AppointmentStatus =
  | "scheduled"
  | "confirmed"
  | "in-progress"
  | "completed"
  | "cancelled"
  | "no-show";

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  departmentId?: string;
  appointmentDate: string;
  appointmentTime: string;
  duration: number;
  status: AppointmentStatus;
  reason: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Extended appointment with related entity names for display
export interface AppointmentWithDetails extends Appointment {
  patientName?: string;
  patientPhone?: string;
  doctorName?: string;
  departmentName?: string;
  departmentColor?: string;
}

export interface CreateAppointmentDTO {
  patientId: string;
  doctorId: string;
  departmentId?: string;
  appointmentDate: string;
  appointmentTime: string;
  duration?: number;
  reason: string;
  notes?: string;
}

export interface UpdateAppointmentDTO {
  patientId?: string;
  doctorId?: string;
  departmentId?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  duration?: number;
  status?: AppointmentStatus;
  reason?: string;
  notes?: string;
}

export interface AppointmentListQuery {
  page?: number;
  limit?: number;
  patientId?: string;
  doctorId?: string;
  departmentId?: string;
  date?: string;
  startDate?: string;
  endDate?: string;
  status?: AppointmentStatus;
}

// Calendar event format for react-big-calendar
export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: AppointmentWithDetails;
}
