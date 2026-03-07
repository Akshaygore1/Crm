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
import { Checkbox } from "@/components/ui/checkbox";
import {
  useCreateMedicine,
  useUpdateMedicine,
} from "@/lib/hooks/useMedicines";
import type { Medicine, MedicineForm } from "@/types";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const medicineFormSchema = z.object({
  name: z.string().min(1, "Medicine name is required"),
  genericName: z.string().optional(),
  category: z.string().optional(),
  form: z.enum([
    "tablet",
    "capsule",
    "syrup",
    "injection",
    "cream",
    "gel",
    "drops",
    "inhaler",
    "powder",
    "solution",
    "suspension",
    "ointment",
  ]),
  isActive: z.boolean(),
});

type MedicineFormData = z.infer<typeof medicineFormSchema>;

interface MedicineFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  medicine?: Medicine | null;
}

const formOptions: { value: MedicineForm; label: string }[] = [
  { value: "tablet", label: "Tablet" },
  { value: "capsule", label: "Capsule" },
  { value: "syrup", label: "Syrup" },
  { value: "injection", label: "Injection" },
  { value: "cream", label: "Cream" },
  { value: "gel", label: "Gel" },
  { value: "drops", label: "Drops" },
  { value: "inhaler", label: "Inhaler" },
  { value: "powder", label: "Powder" },
  { value: "solution", label: "Solution" },
  { value: "suspension", label: "Suspension" },
  { value: "ointment", label: "Ointment" },
];

const categoryOptions = [
  "Analgesic",
  "Antibiotic",
  "Antacid",
  "Antifungal",
  "Antihistamine",
  "Anti-inflammatory",
  "Antiviral",
  "Cardiovascular",
  "Diabetes",
  "Gastrointestinal",
  "Multivitamin",
  "Respiratory",
  "Skin Care",
  "Other",
];

export function MedicineFormDialog({
  open,
  onOpenChange,
  medicine,
}: MedicineFormDialogProps) {
  const isEditing = !!medicine;
  const createMedicine = useCreateMedicine();
  const updateMedicine = useUpdateMedicine();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<MedicineFormData>({
    resolver: zodResolver(medicineFormSchema),
    defaultValues: {
      name: "",
      genericName: "",
      category: "",
      form: "tablet",
      isActive: true,
    },
  });

  useEffect(() => {
    if (medicine) {
      reset({
        name: medicine.name,
        genericName: medicine.genericName || "",
        category: medicine.category || "",
        form: medicine.form,
        isActive: medicine.isActive,
      });
    } else {
      reset({
        name: "",
        genericName: "",
        category: "",
        form: "tablet",
        isActive: true,
      });
    }
  }, [medicine, reset]);

  const onSubmit = async (data: MedicineFormData) => {
    try {
      const payload = {
        ...data,
        genericName: data.genericName || undefined,
        category: data.category && data.category !== "none" ? data.category : undefined,
      };

      if (isEditing && medicine) {
        await updateMedicine.mutateAsync({ id: medicine.id, data: payload });
        toast.success("Medicine updated successfully");
      } else {
        await createMedicine.mutateAsync(payload);
        toast.success("Medicine created successfully");
      }
      onOpenChange(false);
    } catch {
      toast.error(
        isEditing ? "Failed to update medicine" : "Failed to create medicine"
      );
    }
  };

  const watchForm = watch("form");
  const watchCategory = watch("category");
  const watchIsActive = watch("isActive");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Medicine" : "Add New Medicine"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update medicine details"
              : "Add a new medicine to the master list"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Medicine Name *</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="e.g., Dolo 650"
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="genericName">Generic Name</Label>
              <Input
                id="genericName"
                {...register("genericName")}
                placeholder="e.g., Paracetamol"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Form *</Label>
                <Select
                  value={watchForm}
                  onValueChange={(value) => setValue("form", value as MedicineForm)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select form" />
                  </SelectTrigger>
                  <SelectContent>
                    {formOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={watchCategory || ""}
                  onValueChange={(value) => setValue("category", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {categoryOptions.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="isActive"
                checked={watchIsActive}
                onCheckedChange={(checked) => setValue("isActive", !!checked)}
              />
              <Label htmlFor="isActive" className="text-sm font-normal">
                Active (available for prescriptions)
              </Label>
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
              {isEditing ? "Update Medicine" : "Add Medicine"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
