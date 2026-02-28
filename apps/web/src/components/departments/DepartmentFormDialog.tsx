import { useEffect } from "react";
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
  useCreateDepartment,
  useUpdateDepartment,
} from "@/lib/hooks/useDepartments";
import { useDoctors } from "@/lib/hooks/useUsers";
import type { Department } from "@repo/types";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const departmentFormSchema = z.object({
  name: z.string().min(2, "Department name is required"),
  description: z.string().optional(),
  headDoctorId: z.string().optional(),
  color: z.string().min(4, "Color is required"),
  isActive: z.boolean(),
});

type DepartmentFormData = z.infer<typeof departmentFormSchema>;

interface DepartmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  department?: Department | null;
}

const colorPresets = [
  { name: "Blue", value: "#3B82F6" },
  { name: "Green", value: "#10B981" },
  { name: "Purple", value: "#8B5CF6" },
  { name: "Red", value: "#EF4444" },
  { name: "Orange", value: "#F97316" },
  { name: "Teal", value: "#14B8A6" },
  { name: "Pink", value: "#EC4899" },
  { name: "Indigo", value: "#6366F1" },
  { name: "Yellow", value: "#EAB308" },
  { name: "Cyan", value: "#06B6D4" },
];

export function DepartmentFormDialog({
  open,
  onOpenChange,
  department,
}: DepartmentFormDialogProps) {
  const isEditing = !!department;
  const createDepartment = useCreateDepartment();
  const updateDepartment = useUpdateDepartment();

  const { data: doctors } = useDoctors();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<DepartmentFormData>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: {
      name: "",
      description: "",
      headDoctorId: "",
      color: "#3B82F6",
      isActive: true,
    },
  });

  useEffect(() => {
    if (department) {
      reset({
        name: department.name,
        description: department.description || "",
        headDoctorId: department.headDoctorId || "",
        color: department.color,
        isActive: department.isActive,
      });
    } else {
      reset({
        name: "",
        description: "",
        headDoctorId: "",
        color: "#3B82F6",
        isActive: true,
      });
    }
  }, [department, reset]);

  const onSubmit = async (data: DepartmentFormData) => {
    try {
      const payload = {
        name: data.name,
        description: data.description || undefined,
        headDoctorId: data.headDoctorId || undefined,
        color: data.color,
        isActive: data.isActive,
      };

      if (isEditing && department) {
        await updateDepartment.mutateAsync({
          id: department.id,
          data: payload,
        });
        toast.success("Department updated successfully");
      } else {
        await createDepartment.mutateAsync(payload);
        toast.success("Department created successfully");
      }
      onOpenChange(false);
    } catch {
      toast.error(
        isEditing
          ? "Failed to update department"
          : "Failed to create department"
      );
    }
  };

  const watchHeadDoctorId = watch("headDoctorId");
  const watchColor = watch("color");
  const watchIsActive = watch("isActive");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Department" : "Add New Department"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update department information"
              : "Create a new department for your hospital"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Department Details
            </h3>

            <div className="space-y-2">
              <Label htmlFor="name">Department Name *</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="e.g., Cardiology, Emergency"
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                {...register("description")}
                placeholder="Brief description of the department"
              />
            </div>

            <div className="space-y-2">
              <Label>Head Doctor</Label>
              <Select
                value={watchHeadDoctorId || ""}
                onValueChange={(value) =>
                  setValue("headDoctorId", value === "none" ? "" : value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select head doctor" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No Head Doctor</SelectItem>
                  {(doctors || []).map((doctor) => (
                    <SelectItem key={doctor.id} value={doctor.id}>
                      {doctor.name}
                      {doctor.specialization && ` - ${doctor.specialization}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Color Selection */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Appearance
            </h3>

            <div className="space-y-2">
              <Label>Department Color *</Label>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  {colorPresets.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setValue("color", preset.value)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        watchColor === preset.value
                          ? "border-sage-900 scale-110"
                          : "border-transparent hover:scale-105"
                      }`}
                      style={{ backgroundColor: preset.value }}
                      title={preset.name}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <Label htmlFor="customColor" className="text-xs text-gray-500">
                  Or custom:
                </Label>
                <Input
                  id="customColor"
                  type="color"
                  value={watchColor}
                  onChange={(e) => setValue("color", e.target.value)}
                  className="w-12 h-8 p-1 cursor-pointer"
                />
                <span className="text-sm text-gray-500">{watchColor}</span>
              </div>
              {errors.color && (
                <p className="text-sm text-red-500">{errors.color.message}</p>
              )}
            </div>

            {/* Preview */}
            <div className="space-y-2">
              <Label className="text-xs text-gray-500">Preview</Label>
              <div className="flex items-center gap-3 p-3 bg-sage-50 rounded-lg">
                <span
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: watchColor }}
                />
                <span className="font-medium text-sage-900">
                  {watch("name") || "Department Name"}
                </span>
              </div>
            </div>
          </div>

          {/* Status */}
          {isEditing && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
                Status
              </h3>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={watchIsActive}
                  onChange={(e) => setValue("isActive", e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-sage-600 focus:ring-sage-500"
                />
                <Label htmlFor="isActive">Active Department</Label>
              </div>
              <p className="text-sm text-gray-500">
                Inactive departments will not appear in selection dropdowns.
              </p>
            </div>
          )}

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
              {isEditing ? "Update Department" : "Create Department"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
