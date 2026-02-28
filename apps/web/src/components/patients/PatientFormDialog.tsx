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
import { useCreatePatient, useUpdatePatient } from "@/lib/hooks/usePatients";
import type {
  Patient,
  Gender,
  MaritalStatus,
  ContactMethod,
} from "@repo/types";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

const patientFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().min(10, "Phone number must be at least 10 characters"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  gender: z.enum(["male", "female", "other"]),
  address: z.string().optional(),
  bloodGroup: z.string().optional(),
  allergies: z.string().optional(),
  emergencyContactName: z.string().min(2, "Emergency contact name is required"),
  emergencyContactPhone: z
    .string()
    .min(10, "Emergency contact phone must be at least 10 characters"),
  // Extended fields
  medicalRecordNumber: z.string().optional(),
  insuranceProvider: z.string().optional(),
  insuranceId: z.string().optional(),
  insuranceGroupNumber: z.string().optional(),
  occupation: z.string().optional(),
  maritalStatus: z
    .enum(["single", "married", "divorced", "widowed", "other"])
    .optional(),
  preferredLanguage: z.string().optional(),
  preferredContactMethod: z
    .enum(["phone", "email", "sms", "whatsapp"])
    .optional(),
  notes: z.string().optional(),
});

type PatientFormData = z.infer<typeof patientFormSchema>;

