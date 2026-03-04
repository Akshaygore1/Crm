import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  Calendar,
  CheckCircle,
  XCircle,
  Download,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";
import { useAppointmentReport, exportToCSV } from "@/lib/hooks/useReports";

interface AppointmentReportProps {
  period?: "week" | "month" | "quarter" | "year";
}

export function AppointmentReport({
  period = "month",
}: AppointmentReportProps) {
  const { data, isLoading } = useAppointmentReport({ period });

  const handleExportTrend = () => {
    if (!data) return;
    exportToCSV(data.appointmentTrend, "appointment-trend");
  };

  const handleExportByDoctor = () => {
    if (!data) return;
    exportToCSV(data.appointmentsByDoctor, "appointments-by-doctor");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-sage-200 p-6 shadow-sm"
            >
              <div className="animate-pulse">
                <div className="h-4 w-24 bg-sage-200 rounded mb-4" />
                <div className="h-8 w-32 bg-sage-200 rounded" />
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-sage-200 p-6 shadow-sm">
            <div className="animate-pulse">
              <div className="h-6 w-40 bg-sage-200 rounded mb-6" />
              <div className="h-64 bg-sage-100 rounded" />
            </div>
          </div>
          <div className="bg-white rounded-xl border border-sage-200 p-6 shadow-sm">
            <div className="animate-pulse">
              <div className="h-6 w-40 bg-sage-200 rounded mb-6" />
              <div className="h-64 bg-sage-100 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const summaryCards = [
    {
      title: "Total Appointments",
      value: data.totalAppointments,
      icon: Calendar,
      iconColor: "text-blue-600",
      iconBgColor: "bg-blue-100",
    },
    {
      title: "Completed",
      value: data.completedAppointments,
      icon: CheckCircle,
      iconColor: "text-emerald-600",
      iconBgColor: "bg-emerald-100",
    },
    {
      title: "Cancelled",
      value: data.cancelledAppointments,
      icon: XCircle,
      iconColor: "text-red-600",
      iconBgColor: "bg-red-100",
    },
    {
      title: "Completion Rate",
      value: `${data.completionRate}%`,
      icon: TrendingUp,
      iconColor: "text-purple-600",
      iconBgColor: "bg-purple-100",
    },
  ];

  const StatusTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const percentage = ((item.count / data.totalAppointments) * 100).toFixed(
        1
      );
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-sage-200">
          <p className="text-sm font-medium text-sage-900">{item.status}</p>
          <p className="text-sm text-sage-600">
            Count: <span className="font-semibold">{item.count}</span>
          </p>
          <p className="text-sm text-sage-600">
            Share: <span className="font-semibold">{percentage}%</span>
          </p>
        </div>
      );
    }
    return null;
  };

  const TrendTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-sage-200">
          <p className="text-sm font-medium text-sage-900">{label}</p>
          <p className="text-sm text-sage-600">
            Appointments:{" "}
            <span className="font-semibold">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  const renderLegend = (props: any) => {
    const { payload } = props;
    return (
      <ul className="flex flex-wrap justify-center gap-4 mt-4">
        {payload.map((entry: any, index: number) => (
          <li key={`item-${index}`} className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-sm text-sage-600">{entry.value}</span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="bg-white rounded-xl border border-sage-200 p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-sage-600">
                {card.title}
              </span>
              <div className={cn("p-2.5 rounded-lg", card.iconBgColor)}>
                <card.icon className={cn("h-5 w-5", card.iconColor)} />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-2xl font-bold text-sage-900">
                {typeof card.value === "number"
                  ? card.value.toLocaleString()
                  : card.value}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appointment Status Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-sage-900">
                Appointments by Status
              </h3>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.appointmentsByStatus}
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="count"
                      nameKey="status"
                    >
                      {data.appointmentsByStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<StatusTooltip />} />
                    <Legend content={renderLegend} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Appointments by Department */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-sage-900">
                Appointments by Department
              </h3>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.appointmentsByDepartment}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="department"
                      tick={{ fontSize: 12, fill: "#6b7280" }}
                    />
                    <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} />
                    <Tooltip />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {data.appointmentsByDepartment.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Trend Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.6 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h3 className="text-lg font-semibold text-sage-900">
              Appointment Trend (Last 30 Days)
            </h3>
            <Button variant="outline" size="sm" onClick={handleExportTrend}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data.appointmentTrend}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10, fill: "#6b7280" }}
                    tickLine={false}
                    interval="preserveStartEnd"
                    tickFormatter={(value) =>
                      new Date(value).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    }
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "#6b7280" }}
                    tickLine={false}
                  />
                  <Tooltip content={<TrendTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    dot={{ fill: "#3B82F6", strokeWidth: 2, r: 3 }}
                    activeDot={{ r: 5, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Appointments by Doctor */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.7 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h3 className="text-lg font-semibold text-sage-900">
              Appointments by Doctor
            </h3>
            <Button variant="outline" size="sm" onClick={handleExportByDoctor}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-sage-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-sage-600">
                      Doctor
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-sage-600">
                      Total
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-sage-600">
                      Completed
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-sage-600">
                      Completion Rate
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.appointmentsByDoctor.map((doctor, index) => {
                    const completionRate = (
                      (doctor.completed / doctor.count) *
                      100
                    ).toFixed(1);
                    return (
                      <tr
                        key={doctor.doctor}
                        className={cn(
                          "border-b border-sage-100",
                          index % 2 === 0 ? "bg-sage-50/50" : ""
                        )}
                      >
                        <td className="py-3 px-4 text-sm text-sage-900 font-medium">
                          {doctor.doctor}
                        </td>
                        <td className="py-3 px-4 text-sm text-sage-600">
                          {doctor.count}
                        </td>
                        <td className="py-3 px-4 text-sm text-sage-600">
                          {doctor.completed}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-sage-200 rounded-full overflow-hidden max-w-[100px]">
                              <div
                                className={cn(
                                  "h-full rounded-full",
                                  Number(completionRate) >= 90
                                    ? "bg-emerald-500"
                                    : Number(completionRate) >= 70
                                      ? "bg-blue-500"
                                      : "bg-amber-500"
                                )}
                                style={{ width: `${completionRate}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium text-sage-700">
                              {completionRate}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
