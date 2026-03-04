import { sql } from "drizzle-orm";
import { db } from "../db";
import type {
  DashboardStats,
  RevenueChartData,
  AppointmentChartData,
  TodayAppointment,
  ActivityLog,
} from "@repo/types";

export class DashboardService {
  constructor(private database: typeof db) {}

  async getStats(): Promise<DashboardStats> {
    // Get patient stats using raw SQL for complex FILTER clauses
    const patientStatsResult = await this.database.execute<{
      total: string;
      this_month: string;
      last_month: string;
    }>(sql`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE EXTRACT(MONTH FROM created_at) = EXTRACT(MONTH FROM CURRENT_DATE)
                         AND EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE)) as this_month,
        COUNT(*) FILTER (WHERE EXTRACT(MONTH FROM created_at) = EXTRACT(MONTH FROM CURRENT_DATE - INTERVAL '1 month')
                         AND EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE - INTERVAL '1 month')) as last_month
      FROM patients WHERE is_active = true OR is_active IS NULL
    `);

    // Get appointment stats
    const appointmentStatsResult = await this.database.execute<{
      today: string;
      upcoming: string;
      this_week: string;
    }>(sql`
      SELECT 
        COUNT(*) FILTER (WHERE appointment_date = CURRENT_DATE AND status != 'cancelled') as today,
        COUNT(*) FILTER (WHERE appointment_date > CURRENT_DATE AND status = 'scheduled') as upcoming,
        COUNT(*) FILTER (WHERE appointment_date >= DATE_TRUNC('week', CURRENT_DATE) 
                         AND appointment_date < DATE_TRUNC('week', CURRENT_DATE) + INTERVAL '7 days') as this_week
      FROM appointments
    `);

    // Get invoice/revenue stats
    const revenueStatsResult = await this.database.execute<{
      monthly_revenue: string;
      last_month_revenue: string;
      pending_invoices: string;
      overdue_invoices: string;
      overdue_amount: string;
    }>(sql`
      SELECT 
        COALESCE(SUM(CASE WHEN EXTRACT(MONTH FROM paid_date) = EXTRACT(MONTH FROM CURRENT_DATE)
                         AND EXTRACT(YEAR FROM paid_date) = EXTRACT(YEAR FROM CURRENT_DATE)
                    THEN paid_amount ELSE 0 END), 0) as monthly_revenue,
        COALESCE(SUM(CASE WHEN EXTRACT(MONTH FROM paid_date) = EXTRACT(MONTH FROM CURRENT_DATE - INTERVAL '1 month')
                         AND EXTRACT(YEAR FROM paid_date) = EXTRACT(YEAR FROM CURRENT_DATE - INTERVAL '1 month')
                    THEN paid_amount ELSE 0 END), 0) as last_month_revenue,
        COUNT(*) FILTER (WHERE status = 'pending') as pending_invoices,
        COUNT(*) FILTER (WHERE due_date < CURRENT_DATE AND status NOT IN ('paid', 'cancelled', 'refunded')) as overdue_invoices,
        COALESCE(SUM(CASE WHEN due_date < CURRENT_DATE AND status NOT IN ('paid', 'cancelled', 'refunded')
                    THEN balance ELSE 0 END), 0) as overdue_amount
      FROM invoices
    `);

    // Get treatment stats
    const treatmentStatsResult = await this.database.execute<{
      completed: string;
      pending: string;
    }>(sql`
      SELECT 
        COUNT(*) FILTER (WHERE status = 'completed') as completed,
        COUNT(*) FILTER (WHERE status IN ('planned', 'in-progress')) as pending
      FROM treatments
    `);

    const patientStats = patientStatsResult[0];
    const appointmentStats = appointmentStatsResult[0];
    const revenueStats = revenueStatsResult[0];
    const treatmentStats = treatmentStatsResult[0];

    // Calculate growth percentages
    const patientsGrowth =
      parseInt(patientStats.last_month, 10) > 0
        ? ((parseInt(patientStats.this_month, 10) -
            parseInt(patientStats.last_month, 10)) /
            parseInt(patientStats.last_month, 10)) *
          100
        : parseInt(patientStats.this_month, 10) > 0
          ? 100
          : 0;

    const revenueGrowth =
      parseFloat(revenueStats.last_month_revenue) > 0
        ? ((parseFloat(revenueStats.monthly_revenue) -
            parseFloat(revenueStats.last_month_revenue)) /
            parseFloat(revenueStats.last_month_revenue)) *
          100
        : parseFloat(revenueStats.monthly_revenue) > 0
          ? 100
          : 0;

    return {
      totalPatients: parseInt(patientStats.total, 10),
      patientsThisMonth: parseInt(patientStats.this_month, 10),
      patientsGrowth: Math.round(patientsGrowth * 10) / 10,

      todayAppointments: parseInt(appointmentStats.today, 10),
      upcomingAppointments: parseInt(appointmentStats.upcoming, 10),
      appointmentsThisWeek: parseInt(appointmentStats.this_week, 10),

      monthlyRevenue: parseFloat(revenueStats.monthly_revenue),
      revenueGrowth: Math.round(revenueGrowth * 10) / 10,

      pendingInvoices: parseInt(revenueStats.pending_invoices, 10),
      overdueInvoices: parseInt(revenueStats.overdue_invoices, 10),
      overdueAmount: parseFloat(revenueStats.overdue_amount),

      completedTreatments: parseInt(treatmentStats.completed, 10),
      pendingTreatments: parseInt(treatmentStats.pending, 10),
    };
  }

