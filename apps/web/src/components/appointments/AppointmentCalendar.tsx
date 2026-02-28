import { useMemo, useCallback } from "react";
import {
  Calendar,
  dateFnsLocalizer,
  Views,
  type View,
  type SlotInfo,
} from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale";
import type { AppointmentWithDetails, CalendarEvent } from "@repo/types";
import { cn } from "@/lib/utils/cn";
import "react-big-calendar/lib/css/react-big-calendar.css";

const locales = {
  "en-US": enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

interface AppointmentCalendarProps {
  appointments: AppointmentWithDetails[];
  loading?: boolean;
  view: View;
  date: Date;
  onViewChange: (view: View) => void;
  onDateChange: (date: Date) => void;
  onSelectSlot?: (slotInfo: SlotInfo) => void;
  onSelectEvent?: (event: CalendarEvent) => void;
}

const statusColors: Record<string, { bg: string; border: string }> = {
  scheduled: { bg: "bg-blue-100", border: "border-blue-400" },
  confirmed: { bg: "bg-emerald-100", border: "border-emerald-400" },
  "in-progress": { bg: "bg-amber-100", border: "border-amber-400" },
  completed: { bg: "bg-green-100", border: "border-green-400" },
  cancelled: { bg: "bg-red-100", border: "border-red-400" },
  "no-show": { bg: "bg-gray-100", border: "border-gray-400" },
};

export function AppointmentCalendar({
  appointments,
  loading = false,
  view,
  date,
  onViewChange,
  onDateChange,
  onSelectSlot,
  onSelectEvent,
}: AppointmentCalendarProps) {
  // Convert appointments to calendar events
  const events = useMemo((): CalendarEvent[] => {
    return appointments.map((appointment) => {
      const startDate = new Date(appointment.appointmentDate);
      const [hours, minutes] = appointment.appointmentTime
        .split(":")
        .map(Number);
      startDate.setHours(hours, minutes, 0, 0);

      const endDate = new Date(startDate);
      endDate.setMinutes(endDate.getMinutes() + (appointment.duration || 30));

      return {
        id: appointment.id,
        title: appointment.patientName || "Unknown Patient",
        start: startDate,
        end: endDate,
        resource: appointment,
      };
    });
  }, [appointments]);

  // Custom event component for styling
  const EventComponent = useCallback(
    ({ event }: { event: CalendarEvent }) => {
      const appointment = event.resource;
      const colors = statusColors[appointment.status] || statusColors.scheduled;

      return (
        <div
          className={cn(
            "h-full px-2 py-1 rounded text-xs border-l-4 overflow-hidden",
            colors.bg,
            colors.border
          )}
          style={{
            borderLeftColor: appointment.departmentColor || undefined,
          }}
        >
          <div className="font-medium truncate">{event.title}</div>
          {view !== "month" && (
            <div className="text-sage-600 truncate">{appointment.reason}</div>
          )}
          {appointment.doctorName && view !== "month" && (
            <div className="text-sage-500 truncate text-xs">
              Dr. {appointment.doctorName}
            </div>
          )}
        </div>
      );
    },
    [view]
  );

  // Custom time slot wrapper for styling
  const TimeSlotWrapper = useCallback(
    ({ children }: { children?: React.ReactNode }) => (
      <div className="hover:bg-sage-50 transition-colors">{children}</div>
    ),
    []
  );

  // Custom toolbar messages
  const messages = {
    today: "Today",
    previous: "Previous",
    next: "Next",
    month: "Month",
    week: "Week",
    day: "Day",
    agenda: "Agenda",
  };

  if (loading) {
    return (
      <div className="h-[600px] bg-white rounded-xl border border-sage-200 p-6 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-8 w-48 bg-sage-200 rounded mb-4" />
          <div className="h-96 w-full bg-sage-100 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-[600px] bg-white rounded-xl border border-sage-200 overflow-hidden calendar-container">
      <style>{`
        .calendar-container .rbc-calendar {
          font-family: inherit;
        }
        .calendar-container .rbc-toolbar {
          padding: 1rem;
          border-bottom: 1px solid #e5e7eb;
          margin-bottom: 0;
        }
        .calendar-container .rbc-toolbar button {
          color: #374151;
          border: 1px solid #d1d5db;
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
          font-size: 0.875rem;
          transition: all 0.15s;
        }
        .calendar-container .rbc-toolbar button:hover {
          background-color: #f3f4f6;
        }
        .calendar-container .rbc-toolbar button.rbc-active {
          background-color: #617366;
          color: white;
          border-color: #617366;
        }
        .calendar-container .rbc-toolbar-label {
          font-weight: 600;
          font-size: 1.125rem;
          color: #1f2937;
        }
        .calendar-container .rbc-header {
          padding: 0.75rem;
          font-weight: 600;
          color: #374151;
          border-bottom: 1px solid #e5e7eb;
          background-color: #f9fafb;
        }
        .calendar-container .rbc-time-view {
          border: none;
        }
        .calendar-container .rbc-time-header {
          border-bottom: 1px solid #e5e7eb;
        }
        .calendar-container .rbc-time-content {
          border-top: none;
        }
        .calendar-container .rbc-timeslot-group {
          border-bottom: 1px solid #f3f4f6;
        }
        .calendar-container .rbc-time-slot {
          border-top: none;
        }
        .calendar-container .rbc-current-time-indicator {
          background-color: #ef4444;
          height: 2px;
        }
        .calendar-container .rbc-today {
          background-color: #f0fdf4;
        }
        .calendar-container .rbc-off-range-bg {
          background-color: #f9fafb;
        }
        .calendar-container .rbc-event {
          padding: 0;
          border: none;
          background: transparent;
          border-radius: 0.25rem;
        }
        .calendar-container .rbc-event-content {
          height: 100%;
        }
        .calendar-container .rbc-day-slot .rbc-event {
          border: none;
        }
        .calendar-container .rbc-month-view {
          border: none;
        }
        .calendar-container .rbc-month-row {
          border-bottom: 1px solid #e5e7eb;
        }
        .calendar-container .rbc-day-bg {
          border-left: 1px solid #e5e7eb;
        }
        .calendar-container .rbc-date-cell {
          padding: 0.5rem;
          text-align: right;
        }
        .calendar-container .rbc-date-cell > a {
          color: #374151;
          font-weight: 500;
        }
        .calendar-container .rbc-show-more {
          color: #617366;
          font-weight: 500;
        }
      `}</style>
      <Calendar
        localizer={localizer}
        events={events}
        view={view}
        date={date}
        onView={onViewChange}
        onNavigate={onDateChange}
        onSelectSlot={onSelectSlot}
        onSelectEvent={onSelectEvent}
        selectable
        step={15}
        timeslots={4}
        min={new Date(1970, 0, 1, 7, 0, 0)}
        max={new Date(1970, 0, 1, 20, 0, 0)}
        defaultView={Views.WEEK}
        views={[Views.MONTH, Views.WEEK, Views.DAY, Views.AGENDA]}
        messages={messages}
        components={{
          event: EventComponent,
          timeSlotWrapper: TimeSlotWrapper,
        }}
        eventPropGetter={() => ({
          style: {
            backgroundColor: "transparent",
          },
        })}
        dayPropGetter={(date: Date) => {
          const today = new Date();
          const isToday =
            date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
          return {
            className: isToday ? "rbc-today" : "",
          };
        }}
      />
    </div>
  );
}
