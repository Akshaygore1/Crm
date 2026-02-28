import { motion } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";
import type { AppointmentChartData } from "@repo/types";

interface AppointmentStatusChartProps {
  data: AppointmentChartData[];
  loading?: boolean;
}

export function AppointmentStatusChart({
  data,
  loading = false,
}: AppointmentStatusChartProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-sage-200 p-6 shadow-sm">
        <div className="animate-pulse">
          <div className="h-6 w-48 bg-sage-200 rounded mb-6" />
          <div className="h-48 w-48 bg-sage-100 rounded-full mx-auto" />
        </div>
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item.count, 0);

  const formatLabel = (status: string) => {
    return status
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const percentage = ((item.count / total) * 100).toFixed(1);
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-sage-200">
          <p className="text-sm font-medium text-sage-900">
            {formatLabel(item.status)}
          </p>
          <p className="text-sm text-sage-600">
            Count: <span className="font-semibold">{item.count}</span>
          </p>
          <p className="text-sm text-sage-600">
            Percentage: <span className="font-semibold">{percentage}%</span>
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
            <span className="text-sm text-sage-600">
              {formatLabel(entry.value)} ({entry.payload.count})
            </span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="bg-white rounded-xl border border-sage-200 p-6 shadow-sm"
    >
      <h3 className="text-lg font-semibold text-sage-900 mb-2">
        Appointment Status
      </h3>
      <p className="text-sm text-sage-500 mb-4">Last 30 days</p>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="45%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={2}
              dataKey="count"
              nameKey="status"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={renderLegend} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="text-center mt-2">
        <span className="text-2xl font-bold text-sage-900">{total}</span>
        <span className="text-sm text-sage-500 ml-2">Total Appointments</span>
      </div>
    </motion.div>
  );
}
