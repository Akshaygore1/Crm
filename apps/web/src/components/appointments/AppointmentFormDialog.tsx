import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCreateAppointment,
  useUpdateAppointment,
} from "@/lib/hooks/useAppointments";
import { usePatients } from "@/lib/hooks/usePatients";
import { useDoctors } from "@/lib/hooks/useUsers";
import { useDepartments } from "@/lib/hooks/useDepartments";
import type { Appointment, AppointmentStatus } from "@repo/types";
import { Loader2, Search } from "lucide-react";
import { toast } from "sonner";

const appointmentFormSchema = z.object({
  patientId: z.string().min(1, "Patient is required"),
  doctorId: z.string().min(1, "Doctor is required"),
  departmentId: z.string().optional(),
  appointmentDate: z.string().min(1, "Date is required"),
  appointmentTime: z.string().min(1, "Time is required"),
  duration: z.coerce.number().min(15, "Duration must be at least 15 minutes"),
  reason: z.string().min(2, "Reason is required"),
  notes: z.string().optional(),
  status: z
    .enum([
      "scheduled",
      "confirmed",
      "in-progress",
      "completed",
      "cancelled",
      "no-show",
    ] as const)
    .optional(),
});

type AppointmentFormData = z.infer<typeof appointmentFormSchema>;

interface AppointmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment?: Appointment | null;
  initialDate?: Date;
  initialTime?: string;
}

