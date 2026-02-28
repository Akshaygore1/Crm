import { motion } from "framer-motion";
import {
  UserPlus,
  Calendar,
  FileText,
  CreditCard,
  Activity,
  LogIn,
  Edit,
  Trash2,
} from "lucide-react";
import type { ActivityLog } from "@repo/types";
import { cn } from "@/lib/utils/cn";
import { formatDistanceToNow } from "date-fns";

interface RecentActivityProps {
  activities: ActivityLog[];
  loading?: boolean;
}

const actionConfig: Record<
  string,
  { icon: typeof Activity; color: string; bg: string }
> = {
  created: { icon: UserPlus, color: "text-emerald-600", bg: "bg-emerald-100" },
  updated: { icon: Edit, color: "text-blue-600", bg: "bg-blue-100" },
  deleted: { icon: Trash2, color: "text-red-600", bg: "bg-red-100" },
  viewed: { icon: Activity, color: "text-purple-600", bg: "bg-purple-100" },
  login: { icon: LogIn, color: "text-sage-600", bg: "bg-sage-100" },
  logout: { icon: LogIn, color: "text-gray-600", bg: "bg-gray-100" },
  payment: { icon: CreditCard, color: "text-green-600", bg: "bg-green-100" },
};

const entityIcons: Record<string, typeof Activity> = {
  patient: UserPlus,
  appointment: Calendar,
  treatment: FileText,
  invoice: CreditCard,
  user: UserPlus,
  system: Activity,
};

export function RecentActivity({
  activities,
  loading = false,
}: RecentActivityProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-sage-200 p-6 shadow-sm">
        <div className="animate-pulse">
          <div className="h-6 w-36 bg-sage-200 rounded mb-6" />
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex gap-3">
                <div className="h-8 w-8 bg-sage-200 rounded-full" />
                <div className="flex-1">
                  <div className="h-4 w-full bg-sage-200 rounded mb-2" />
                  <div className="h-3 w-20 bg-sage-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const formatTimeAgo = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return "Just now";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.3 }}
      className="bg-white rounded-xl border border-sage-200 p-6 shadow-sm"
    >
      <h3 className="text-lg font-semibold text-sage-900 mb-6">
        Recent Activity
      </h3>

      {activities.length === 0 ? (
        <div className="text-center py-8">
          <Activity className="h-12 w-12 text-sage-300 mx-auto mb-3" />
          <p className="text-sage-500">No recent activity</p>
        </div>
      ) : (
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {activities.map((activity, index) => {
            const action = actionConfig[activity.action] || actionConfig.viewed;
            const EntityIcon = entityIcons[activity.entityType] || Activity;

            return (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: index * 0.03 }}
                className="flex gap-3 group"
              >
                <div
                  className={cn(
                    "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
                    action.bg
                  )}
                >
                  <EntityIcon className={cn("h-4 w-4", action.color)} />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm text-sage-700">
                    {activity.userName && (
                      <span className="font-medium text-sage-900">
                        {activity.userName}
                      </span>
                    )}{" "}
                    {activity.description}
                  </p>
                  <p className="text-xs text-sage-400 mt-0.5">
                    {formatTimeAgo(activity.createdAt)}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
