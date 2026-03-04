import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: LucideIcon;
  iconColor?: string;
  iconBgColor?: string;
  loading?: boolean;
}

export function StatCard({
  title,
  value,
  change,
  changeLabel,
  icon: Icon,
  iconColor = "text-sage-600",
  iconBgColor = "bg-sage-100",
  loading = false,
}: StatCardProps) {
  const isPositiveChange = change !== undefined && change >= 0;

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-sage-200 p-6 shadow-sm">
        <div className="animate-pulse">
          <div className="flex items-center justify-between">
            <div className="h-4 w-24 bg-sage-200 rounded" />
            <div className="h-10 w-10 bg-sage-200 rounded-lg" />
          </div>
          <div className="mt-4 h-8 w-20 bg-sage-200 rounded" />
          <div className="mt-2 h-4 w-32 bg-sage-200 rounded" />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-xl border border-sage-200 p-6 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-sage-600">{title}</span>
        <div className={cn("p-2.5 rounded-lg", iconBgColor)}>
          <Icon className={cn("h-5 w-5", iconColor)} />
        </div>
      </div>

      <div className="mt-4">
        <span className="text-3xl font-bold text-sage-900">
          {typeof value === "number" ? value.toLocaleString() : value}
        </span>
      </div>

      {(change !== undefined || changeLabel) && (
        <div className="mt-2 flex items-center gap-2">
          {change !== undefined && (
            <span
              className={cn(
                "text-sm font-medium",
                isPositiveChange ? "text-emerald-600" : "text-red-500"
              )}
            >
              {isPositiveChange ? "+" : ""}
              {change.toFixed(1)}%
            </span>
          )}
          {changeLabel && (
            <span className="text-sm text-sage-500">{changeLabel}</span>
          )}
        </div>
      )}
    </motion.div>
  );
}