const timeSlots = Array.from({ length: 26 }, (_, i) => {
  const hour = Math.floor(i / 2) + 7;
  const minute = (i % 2) * 30;
  return `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
}).filter((time) => {
  const hour = parseInt(time.split(":")[0]);
  return hour >= 7 && hour < 20;
});

const durationOptions = [
  { value: 15, label: "15 min" },
  { value: 30, label: "30 min" },
  { value: 45, label: "45 min" },
  { value: 60, label: "1 hour" },
  { value: 90, label: "1.5 hours" },
  { value: 120, label: "2 hours" },
];

const statusOptions: { value: AppointmentStatus; label: string }[] = [
  { value: "scheduled", label: "Scheduled" },
  { value: "confirmed", label: "Confirmed" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "no-show", label: "No Show" },
];

export function AppointmentFormDialog({
  open,
  onOpenChange,
  appointment,
  initialDate,
  initialTime,
}: AppointmentFormDialogProps) {
  const isEditing = !!appointment;
  const [patientSearch, setPatientSearch] = useState("");

  const createAppointment = useCreateAppointment();
  const updateAppointment = useUpdateAppointment();

  const { data: patientsData, isLoading: patientsLoading } = usePatients({
    search: patientSearch,
    limit: 10,
  });
  const { data: doctors, isLoading: doctorsLoading } = useDoctors();
  const { data: departmentsResponse, isLoading: departmentsLoading } =
    useDepartments({
      isActive: true,
    });

  const departments = departmentsResponse?.data || [];

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: {
      patientId: "",
      doctorId: "",
      departmentId: "",
      appointmentDate: initialDate
        ? format(initialDate, "yyyy-MM-dd")
        : format(new Date(), "yyyy-MM-dd"),
      appointmentTime: initialTime || "09:00",
      duration: 30,
      reason: "",
      notes: "",
      status: "scheduled",
    },
  });

  useEffect(() => {
    if (appointment) {
      reset({
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        departmentId: appointment.departmentId || "",
        appointmentDate: appointment.appointmentDate.split("T")[0],
        appointmentTime: appointment.appointmentTime,
        duration: appointment.duration || 30,
        reason: appointment.reason,
        notes: appointment.notes || "",
        status: appointment.status,
      });
    } else {
      reset({
        patientId: "",
        doctorId: "",
        departmentId: "",
        appointmentDate: initialDate
          ? format(initialDate, "yyyy-MM-dd")
          : format(new Date(), "yyyy-MM-dd"),
        appointmentTime: initialTime || "09:00",
        duration: 30,
        reason: "",
        notes: "",
        status: "scheduled",
      });
    }
  }, [appointment, reset, initialDate, initialTime]);

  const onSubmit = async (data: AppointmentFormData) => {
    try {
      const payload = {
        ...data,
        departmentId: data.departmentId || undefined,
        notes: data.notes || undefined,
      };

      if (isEditing && appointment) {
        await updateAppointment.mutateAsync({
          id: appointment.id,
          data: payload,
        });
        toast.success("Appointment updated successfully");
      } else {
        await createAppointment.mutateAsync(payload);
        toast.success("Appointment created successfully");
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(
        isEditing
          ? "Failed to update appointment"
          : "Failed to create appointment"
      );
    }
  };

  const watchPatientId = watch("patientId");
  const watchDoctorId = watch("doctorId");
  const watchDepartmentId = watch("departmentId");
  const watchTime = watch("appointmentTime");
  const watchDuration = watch("duration");
  const watchStatus = watch("status");

  // Find selected patient name (with defensive check)
  const selectedPatient = patientsData?.data?.find(
    (p) => p.id === watchPatientId
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Appointment" : "Book Appointment"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update appointment details"
              : "Schedule a new appointment for a patient"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Patient Selection */}
          <div className="space-y-2">
            <Label>Patient *</Label>
            {isEditing ? (
              <Input
                value={selectedPatient?.name || "Loading..."}
                disabled
                className="bg-sage-50"
              />
            ) : (
              <>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <Input
                    placeholder="Search patients..."
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                {patientSearch && !patientsLoading && patientsData?.data && (
                  <div className="border border-sage-200 rounded-md max-h-40 overflow-y-auto">
                    {patientsData.data.length === 0 ? (
                      <div className="px-3 py-2 text-sm text-sage-500">
                        No patients found
                      </div>
                    ) : (
                      patientsData.data.map((patient) => (
                        <button
                          key={patient.id}
                          type="button"
                          onClick={() => {
                            setValue("patientId", patient.id);
                            setPatientSearch("");
                          }}
                          className="w-full px-3 py-2 text-left text-sm hover:bg-sage-50 border-b border-sage-100 last:border-0"
                        >
                          <div className="font-medium">{patient.name}</div>
                          <div className="text-sage-500 text-xs">
                            {patient.phone}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                )}
                {watchPatientId && !patientSearch && (
                  <div className="flex items-center justify-between px-3 py-2 bg-sage-50 rounded-md">
                    <div>
                      <div className="font-medium text-sm">
                        {selectedPatient?.name}
                      </div>
                      <div className="text-xs text-sage-500">
                        {selectedPatient?.phone}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setValue("patientId", "")}
                    >
                      Change
                    </Button>
                  </div>
                )}
              </>
            )}
            {errors.patientId && (
              <p className="text-sm text-red-500">{errors.patientId.message}</p>
            )}
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="appointmentDate">Date *</Label>
              <Input
                id="appointmentDate"
                type="date"
                {...register("appointmentDate")}
              />
              {errors.appointmentDate && (
                <p className="text-sm text-red-500">
                  {errors.appointmentDate.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Time *</Label>
              <Select
                value={watchTime}
                onValueChange={(value) => setValue("appointmentTime", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select time" />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((time) => (
                    <SelectItem key={time} value={time}>
                      {format(new Date(`2000-01-01T${time}`), "h:mm a")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.appointmentTime && (
                <p className="text-sm text-red-500">
                  {errors.appointmentTime.message}
                </p>
              )}
            </div>
          </div>

          {/* Doctor and Department */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Doctor *</Label>
              <Select
                value={watchDoctorId}
                onValueChange={(value) => setValue("doctorId", value)}
                disabled={doctorsLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select doctor" />
                </SelectTrigger>
                <SelectContent>
                  {doctors?.map((doctor) => (
                    <SelectItem key={doctor.id} value={doctor.id}>
                      Dr. {doctor.name}
                      {doctor.specialization && ` - ${doctor.specialization}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.doctorId && (
                <p className="text-sm text-red-500">
                  {errors.doctorId.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Department</Label>
              <Select
                value={watchDepartmentId || ""}
                onValueChange={(value) => setValue("departmentId", value)}
                disabled={departmentsLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: dept.color }}
                        />
                        {dept.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Duration and Status */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Duration *</Label>
              <Select
                value={String(watchDuration)}
                onValueChange={(value) => setValue("duration", parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  {durationOptions.map((option) => (
                    <SelectItem key={option.value} value={String(option.value)}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {isEditing && (
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={watchStatus}
                  onValueChange={(value) =>
                    setValue("status", value as AppointmentStatus)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Reason */}
          <div className="space-y-2">
            <Label htmlFor="reason">Reason *</Label>
            <Input
              id="reason"
              {...register("reason")}
              placeholder="e.g., General checkup, Follow-up visit"
            />
            {errors.reason && (
              <p className="text-sm text-red-500">{errors.reason.message}</p>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Input
              id="notes"
              {...register("notes")}
              placeholder="Additional notes (optional)"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isEditing ? "Update Appointment" : "Book Appointment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
