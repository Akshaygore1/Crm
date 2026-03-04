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
import { Users, UserPlus, Activity, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";
import { usePatientReport, exportToCSV } from "@/lib/hooks/useReports";
import { format } from "date-fns";

interface PatientReportProps {
  period?: "week" | "month" | "quarter" | "year";
}

const GENDER_COLORS = ["#3B82F6", "#EC4899", "#8B5CF6"];
const AGE_COLORS = ["#10B981", "#3B82F6", "#F97316", "#8B5CF6", "#6B7280"];

export function PatientReport({ period = "month" }: PatientReportProps) {
  const { data, isLoading } = usePatientReport({ period });

  const handleExportGrowth = () => {
    if (!data) return;
    exportToCSV(data.patientGrowth, "patient-growth");
  };

  const handleExportTopPatients = () => {
    if (!data) return;
    exportToCSV(data.topPatientsByVisits, "top-patients-by-visits");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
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
      title: "Total Patients",
      value: data.totalPatients,
      icon: Users,
      iconColor: "text-blue-600",
      iconBgColor: "bg-blue-100",
    },
    {
      title: "New This Month",
      value: data.newPatientsThisMonth,
      icon: UserPlus,
      iconColor: "text-emerald-600",
      iconBgColor: "bg-emerald-100",
    },
    {
      title: "Active Patients",
      value: data.activePatients,
      icon: Activity,
      iconColor: "text-purple-600",
      iconBgColor: "bg-purple-100",
    },
  ];

  const GenderTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const percentage = ((item.count / data.totalPatients) * 100).toFixed(1);
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-sage-200">
          <p className="text-sm font-medium text-sage-900">{item.gender}</p>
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

  const GrowthTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-sage-200">
          <p className="text-sm font-medium text-sage-900">{label}</p>
          <p className="text-sm text-sage-600">
            New Patients:{" "}
            <span className="font-semibold text-emerald-600">
              {payload[0].value}
            </span>
          </p>
          <p className="text-sm text-sage-600">
            Total:{" "}
            <span className="font-semibold">{payload[1]?.value || "N/A"}</span>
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                {card.value.toLocaleString()}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Demographics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gender Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-sage-900">
                Gender Distribution
              </h3>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.patientsByGender}
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="count"
                      nameKey="gender"
                    >
                      {data.patientsByGender.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={GENDER_COLORS[index % GENDER_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<GenderTooltip />} />
                    <Legend content={renderLegend} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Age Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-sage-900">
                Age Distribution
              </h3>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.patientsByAgeGroup}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="ageGroup"
                      tick={{ fontSize: 12, fill: "#6b7280" }}
                    />
                    <YAxis tick={{ fontSize: 12, fill: "#6b7280" }} />
                    <Tooltip />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {data.patientsByAgeGroup.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={AGE_COLORS[index % AGE_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Patient Growth Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.5 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h3 className="text-lg font-semibold text-sage-900">
              Patient Growth
            </h3>
            <Button variant="outline" size="sm" onClick={handleExportGrowth}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data.patientGrowth}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: "#6b7280" }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 12, fill: "#6b7280" }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 12, fill: "#6b7280" }}
                    tickLine={false}
                  />
                  <Tooltip content={<GrowthTooltip />} />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="newPatients"
                    name="New Patients"
                    stroke="#10B981"
                    strokeWidth={2}
                    dot={{ fill: "#10B981", strokeWidth: 2, r: 4 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="totalPatients"
                    name="Total Patients"
                    stroke="#3B82F6"
                    strokeWidth={2}
                    dot={{ fill: "#3B82F6", strokeWidth: 2, r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Top Patients by Visits */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.6 }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h3 className="text-lg font-semibold text-sage-900">
              Top Patients by Visits
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportTopPatients}
            >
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
                      Rank
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-sage-600">
                      Patient Name
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-sage-600">
                      Total Visits
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-sage-600">
                      Last Visit
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.topPatientsByVisits.map((patient, index) => (
                    <tr
                      key={patient.name}
                      className={cn(
                        "border-b border-sage-100",
                        index % 2 === 0 ? "bg-sage-50/50" : ""
                      )}
                    >
                      <td className="py-3 px-4">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold",
                            index === 0
                              ? "bg-yellow-100 text-yellow-800"
                              : index === 1
                                ? "bg-gray-200 text-gray-700"
                                : index === 2
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-sage-100 text-sage-600"
                          )}
                        >
                          {index + 1}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-sage-900 font-medium">
                        {patient.name}
                      </td>
                      <td className="py-3 px-4 text-sm text-sage-600">
                        <span className="inline-flex items-center gap-1">
                          <span className="font-semibold text-sage-900">
                            {patient.visits}
                          </span>
                          visits
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-sage-600">
                        {format(new Date(patient.lastVisit), "MMM d, yyyy")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
