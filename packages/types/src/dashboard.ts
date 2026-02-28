// Dashboard types
export interface DashboardStats {
  totalPatients: number;
  patientsThisMonth: number;
  patientsGrowth: number; // Percentage change from last month

  todayAppointments: number;
  upcomingAppointments: number;
  appointmentsThisWeek: number;

  monthlyRevenue: number;
  revenueGrowth: number; // Percentage change from last month

  pendingInvoices: number;
  overdueInvoices: number;
  overdueAmount: number;

  completedTreatments: number;
  pendingTreatments: number;
}

export interface RevenueChartData {
  date: string;
  revenue: number;
  invoiceCount: number;
}

export interface AppointmentChartData {
  status: string;
  count: number;
  color: string;
}

export interface DepartmentChartData {
  department: string;
  appointments: number;
  revenue: number;
}

export interface TodayAppointment {
  id: string;
  time: string;
  patientName: string;
  patientId: string;
  doctorName: string;
  reason: string;
  status: string;
  departmentName?: string;
  departmentColor?: string;
}

export interface ActivityLog {
  id: string;
  userId?: string;
  userName?: string;
  action:
    | "created"
    | "updated"
    | "deleted"
    | "viewed"
    | "login"
    | "logout"
    | "payment";
  entityType:
    | "patient"
    | "appointment"
    | "treatment"
    | "invoice"
    | "user"
    | "system";
  entityId?: string;
  description: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface DashboardFilters {
  startDate?: string;
  endDate?: string;
  departmentId?: string;
  doctorId?: string;
}