  async getRevenueChart(days: number = 30): Promise<RevenueChartData[]> {
    const results = await this.database.execute<{
      date: string;
      revenue: string;
      invoice_count: string;
    }>(sql`
      WITH date_series AS (
        SELECT generate_series(
          CURRENT_DATE - INTERVAL '${sql.raw((days - 1).toString())} days',
          CURRENT_DATE,
          '1 day'::interval
        )::date as date
      )
      SELECT 
        TO_CHAR(ds.date, 'YYYY-MM-DD') as date,
        COALESCE(SUM(i.paid_amount), 0) as revenue,
        COUNT(i.id) as invoice_count
      FROM date_series ds
      LEFT JOIN invoices i ON DATE(i.paid_date) = ds.date AND i.status = 'paid'
      GROUP BY ds.date
      ORDER BY ds.date ASC
    `);

    return results.map((row) => ({
      date: row.date,
      revenue: parseFloat(row.revenue),
      invoiceCount: parseInt(row.invoice_count, 10),
    }));
  }

  async getAppointmentStatusChart(): Promise<AppointmentChartData[]> {
    const results = await this.database.execute<{
      status: string;
      count: string;
    }>(sql`
      SELECT 
        status,
        COUNT(*) as count
      FROM appointments
      WHERE appointment_date >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY status
    `);

    const statusColors: Record<string, string> = {
      scheduled: "#3b82f6",
      confirmed: "#10b981",
      completed: "#22c55e",
      cancelled: "#ef4444",
      "no-show": "#f59e0b",
      "in-progress": "#8b5cf6",
    };

    return results.map((row) => ({
      status: row.status,
      count: parseInt(row.count, 10),
      color: statusColors[row.status] || "#6b7280",
    }));
  }

  async getTodayAppointments(): Promise<TodayAppointment[]> {
    const results = await this.database.execute<{
      id: string;
      time: string;
      patient_name: string;
      patient_id: string;
      doctor_name: string;
      reason: string;
      status: string;
      department_name: string;
      department_color: string;
    }>(sql`
      SELECT 
        a.id,
        a.appointment_time as time,
        p.name as patient_name,
        p.id as patient_id,
        u.name as doctor_name,
        a.reason,
        a.status,
        d.name as department_name,
        d.color as department_color
      FROM appointments a
      LEFT JOIN patients p ON a.patient_id = p.id
      LEFT JOIN users u ON a.doctor_id = u.id
      LEFT JOIN departments d ON a.department_id = d.id
      WHERE a.appointment_date = CURRENT_DATE
      ORDER BY a.appointment_time ASC
    `);

    return results.map((row) => ({
      id: row.id,
      time: row.time,
      patientName: row.patient_name,
      patientId: row.patient_id,
      doctorName: row.doctor_name,
      reason: row.reason,
      status: row.status,
      departmentName: row.department_name,
      departmentColor: row.department_color,
    }));
  }

  async getRecentActivity(limit: number = 10): Promise<ActivityLog[]> {
    const results = await this.database.execute<{
      id: string;
      userId: string;
      userName: string;
      action: string;
      entityType: string;
      entityId: string;
      description: string;
      metadata: any;
      createdAt: Date;
    }>(sql`
      SELECT 
        a.id,
        a.user_id as "userId",
        u.name as "userName",
        a.action,
        a.entity_type as "entityType",
        a.entity_id as "entityId",
        a.description,
        a.metadata,
        a.created_at as "createdAt"
      FROM activity_logs a
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY a.created_at DESC
      LIMIT ${sql.raw(limit.toString())}
    `);

    return results.map((row) => ({
      id: row.id,
      userId: row.userId,
      userName: row.userName,
      action: row.action as ActivityLog["action"],
      entityType: row.entityType as ActivityLog["entityType"],
      entityId: row.entityId,
      description: row.description,
      metadata: row.metadata,
      createdAt: row.createdAt?.toISOString(),
    }));
  }
}
