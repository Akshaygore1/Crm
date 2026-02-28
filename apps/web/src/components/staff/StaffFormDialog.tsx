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
import { useCreateUser, useUpdateUser } from "@/lib/hooks/useUsers";
import { useDepartments } from "@/lib/hooks/useDepartments";
import type { User, UserRole } from "@repo/types";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const staffFormSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email is required"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .optional(),
  role: z.enum([
    "admin",
    "doctor",
    "receptionist",
    "billing",
    "nurse",
    "staff",
  ]),
  departmentId: z.string().optional(),
  phone: z.string().optional(),
  specialization: z.string().optional(),
  isActive: z.boolean(),
});

type StaffFormData = z.infer<typeof staffFormSchema>;

interface StaffFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staff?: User | null;
}

const roleLabels: Record<UserRole, string> = {
  admin: "Administrator",
  doctor: "Doctor",
  receptionist: "Receptionist",
  billing: "Billing Staff",
  nurse: "Nurse",
  staff: "General Staff",
};

export function StaffFormDialog({
  open,
  onOpenChange,
  staff,
}: StaffFormDialogProps) {
  const isEditing = !!staff;
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();

  const { data: departmentsResponse } = useDepartments();
  const departments = departmentsResponse?.data || [];

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<StaffFormData>({
    resolver: zodResolver(
      isEditing
        ? staffFormSchema.omit({ password: true })
        : staffFormSchema.extend({
            password: z
              .string()
              .min(6, "Password must be at least 6 characters"),
          })
    ),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      role: "staff",
      departmentId: "",
      phone: "",
      specialization: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (staff) {
      reset({
        name: staff.name,
        email: staff.email,
        role: staff.role,
        departmentId: staff.departmentId || "",
        phone: staff.phone || "",
        specialization: staff.specialization || "",
        isActive: staff.isActive,
      });
    } else {
      reset({
        name: "",
        email: "",
        password: "",
        role: "staff",
        departmentId: "",
        phone: "",
        specialization: "",
        isActive: true,
      });
    }
  }, [staff, reset]);

  const onSubmit = async (data: StaffFormData) => {
    try {
      if (isEditing && staff) {
        const { password, email, ...updateData } = data;
        await updateUser.mutateAsync({
          id: staff.id,
          data: {
            ...updateData,
            departmentId: updateData.departmentId || undefined,
            phone: updateData.phone || undefined,
            specialization: updateData.specialization || undefined,
          },
        });
        toast.success("Staff member updated successfully");
      } else {
        await createUser.mutateAsync({
          ...data,
          password: data.password!,
          departmentId: data.departmentId || undefined,
          phone: data.phone || undefined,
          specialization: data.specialization || undefined,
        });
        toast.success("Staff member created successfully");
      }
      onOpenChange(false);
    } catch {
      toast.error(
        isEditing
          ? "Failed to update staff member"
          : "Failed to create staff member"
      );
    }
  };

  const watchRole = watch("role");
  const watchDepartmentId = watch("departmentId");
  const watchIsActive = watch("isActive");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Staff Member" : "Add New Staff Member"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update staff member information"
              : "Invite a new staff member to the system"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Basic Information
            </h3>

            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="Enter full name"
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                placeholder="Enter email address"
                disabled={isEditing}
              />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>

            {!isEditing && (
              <div className="space-y-2">
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  {...register("password")}
                  placeholder="Enter password (min 6 characters)"
                />
                {errors.password && (
                  <p className="text-sm text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                {...register("phone")}
                placeholder="Enter phone number"
              />
            </div>
          </div>

          {/* Role & Department */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Role & Department
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Role *</Label>
                <Select
                  value={watchRole}
                  onValueChange={(value) => setValue("role", value as UserRole)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(roleLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.role && (
                  <p className="text-sm text-red-500">{errors.role.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Department</Label>
                <Select
                  value={watchDepartmentId || ""}
                  onValueChange={(value) =>
                    setValue("departmentId", value === "none" ? "" : value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Department</SelectItem>
                    {(departments || []).map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full"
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

            {(watchRole === "doctor" || watchRole === "nurse") && (
              <div className="space-y-2">
                <Label htmlFor="specialization">Specialization</Label>
                <Input
                  id="specialization"
                  {...register("specialization")}
                  placeholder={
                    watchRole === "doctor"
                      ? "e.g., Cardiology, Orthopedics"
                      : "e.g., ICU, Emergency"
                  }
                />
              </div>
            )}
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
                <Label htmlFor="isActive">Active Account</Label>
              </div>
              <p className="text-sm text-gray-500">
                Inactive accounts cannot log in to the system.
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
              {isEditing ? "Update Staff" : "Add Staff"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
