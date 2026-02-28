import { motion } from "framer-motion";
import {
  Clock,
  User,
  MoreVertical,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TodayAppointment } from "@repo/types";
import { cn } from "@/lib/utils/cn";

interface TodayScheduleProps {
  appointments: TodayAppointment[];
  loading?: boolean;
}

const statusConfig: Record<
  string,
  { icon: typeof CheckCircle; color: string; bg: string }
> = {
  scheduled: { icon: Clock, color: "text-blue-600", bg: "bg-blue-100" },
  confirmed: {
    icon: CheckCircle,
    color: "text-emerald-600",
    bg: "bg-emerald-100",
  },
  "in-progress": {
    icon: AlertCircle,
    color: "text-amber-600",
    bg: "bg-amber-100",
  },
  completed: { icon: CheckCircle, color: "text-green-600", bg: "bg-green-100" },
  cancelled: { icon: XCircle, color: "text-red-600", bg: "bg-red-100" },
  "no-show": { icon: XCircle, color: "text-gray-600", bg: "bg-gray-100" },
};

export function TodaySchedule({
  appointments,
  loading = false,
}: TodayScheduleProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-sage-200 p-6 shadow-sm">
        <div className="animate-pulse">
          <div className="h-6 w-40 bg-sage-200 rounded mb-6" />
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-4">
                <div className="h-12 w-16 bg-sage-200 rounded" />
                <div className="flex-1">
                  <div className="h-4 w-32 bg-sage-200 rounded mb-2" />
                  <div className="h-3 w-24 bg-sage-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="bg-white rounded-xl border border-sage-200 p-6 shadow-sm"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-sage-900">
            Today's Schedule
          </h3>
          <p className="text-sm text-sage-500">
            {appointments.length} appointments
          </p>
        </div>
        <Button variant="outline" size="sm">
          View All
        </Button>
      </div>

      {appointments.length === 0 ? (
        <div className="text-center py-8">
          <Clock className="h-12 w-12 text-sage-300 mx-auto mb-3" />
          <p className="text-sage-500">No appointments scheduled for today</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {appointments.map((appointment, index) => {
            const status =
              statusConfig[appointment.status] || statusConfig.scheduled;
            const StatusIcon = status.icon;

            return (
              <motion.div
                key={appointment.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-sage-50 transition-colors group"
              >
                <div
                  className="flex-shrink-0 w-16 text-center py-2 rounded-lg"
                  style={{
                    backgroundColor: appointment.departmentColor
                      ? `${appointment.departmentColor}20`
                      : "#f3f4f6",
                  }}
                >
                  <span
                    className="text-sm font-semibold"
                    style={{
                      color: appointment.departmentColor || "#374151",
                    }}
                  >
                    {formatTime(appointment.time)}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-sage-400" />
                    <span className="font-medium text-sage-900 truncate">
                      {appointment.patientName}
                    </span>
                  </div>
                  <p className="text-sm text-sage-500 truncate mt-0.5">
                    {appointment.reason}
                  </p>
                  {appointment.doctorName && (
                    <p className="text-xs text-sage-400 mt-0.5">
                      Dr. {appointment.doctorName}
                      {appointment.departmentName &&
                        ` • ${appointment.departmentName}`}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className={cn("p-1.5 rounded-full", status.bg)}>
                    <StatusIcon className={cn("h-4 w-4", status.color)} />
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>View Details</DropdownMenuItem>
                      <DropdownMenuItem>Mark as Completed</DropdownMenuItem>
                      <DropdownMenuItem>Reschedule</DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600">
                        Cancel
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
