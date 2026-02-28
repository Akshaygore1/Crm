import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
  useCreateTreatment,
  useUpdateTreatment,
} from "@/lib/hooks/useTreatments";
import { usePatients } from "@/lib/hooks/usePatients";
import { useDoctors } from "@/lib/hooks/useUsers";
import { useDepartments } from "@/lib/hooks/useDepartments";
import type { TreatmentWithDetails, TreatmentStatus } from "@repo/types";
import { Loader2, Search } from "lucide-react";
import { toast } from "sonner";

const treatmentFormSchema = z.object({
  patientId: z.string().min(1, "Patient is required"),
  doctorId: z.string().min(1, "Doctor is required"),
  departmentId: z.string().optional(),
  procedureName: z.string().min(2, "Procedure name is required"),
  procedureCode: z.string().optional(),
  diagnosis: z.string().optional(),
  description: z.string().optional(),
  status: z.enum(["planned", "in-progress", "completed", "cancelled"]),
  scheduledDate: z.string().optional(),
  completedDate: z.string().optional(),
  estimatedCost: z.coerce.number().min(0, "Cost must be positive").optional(),
  actualCost: z.coerce.number().min(0, "Cost must be positive").optional(),
  notes: z.string().optional(),
  followUpRequired: z.boolean(),
  followUpDate: z.string().optional(),
});

type TreatmentFormData = z.infer<typeof treatmentFormSchema>;

interface TreatmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  treatment?: TreatmentWithDetails | null;
}

