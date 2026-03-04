import { DashboardLayout } from "../components/layout/DashboardLayout";
import {
  StatCard,
  RevenueChart,
  AppointmentStatusChart,
  TodaySchedule,
  RecentActivity,
  QuickActions,
} from "../components/dashboard";
import {
  useDashboardStats,
  useRevenueChart,
  useAppointmentStatusChart,
  useTodayAppointments,
  useRecentActivity,
} from "../lib/hooks/useDashboard";
import {
  Users,
  Calendar,
  DollarSign,
  FileText,
  Clock,
  AlertCircle,
} from "lucide-react";

export const Dashboard = () => {
  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
  } = useDashboardStats();
  const { data: revenueData, isLoading: revenueLoading } = useRevenueChart(30);
  const { data: appointmentData, isLoading: appointmentLoading } =
    useAppointmentStatusChart();
  const { data: todayAppointments, isLoading: todayLoading } =
    useTodayAppointments();
  const { data: activities, isLoading: activitiesLoading } =
    useRecentActivity(10);

  // Show error state if stats failed to load
  if (statsError) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-96">
          <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
          <h2 className="text-xl font-semibold text-sage-900 mb-2">
            Failed to load dashboard
          </h2>
          <p className="text-sage-600">
            Please check your connection and try again.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-sage-900">
              Dashboard
            </h1>
            <p className="text-gray-600 mt-1">
              Welcome back! Here's what's happening today.
            </p>
          </div>
          <QuickActions />
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Patients"
            value={stats?.totalPatients ?? 0}
            change={stats?.patientsGrowth}
            changeLabel="vs last month"
            icon={Users}
            iconColor="text-emerald-600"
            iconBgColor="bg-emerald-100"
            loading={statsLoading}
          />
          <StatCard
            title="Today's Appointments"
            value={stats?.todayAppointments ?? 0}
            changeLabel={`${stats?.upcomingAppointments ?? 0} upcoming this week`}
            icon={Calendar}
            iconColor="text-blue-600"
            iconBgColor="bg-blue-100"
            loading={statsLoading}
          />
          <StatCard
            title="Monthly Revenue"
            value={stats ? `$${stats.monthlyRevenue.toLocaleString()}` : "$0"}
            change={stats?.revenueGrowth}
            changeLabel="vs last month"
            icon={DollarSign}
            iconColor="text-amber-600"
            iconBgColor="bg-amber-100"
            loading={statsLoading}
          />
          <StatCard
            title="Pending Invoices"
            value={stats?.pendingInvoices ?? 0}
            changeLabel={
              stats?.overdueInvoices
                ? `${stats.overdueInvoices} overdue`
                : "No overdue"
            }
            icon={FileText}
            iconColor="text-purple-600"
            iconBgColor="bg-purple-100"
            loading={statsLoading}
          />
        </div>

        {/* Charts Section */}
        <div className="grid gap-6 lg:grid-cols-2">
          <RevenueChart data={revenueData ?? []} loading={revenueLoading} />
          <AppointmentStatusChart
            data={appointmentData ?? []}
            loading={appointmentLoading}
          />
        </div>

        {/* Schedule and Activity Section */}
        <div className="grid gap-6 lg:grid-cols-2">
          <TodaySchedule
            appointments={todayAppointments ?? []}
            loading={todayLoading}
          />
          <RecentActivity
            activities={activities ?? []}
            loading={activitiesLoading}
          />
        </div>

        {/* Additional Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Appointments This Week"
            value={stats?.appointmentsThisWeek ?? 0}
            icon={Clock}
            iconColor="text-cyan-600"
            iconBgColor="bg-cyan-100"
            loading={statsLoading}
          />
          <StatCard
            title="Completed Treatments"
            value={stats?.completedTreatments ?? 0}
            changeLabel={`${stats?.pendingTreatments ?? 0} pending`}
            icon={FileText}
            iconColor="text-green-600"
            iconBgColor="bg-green-100"
            loading={statsLoading}
          />
          <StatCard
            title="Overdue Amount"
            value={stats ? `$${stats.overdueAmount.toLocaleString()}` : "$0"}
            icon={AlertCircle}
            iconColor="text-red-600"
            iconBgColor="bg-red-100"
            loading={statsLoading}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};
