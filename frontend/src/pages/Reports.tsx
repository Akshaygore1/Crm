import { useState } from "react";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { Button } from "../components/ui/button";
import {
  RevenueReport,
  AppointmentReport,
  PatientReport,
} from "../components/reports";
import {
  DollarSign,
  Calendar,
  Users,
  RefreshCw,
  BarChart3,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { cn } from "../lib/utils/cn";
import { motion } from "framer-motion";

type ReportType = "revenue" | "appointments" | "patients";
type Period = "week" | "month" | "quarter" | "year";

const reportTabs = [
  {
    id: "revenue" as ReportType,
    label: "Revenue",
    icon: DollarSign,
    description: "Financial performance and trends",
  },
  {
    id: "appointments" as ReportType,
    label: "Appointments",
    icon: Calendar,
    description: "Scheduling analytics and statistics",
  },
  {
    id: "patients" as ReportType,
    label: "Patients",
    icon: Users,
    description: "Patient demographics and growth",
  },
];

const periodOptions = [
  { value: "week" as Period, label: "This Week" },
  { value: "month" as Period, label: "This Month" },
  { value: "quarter" as Period, label: "This Quarter" },
  { value: "year" as Period, label: "This Year" },
];

export const Reports = () => {
  const [activeTab, setActiveTab] = useState<ReportType>("revenue");
  const [period, setPeriod] = useState<Period>("month");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate refresh delay
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  };

  const renderReport = () => {
    switch (activeTab) {
      case "revenue":
        return <RevenueReport period={period} />;
      case "appointments":
        return <AppointmentReport period={period} />;
      case "patients":
        return <PatientReport period={period} />;
      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-sage-900 flex items-center gap-3">
              <BarChart3 className="h-8 w-8 text-sage-600" />
              Reports & Analytics
            </h1>
            <p className="text-gray-600 mt-1">
              View detailed reports and analytics for your hospital
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={period}
              onValueChange={(value) => setPeriod(value as Period)}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                {periodOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw
                className={cn("h-4 w-4 mr-2", isRefreshing && "animate-spin")}
              />
              Refresh
            </Button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl border border-sage-200 p-2 shadow-sm">
          <nav className="flex flex-wrap gap-2">
            {reportTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive
                      ? "text-sage-900"
                      : "text-sage-600 hover:text-sage-900 hover:bg-sage-50"
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-sage-100 rounded-lg"
                      initial={false}
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 30,
                      }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <tab.icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Active Tab Description */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="text-sm text-sage-600"
        >
          {reportTabs.find((t) => t.id === activeTab)?.description}
        </motion.div>

        {/* Report Content */}
        <motion.div
          key={`${activeTab}-${period}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {renderReport()}
        </motion.div>
      </div>
    </DashboardLayout>
  );
};