export function TreatmentFormDialog({
  open,
  onOpenChange,
  treatment,
}: TreatmentFormDialogProps) {
  const isEditing = !!treatment;
  const createTreatment = useCreateTreatment();
  const updateTreatment = useUpdateTreatment();

  const [patientSearch, setPatientSearch] = useState("");
  const { data: patientsData } = usePatients({ search: patientSearch });
  const { data: doctors } = useDoctors();
  const { data: departmentsResponse } = useDepartments();

  const patients = patientsData?.data || [];
  const departments = departmentsResponse?.data || [];

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<TreatmentFormData>({
    resolver: zodResolver(treatmentFormSchema),
    defaultValues: {
      patientId: "",
      doctorId: "",
      departmentId: "",
      procedureName: "",
      procedureCode: "",
      diagnosis: "",
      description: "",
      status: "planned",
      scheduledDate: "",
      completedDate: "",
      estimatedCost: 0,
      actualCost: 0,
      notes: "",
      followUpRequired: false,
      followUpDate: "",
    },
  });

  useEffect(() => {
    if (treatment) {
      reset({
        patientId: treatment.patientId,
        doctorId: treatment.doctorId,
        departmentId: treatment.departmentId || "",
        procedureName: treatment.procedureName,
        procedureCode: treatment.procedureCode || "",
        diagnosis: treatment.diagnosis || "",
        description: treatment.description || "",
        status: treatment.status,
        scheduledDate: treatment.scheduledDate?.split("T")[0] || "",
        completedDate: treatment.completedDate?.split("T")[0] || "",
        estimatedCost: treatment.estimatedCost,
        actualCost: treatment.actualCost,
        notes: treatment.notes || "",
        followUpRequired: treatment.followUpRequired,
        followUpDate: treatment.followUpDate?.split("T")[0] || "",
      });
    } else {
      reset({
        patientId: "",
        doctorId: "",
        departmentId: "",
        procedureName: "",
        procedureCode: "",
        diagnosis: "",
        description: "",
        status: "planned",
        scheduledDate: "",
        completedDate: "",
        estimatedCost: 0,
        actualCost: 0,
        notes: "",
        followUpRequired: false,
        followUpDate: "",
      });
    }
  }, [treatment, reset]);

  const onSubmit = async (data: TreatmentFormData) => {
    try {
      const payload = {
        ...data,
        departmentId: data.departmentId || undefined,
        procedureCode: data.procedureCode || undefined,
        diagnosis: data.diagnosis || undefined,
        description: data.description || undefined,
        scheduledDate: data.scheduledDate || undefined,
        completedDate: data.completedDate || undefined,
        estimatedCost: data.estimatedCost || undefined,
        actualCost: data.actualCost || undefined,
        notes: data.notes || undefined,
        followUpDate: data.followUpDate || undefined,
      };

      if (isEditing && treatment) {
        await updateTreatment.mutateAsync({ id: treatment.id, data: payload });
        toast.success("Treatment updated successfully");
      } else {
        await createTreatment.mutateAsync(payload);
        toast.success("Treatment created successfully");
      }
      onOpenChange(false);
    } catch {
      toast.error(
        isEditing ? "Failed to update treatment" : "Failed to create treatment"
      );
    }
  };

  const watchPatientId = watch("patientId");
  const watchDoctorId = watch("doctorId");
  const watchDepartmentId = watch("departmentId");
  const watchStatus = watch("status");
  const watchFollowUpRequired = watch("followUpRequired");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Treatment" : "Add New Treatment"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update treatment information"
              : "Record a new treatment or procedure for a patient"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Patient & Doctor Selection */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Assignment
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Patient *</Label>
                {!isEditing && (
                  <div className="relative mb-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <Input
                      placeholder="Search patients..."
                      value={patientSearch}
                      onChange={(e) => setPatientSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                )}
                <Select
                  value={watchPatientId}
                  onValueChange={(value) => setValue("patientId", value)}
                  disabled={isEditing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        {patient.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.patientId && (
                  <p className="text-sm text-red-500">
                    {errors.patientId.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Doctor *</Label>
                <Select
                  value={watchDoctorId}
                  onValueChange={(value) => setValue("doctorId", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {(doctors || []).map((doctor) => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        {doctor.name}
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

              <div className="space-y-2 sm:col-span-2">
                <Label>Department</Label>
                <Select
                  value={watchDepartmentId || ""}
                  onValueChange={(value) => setValue("departmentId", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {(departments || []).map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Treatment Details */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Treatment Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="procedureName">Procedure Name *</Label>
                <Input
                  id="procedureName"
                  {...register("procedureName")}
                  placeholder="e.g., Root Canal, Blood Test"
                />
                {errors.procedureName && (
                  <p className="text-sm text-red-500">
                    {errors.procedureName.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="procedureCode">Procedure Code</Label>
                <Input
                  id="procedureCode"
                  {...register("procedureCode")}
                  placeholder="e.g., D2140"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="diagnosis">Diagnosis</Label>
                <Input
                  id="diagnosis"
                  {...register("diagnosis")}
                  placeholder="Enter diagnosis"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  {...register("description")}
                  placeholder="Additional details about the treatment"
                />
              </div>
            </div>
          </div>

          {/* Status & Schedule */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Status & Schedule
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Status *</Label>
                <Select
                  value={watchStatus}
                  onValueChange={(value) =>
                    setValue("status", value as TreatmentStatus)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="planned">Planned</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="scheduledDate">Scheduled Date</Label>
                <Input
                  id="scheduledDate"
                  type="date"
                  {...register("scheduledDate")}
                />
              </div>

              {(watchStatus === "completed" || isEditing) && (
                <div className="space-y-2">
                  <Label htmlFor="completedDate">Completed Date</Label>
                  <Input
                    id="completedDate"
                    type="date"
                    {...register("completedDate")}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Cost Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Cost Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="estimatedCost">Estimated Cost ($)</Label>
                <Input
                  id="estimatedCost"
                  type="number"
                  step="0.01"
                  {...register("estimatedCost")}
                  placeholder="0.00"
                />
                {errors.estimatedCost && (
                  <p className="text-sm text-red-500">
                    {errors.estimatedCost.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="actualCost">Actual Cost ($)</Label>
                <Input
                  id="actualCost"
                  type="number"
                  step="0.01"
                  {...register("actualCost")}
                  placeholder="0.00"
                />
                {errors.actualCost && (
                  <p className="text-sm text-red-500">
                    {errors.actualCost.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Follow-up & Notes */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Follow-up & Notes
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="followUpRequired"
                    {...register("followUpRequired")}
                    className="h-4 w-4 rounded border-gray-300 text-sage-600 focus:ring-sage-500"
                  />
                  <Label htmlFor="followUpRequired">Follow-up Required</Label>
                </div>
              </div>

              {watchFollowUpRequired && (
                <div className="space-y-2">
                  <Label htmlFor="followUpDate">Follow-up Date</Label>
                  <Input
                    id="followUpDate"
                    type="date"
                    {...register("followUpDate")}
                  />
                </div>
              )}

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  {...register("notes")}
                  placeholder="Additional notes about the treatment"
                />
              </div>
            </div>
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
              {isEditing ? "Update Treatment" : "Add Treatment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