interface PatientFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient?: Patient | null;
}

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export function PatientFormDialog({
  open,
  onOpenChange,
  patient,
}: PatientFormDialogProps) {
  const isEditing = !!patient;
  const createPatient = useCreatePatient();
  const updatePatient = useUpdatePatient();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PatientFormData>({
    resolver: zodResolver(patientFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      dateOfBirth: "",
      gender: "male",
      address: "",
      bloodGroup: "",
      allergies: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
      medicalRecordNumber: "",
      insuranceProvider: "",
      insuranceId: "",
      insuranceGroupNumber: "",
      occupation: "",
      maritalStatus: undefined,
      preferredLanguage: "",
      preferredContactMethod: undefined,
      notes: "",
    },
  });

  useEffect(() => {
    if (patient) {
      reset({
        name: patient.name,
        email: patient.email || "",
        phone: patient.phone,
        dateOfBirth: patient.dateOfBirth.split("T")[0],
        gender: patient.gender,
        address: patient.address || "",
        bloodGroup: patient.bloodGroup || "",
        allergies: patient.allergies || "",
        emergencyContactName: patient.emergencyContactName,
        emergencyContactPhone: patient.emergencyContactPhone,
        medicalRecordNumber: patient.medicalRecordNumber || "",
        insuranceProvider: patient.insuranceProvider || "",
        insuranceId: patient.insuranceId || "",
        insuranceGroupNumber: patient.insuranceGroupNumber || "",
        occupation: patient.occupation || "",
        maritalStatus: patient.maritalStatus,
        preferredLanguage: patient.preferredLanguage || "",
        preferredContactMethod: patient.preferredContactMethod,
        notes: patient.notes || "",
      });
    } else {
      reset({
        name: "",
        email: "",
        phone: "",
        dateOfBirth: "",
        gender: "male",
        address: "",
        bloodGroup: "",
        allergies: "",
        emergencyContactName: "",
        emergencyContactPhone: "",
        medicalRecordNumber: "",
        insuranceProvider: "",
        insuranceId: "",
        insuranceGroupNumber: "",
        occupation: "",
        maritalStatus: undefined,
        preferredLanguage: "",
        preferredContactMethod: undefined,
        notes: "",
      });
    }
  }, [patient, reset]);

  const onSubmit = async (data: PatientFormData) => {
    try {
      const payload = {
        ...data,
        email: data.email || undefined,
        address: data.address || undefined,
        bloodGroup: data.bloodGroup || undefined,
        allergies: data.allergies || undefined,
        medicalRecordNumber: data.medicalRecordNumber || undefined,
        insuranceProvider: data.insuranceProvider || undefined,
        insuranceId: data.insuranceId || undefined,
        insuranceGroupNumber: data.insuranceGroupNumber || undefined,
        occupation: data.occupation || undefined,
        maritalStatus: data.maritalStatus || undefined,
        preferredLanguage: data.preferredLanguage || undefined,
        preferredContactMethod: data.preferredContactMethod || undefined,
        notes: data.notes || undefined,
      };

      if (isEditing && patient) {
        await updatePatient.mutateAsync({ id: patient.id, data: payload });
        toast.success("Patient updated successfully");
      } else {
        await createPatient.mutateAsync(payload);
        toast.success("Patient created successfully");
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(
        isEditing ? "Failed to update patient" : "Failed to create patient"
      );
    }
  };

  const watchGender = watch("gender");
  const watchBloodGroup = watch("bloodGroup");
  const watchMaritalStatus = watch("maritalStatus");
  const watchContactMethod = watch("preferredContactMethod");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Patient" : "Add New Patient"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update patient information"
              : "Fill in the patient's details to add them to the system"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Basic Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  {...register("name")}
                  placeholder="Enter patient name"
                />
                {errors.name && (
                  <p className="text-sm text-red-500">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="patient@email.com"
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  {...register("phone")}
                  placeholder="Enter phone number"
                />
                {errors.phone && (
                  <p className="text-sm text-red-500">{errors.phone.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  {...register("dateOfBirth")}
                />
                {errors.dateOfBirth && (
                  <p className="text-sm text-red-500">
                    {errors.dateOfBirth.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Gender *</Label>
                <Select
                  value={watchGender}
                  onValueChange={(value) => setValue("gender", value as Gender)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.gender && (
                  <p className="text-sm text-red-500">
                    {errors.gender.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Blood Group</Label>
                <Select
                  value={watchBloodGroup || ""}
                  onValueChange={(value) => setValue("bloodGroup", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select blood group" />
                  </SelectTrigger>
                  <SelectContent>
                    {bloodGroups.map((group) => (
                      <SelectItem key={group} value={group}>
                        {group}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                {...register("address")}
                placeholder="Enter full address"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="allergies">Allergies</Label>
              <Input
                id="allergies"
                {...register("allergies")}
                placeholder="List any known allergies"
              />
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Emergency Contact
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="emergencyContactName">Contact Name *</Label>
                <Input
                  id="emergencyContactName"
                  {...register("emergencyContactName")}
                  placeholder="Emergency contact name"
                />
                {errors.emergencyContactName && (
                  <p className="text-sm text-red-500">
                    {errors.emergencyContactName.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="emergencyContactPhone">Contact Phone *</Label>
                <Input
                  id="emergencyContactPhone"
                  {...register("emergencyContactPhone")}
                  placeholder="Emergency contact phone"
                />
                {errors.emergencyContactPhone && (
                  <p className="text-sm text-red-500">
                    {errors.emergencyContactPhone.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Insurance Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Insurance Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="insuranceProvider">Insurance Provider</Label>
                <Input
                  id="insuranceProvider"
                  {...register("insuranceProvider")}
                  placeholder="Insurance company name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="insuranceId">Insurance ID</Label>
                <Input
                  id="insuranceId"
                  {...register("insuranceId")}
                  placeholder="Policy/Member ID"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="insuranceGroupNumber">Group Number</Label>
                <Input
                  id="insuranceGroupNumber"
                  {...register("insuranceGroupNumber")}
                  placeholder="Group number"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="medicalRecordNumber">Medical Record #</Label>
                <Input
                  id="medicalRecordNumber"
                  {...register("medicalRecordNumber")}
                  placeholder="MRN (auto-generated if empty)"
                />
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Additional Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="occupation">Occupation</Label>
                <Input
                  id="occupation"
                  {...register("occupation")}
                  placeholder="Patient's occupation"
                />
              </div>

              <div className="space-y-2">
                <Label>Marital Status</Label>
                <Select
                  value={watchMaritalStatus || ""}
                  onValueChange={(value) =>
                    setValue("maritalStatus", value as MaritalStatus)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single</SelectItem>
                    <SelectItem value="married">Married</SelectItem>
                    <SelectItem value="divorced">Divorced</SelectItem>
                    <SelectItem value="widowed">Widowed</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="preferredLanguage">Preferred Language</Label>
                <Input
                  id="preferredLanguage"
                  {...register("preferredLanguage")}
                  placeholder="e.g., English, Spanish"
                />
              </div>

              <div className="space-y-2">
                <Label>Preferred Contact Method</Label>
                <Select
                  value={watchContactMethod || ""}
                  onValueChange={(value) =>
                    setValue("preferredContactMethod", value as ContactMethod)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="phone">Phone</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Input
                id="notes"
                {...register("notes")}
                placeholder="Additional notes about the patient"
              />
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
              {isEditing ? "Update Patient" : "Add Patient"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
