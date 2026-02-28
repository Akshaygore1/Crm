import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Views, type View, type SlotInfo } from "react-big-calendar";
import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfDay,
  endOfDay,
} from "date-fns";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Button } from "../components/ui/button";
import {
  AppointmentCalendar,
  AppointmentFormDialog,
} from "../components/appointments";
import {
  Plus,
  Calendar as CalendarIcon,
  List,
  RefreshCw,
  Filter,
} from "lucide-react";
import {
  useAppointments,
  useDeleteAppointment,
} from "../lib/hooks/useAppointments";
import { useDoctors } from "../lib/hooks/useUsers";
import { useDepartments } from "../lib/hooks/useDepartments";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "../components/ui/dropdown-menu";
import type {
  Appointment,
  CalendarEvent,
  AppointmentWithDetails,
} from "@repo/types";
import { cn } from "../lib/utils/cn";
import { toast } from "sonner";
import { MoreVertical, Edit, Trash2, CheckCircle, XCircle } from "lucide-react";

type ViewMode = "calendar" | "list";

const statusColors: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  "in-progress": "bg-amber-100 text-amber-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  "no-show": "bg-gray-100 text-gray-800",
};

export const Appointments = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<ViewMode>("calendar");
  const [calendarView, setCalendarView] = useState<View>(Views.WEEK);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [initialDate, setInitialDate] = useState<Date | undefined>();
  const [initialTime, setInitialTime] = useState<string | undefined>();

  // Filters
  const [doctorFilter, setDoctorFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Calculate date range based on calendar view
  const dateRange = useMemo(() => {
    switch (calendarView) {
      case Views.MONTH:
        return {
          startDate: format(startOfMonth(currentDate), "yyyy-MM-dd"),
          endDate: format(endOfMonth(currentDate), "yyyy-MM-dd"),
        };
      case Views.WEEK:
        return {
          startDate: format(startOfWeek(currentDate), "yyyy-MM-dd"),
          endDate: format(endOfWeek(currentDate), "yyyy-MM-dd"),
        };
      case Views.DAY:
        return {
          startDate: format(startOfDay(currentDate), "yyyy-MM-dd"),
          endDate: format(endOfDay(currentDate), "yyyy-MM-dd"),
        };
      default:
        return {
          startDate: format(startOfWeek(currentDate), "yyyy-MM-dd"),
          endDate: format(endOfWeek(currentDate), "yyyy-MM-dd"),
        };
    }
  }, [calendarView, currentDate]);

  const {
    data: appointmentsData,
    isLoading,
    refetch,
    isRefetching,
  } = useAppointments({
    ...dateRange,
    doctorId: doctorFilter !== "all" ? doctorFilter : undefined,
    departmentId: departmentFilter !== "all" ? departmentFilter : undefined,
    status: statusFilter !== "all" ? (statusFilter as any) : undefined,
  });
  const { data: doctors } = useDoctors();
  const { data: departmentsResponse } = useDepartments({ isActive: true });
  const departments = departmentsResponse?.data || [];
  const deleteAppointment = useDeleteAppointment();

  // Handle URL action parameter
  useEffect(() => {
    const action = searchParams.get("action");
    if (action === "new") {
      handleAddNew();
      searchParams.delete("action");
      setSearchParams(searchParams);
    }
  }, [searchParams, setSearchParams]);

  const handleAddNew = () => {
    setSelectedAppointment(null);
    setInitialDate(undefined);
    setInitialTime(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setInitialDate(undefined);
    setInitialTime(undefined);
    setIsFormOpen(true);
  };

  const handleDelete = async (appointment: Appointment) => {
    if (window.confirm("Are you sure you want to delete this appointment?")) {
      try {
        await deleteAppointment.mutateAsync(appointment.id);
        toast.success("Appointment deleted successfully");
      } catch {
        toast.error("Failed to delete appointment");
      }
    }
  };

  const handleSlotSelect = (slotInfo: SlotInfo) => {
    setSelectedAppointment(null);
    setInitialDate(slotInfo.start);
    setInitialTime(format(slotInfo.start, "HH:mm"));
    setIsFormOpen(true);
  };

  const handleEventSelect = (event: CalendarEvent) => {
    setSelectedAppointment(event.resource as Appointment);
    setInitialDate(undefined);
    setInitialTime(undefined);
    setIsFormOpen(true);
  };

  const handleFormClose = (open: boolean) => {
    setIsFormOpen(open);
    if (!open) {
      setSelectedAppointment(null);
      setInitialDate(undefined);
      setInitialTime(undefined);
    }
  };

  // Transform appointments for calendar
  const calendarAppointments: AppointmentWithDetails[] = useMemo(() => {
    if (!appointmentsData?.data) return [];
    return appointmentsData.data as AppointmentWithDetails[];
  }, [appointmentsData]);

  const formatStatusLabel = (status: string) => {
    return status
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-sage-900">
              Appointments
            </h1>
            <p className="text-gray-600 mt-1">
              Schedule and manage patient appointments
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isRefetching}
            >
              <RefreshCw
                className={cn("h-4 w-4 mr-2", isRefetching && "animate-spin")}
              />
              Refresh
            </Button>
            <Button onClick={handleAddNew}>
              <Plus className="w-4 h-4 mr-2" />
              New Appointment
            </Button>
          </div>
        </div>

        {/* Filters and View Toggle */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-sage-500" />
                  <span className="text-sm font-medium text-sage-700">
                    Filters:
                  </span>
                </div>

                <Select value={doctorFilter} onValueChange={setDoctorFilter}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="All Doctors" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Doctors</SelectItem>
                    {doctors?.map((doctor) => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        Dr. {doctor.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={departmentFilter}
                  onValueChange={setDepartmentFilter}
                >
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="no-show">No Show</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* View Toggle */}
              <div className="flex items-center gap-1 bg-sage-100 p-1 rounded-lg">
                <Button
                  variant={viewMode === "calendar" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("calendar")}
                  className={cn(
                    viewMode === "calendar"
                      ? "bg-white shadow-sm"
                      : "hover:bg-transparent"
                  )}
                >
                  <CalendarIcon className="h-4 w-4 mr-2" />
                  Calendar
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className={cn(
                    viewMode === "list"
                      ? "bg-white shadow-sm"
                      : "hover:bg-transparent"
                  )}
                >
                  <List className="h-4 w-4 mr-2" />
                  List
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {viewMode === "calendar" ? (
              <AppointmentCalendar
                appointments={calendarAppointments}
                loading={isLoading}
                view={calendarView}
                date={currentDate}
                onViewChange={setCalendarView}
                onDateChange={setCurrentDate}
                onSelectSlot={handleSlotSelect}
                onSelectEvent={handleEventSelect}
              />
            ) : (
              /* List View */
              <div>
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <RefreshCw className="h-8 w-8 animate-spin text-sage-600 mb-4" />
                    <p className="text-gray-600">Loading appointments...</p>
                  </div>
                ) : !appointmentsData?.data ||
                  appointmentsData.data.length === 0 ? (
                  <div className="text-center py-12">
                    <CalendarIcon className="h-12 w-12 text-sage-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-sage-900 mb-2">
                      No appointments found
                    </h3>
                    <p className="text-gray-600 mb-4 max-w-sm mx-auto">
                      {doctorFilter !== "all" ||
                      departmentFilter !== "all" ||
                      statusFilter !== "all"
                        ? "Try adjusting your filters"
                        : "Schedule your first appointment to get started"}
                    </p>
                    {doctorFilter === "all" &&
                      departmentFilter === "all" &&
                      statusFilter === "all" && (
                        <Button onClick={handleAddNew}>
                          <Plus className="w-4 h-4 mr-2" />
                          Schedule Appointment
                        </Button>
                      )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date & Time</TableHead>
                          <TableHead>Patient</TableHead>
                          <TableHead className="hidden md:table-cell">
                            Doctor
                          </TableHead>
                          <TableHead className="hidden lg:table-cell">
                            Department
                          </TableHead>
                          <TableHead className="hidden sm:table-cell">
                            Reason
                          </TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="w-[60px]">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {appointmentsData.data.map((appointment) => (
                          <TableRow
                            key={appointment.id}
                            className="cursor-pointer hover:bg-sage-50"
                            onClick={() => handleEdit(appointment)}
                          >
                            <TableCell>
                              <div>
                                <p className="font-medium text-sage-900">
                                  {format(
                                    new Date(appointment.appointmentDate),
                                    "MMM d, yyyy"
                                  )}
                                </p>
                                <p className="text-sm text-sage-500">
                                  {format(
                                    new Date(
                                      `2000-01-01T${appointment.appointmentTime}`
                                    ),
                                    "h:mm a"
                                  )}
                                  {" • "}
                                  {appointment.duration} min
                                </p>
                              </div>
                            </TableCell>
                            <TableCell className="font-medium">
                              {(appointment as AppointmentWithDetails)
                                .patientName || appointment.patientId}
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              {(appointment as AppointmentWithDetails)
                                .doctorName
                                ? `Dr. ${(appointment as AppointmentWithDetails).doctorName}`
                                : appointment.doctorId}
                            </TableCell>
                            <TableCell className="hidden lg:table-cell">
                              {(appointment as AppointmentWithDetails)
                                .departmentName ? (
                                <div className="flex items-center gap-2">
                                  <div
                                    className="w-2 h-2 rounded-full"
                                    style={{
                                      backgroundColor:
                                        (appointment as AppointmentWithDetails)
                                          .departmentColor || "#6b7280",
                                    }}
                                  />
                                  {
                                    (appointment as AppointmentWithDetails)
                                      .departmentName
                                  }
                                </div>
                              ) : (
                                "-"
                              )}
                            </TableCell>
                            <TableCell className="hidden sm:table-cell max-w-[200px] truncate">
                              {appointment.reason || "-"}
                            </TableCell>
                            <TableCell>
                              <span
                                className={cn(
                                  "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
                                  statusColors[appointment.status] ||
                                    statusColors.scheduled
                                )}
                              >
                                {formatStatusLabel(appointment.status)}
                              </span>
                            </TableCell>
                            <TableCell onClick={(e) => e.stopPropagation()}>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                  >
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    onClick={() => handleEdit(appointment)}
                                  >
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Mark Complete
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>
                                    <XCircle className="h-4 w-4 mr-2" />
                                    Cancel
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    onClick={() => handleDelete(appointment)}
                                    className="text-red-600 focus:text-red-600"
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Appointment Form Dialog */}
      <AppointmentFormDialog
        open={isFormOpen}
        onOpenChange={handleFormClose}
        appointment={selectedAppointment}
        initialDate={initialDate}
        initialTime={initialTime}
      />
    </DashboardLayout>
  );
};
