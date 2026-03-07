import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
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
  useCreatePrescription,
  useUpdatePrescription,
} from "@/lib/hooks/usePrescriptions";
import { useMedicines } from "@/lib/hooks/useMedicines";
import { usePatients } from "@/lib/hooks/usePatients";
import { useTreatments } from "@/lib/hooks/useTreatments";
import type { PrescriptionWithDetails, Medicine } from "@/types";
import { 
  Loader2, 
  Search, 
  Trash2, 
  Pill, 
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { toast } from "sonner";

const medicineSchema = z.object({
  medicineId: z.string().optional(),
  medicineName: z.string().min(1, "Medicine name is required"),
  dosage: z.string().min(1, "Dosage is required"),
  morning: z.boolean(),
  afternoon: z.boolean(),
  evening: z.boolean(),
  night: z.boolean(),
  beforeFood: z.boolean(),
  durationDays: z.coerce.number().min(1, "Duration must be at least 1 day"),
  instructions: z.string().optional(),
});

const prescriptionFormSchema = z.object({
  patientId: z.string().min(1, "Patient is required"),
  treatmentId: z.string().optional(),
  treatmentName: z.string().min(1, "Diagnosis/Treatment is required"),
  diagnosis: z.string().optional(),
  prescriptionDate: z.string().optional(),
  notes: z.string().optional(),
  medicines: z.array(medicineSchema).min(1, "At least one medicine is required"),
});

type PrescriptionFormData = z.infer<typeof prescriptionFormSchema>;

interface PrescriptionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prescription?: PrescriptionWithDetails | null;
}

// Helper to format timing display (Indian format: 1-0-1-0)
const formatTimingDisplay = (
  morning: boolean,
  afternoon: boolean,
  evening: boolean,
  night: boolean
): string => {
  return `${morning ? "1" : "0"}-${afternoon ? "1" : "0"}-${evening ? "1" : "0"}-${night ? "1" : "0"}`;
};

// Quick timing presets
const TIMING_PRESETS = [
  { label: "1-0-1 (BID)", pattern: { morning: true, afternoon: false, evening: true, night: false } },
  { label: "1-1-1 (TID)", pattern: { morning: true, afternoon: true, evening: true, night: false } },
  { label: "0-0-1 (HS)", pattern: { morning: false, afternoon: false, evening: false, night: true } },
  { label: "1-0-0 (QD)", pattern: { morning: true, afternoon: false, evening: false, night: false } },
];

export function PrescriptionFormDialog({
  open,
  onOpenChange,
  prescription,
}: PrescriptionFormDialogProps) {
  const isEditing = !!prescription;
  const createPrescription = useCreatePrescription();
  const updatePrescription = useUpdatePrescription();

  const [patientSearch, setPatientSearch] = useState("");
  const [medicineSearch, setMedicineSearch] = useState("");
  const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set([0]));
  const [activeTimingCard, setActiveTimingCard] = useState<number | null>(null);
  
  const { data: patientsData, isLoading: isLoadingPatients } = usePatients({ search: patientSearch });
  const { data: medicinesData, isLoading: isLoadingMedicines } = useMedicines({ 
    search: medicineSearch, 
    isActive: true 
  });
  const { data: treatmentsData } = useTreatments();

  const patients = patientsData?.data || [];
  const medicines = medicinesData?.data || [];
  const treatments = treatmentsData?.data || [];

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PrescriptionFormData>({
    resolver: zodResolver(prescriptionFormSchema),
    defaultValues: {
      patientId: "",
      treatmentId: "",
      treatmentName: "",
      diagnosis: "",
      prescriptionDate: new Date().toISOString().split("T")[0],
      notes: "",
      medicines: [
        {
          medicineId: "",
          medicineName: "",
          dosage: "",
          morning: true,
          afternoon: false,
          evening: true,
          night: false,
          beforeFood: false,
          durationDays: 5,
          instructions: "",
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "medicines",
  });

  useEffect(() => {
    if (prescription) {
      reset({
        patientId: prescription.patientId,
        treatmentId: prescription.treatmentId || "",
        treatmentName: prescription.treatmentName,
        diagnosis: prescription.diagnosis || "",
        prescriptionDate: prescription.prescriptionDate?.split("T")[0] || "",
        notes: prescription.notes || "",
        medicines: prescription.medicines?.map((m) => ({
          medicineId: m.medicineId || "",
          medicineName: m.medicineName,
          dosage: m.dosage,
          morning: m.morning,
          afternoon: m.afternoon,
          evening: m.evening,
          night: m.night,
          beforeFood: m.beforeFood,
          durationDays: m.durationDays,
          instructions: m.instructions || "",
        })) || [
          {
            medicineId: "",
            medicineName: "",
            dosage: "",
            morning: true,
            afternoon: false,
            evening: true,
            night: false,
            beforeFood: false,
            durationDays: 5,
            instructions: "",
          },
        ],
      });
      // Expand all cards when editing
      setExpandedCards(new Set(prescription.medicines?.map((_, i) => i) || [0]));
    } else {
      reset({
        patientId: "",
        treatmentId: "",
        treatmentName: "",
        diagnosis: "",
        prescriptionDate: new Date().toISOString().split("T")[0],
        notes: "",
        medicines: [
          {
            medicineId: "",
            medicineName: "",
            dosage: "",
            morning: true,
            afternoon: false,
            evening: true,
            night: false,
            beforeFood: false,
            durationDays: 5,
            instructions: "",
          },
        ],
      });
      setExpandedCards(new Set([0]));
    }
  }, [prescription, reset]);

  const onSubmit = async (data: PrescriptionFormData) => {
    try {
      const payload = {
        ...data,
        treatmentId: data.treatmentId && data.treatmentId !== "none" ? data.treatmentId : undefined,
        diagnosis: data.diagnosis || undefined,
        prescriptionDate: data.prescriptionDate || undefined,
        notes: data.notes || undefined,
        medicines: data.medicines.map((m) => ({
          ...m,
          medicineId: m.medicineId || undefined,
          instructions: m.instructions || undefined,
        })),
      };

      if (isEditing && prescription) {
        await updatePrescription.mutateAsync({ id: prescription.id, data: payload });
        toast.success("Prescription updated successfully");
      } else {
        await createPrescription.mutateAsync(payload);
        toast.success("Prescription created successfully");
      }
      onOpenChange(false);
    } catch {
      toast.error(
        isEditing ? "Failed to update prescription" : "Failed to create prescription"
      );
    }
  };

  const handleMedicineSelect = (medicine: Medicine) => {
    // Add new medicine card with the selected medicine
    const newIndex = fields.length;
    append({
      medicineId: medicine.id,
      medicineName: medicine.name,
      dosage: medicine.form === "tablet" || medicine.form === "capsule" 
        ? "1 tablet" 
        : medicine.form === "syrup" 
          ? "5ml" 
          : "As directed",
      morning: true,
      afternoon: false,
      evening: true,
      night: false,
      beforeFood: false,
      durationDays: 5,
      instructions: "",
    });
    
    // Expand the new card
    setExpandedCards(prev => new Set([...prev, newIndex]));
    setMedicineSearch("");
  };

  const toggleCardExpanded = (index: number) => {
    setExpandedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const applyTimingPreset = (index: number, pattern: typeof TIMING_PRESETS[0]["pattern"]) => {
    setValue(`medicines.${index}.morning`, pattern.morning);
    setValue(`medicines.${index}.afternoon`, pattern.afternoon);
    setValue(`medicines.${index}.evening`, pattern.evening);
    setValue(`medicines.${index}.night`, pattern.night);
    setActiveTimingCard(null);
  };

  const watchPatientId = watch("patientId");
  const watchTreatmentId = watch("treatmentId");
  const watchMedicines = watch("medicines");

  // Check if a medicine card is completed
  const isMedicineComplete = (index: number) => {
    const medicine = watchMedicines?.[index];
    return medicine?.medicineName && medicine?.dosage && medicine?.durationDays > 0;
  };

  // When a treatment is selected, auto-fill diagnosis
  useEffect(() => {
    if (watchTreatmentId) {
      const selectedTreatment = treatments.find((t) => t.id === watchTreatmentId);
      if (selectedTreatment) {
        setValue("treatmentName", selectedTreatment.procedureName);
        if (selectedTreatment.diagnosis) {
          setValue("diagnosis", selectedTreatment.diagnosis);
        }
      }
    }
  }, [watchTreatmentId, treatments, setValue]);

  // Find selected patient for display
  const selectedPatient = patients.find((p) => p.id === watchPatientId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Prescription" : "New Prescription"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update prescription details and medicines"
              : "Create a new prescription for a patient"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Patient Selection */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Patient Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    {patientSearch && !isLoadingPatients && patients && (
                      <div className="border border-sage-200 rounded-md max-h-40 overflow-y-auto">
                        {patients.length === 0 ? (
                          <div className="px-3 py-2 text-sm text-sage-500">
                            No patients found
                          </div>
                        ) : (
                          patients.map((patient) => (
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
                  <p className="text-sm text-red-500">
                    {errors.patientId.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="prescriptionDate">Date</Label>
                <Input
                  id="prescriptionDate"
                  type="date"
                  {...register("prescriptionDate")}
                />
              </div>
            </div>
          </div>

          {/* Diagnosis / Treatment */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Diagnosis
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Link to Treatment (Optional)</Label>
                <Select
                  value={watchTreatmentId || ""}
                  onValueChange={(value) => setValue("treatmentId", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select treatment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {treatments.map((treatment) => (
                      <SelectItem key={treatment.id} value={treatment.id}>
                        {treatment.procedureName} - {treatment.patientName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="treatmentName">Treatment/Condition *</Label>
                <Input
                  id="treatmentName"
                  {...register("treatmentName")}
                  placeholder="e.g., Fever, Viral Infection"
                />
                {errors.treatmentName && (
                  <p className="text-sm text-red-500">
                    {errors.treatmentName.message}
                  </p>
                )}
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="diagnosis">Detailed Diagnosis</Label>
                <Input
                  id="diagnosis"
                  {...register("diagnosis")}
                  placeholder="Additional diagnosis details"
                />
              </div>
            </div>
          </div>

          {/* Medicines */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-sage-200 pb-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-sage-900">
                  Medicines
                </h3>
                <span className="px-2 py-0.5 bg-sage-100 text-sage-700 text-xs font-medium rounded">
                  {fields.length}
                </span>
              </div>
            </div>

            {errors.medicines && !Array.isArray(errors.medicines) && (
              <p className="text-sm text-red-500">{errors.medicines.message}</p>
            )}

            {/* Medicine Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <Input
                placeholder="Search and add medicine..."
                value={medicineSearch}
                onChange={(e) => setMedicineSearch(e.target.value)}
                className="pl-10"
              />
              {isLoadingMedicines && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-gray-500" />
              )}
              {medicineSearch && medicines.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-48 overflow-y-auto">
                  {medicines.slice(0, 10).map((medicine) => (
                    <button
                      key={medicine.id}
                      type="button"
                      className="w-full px-4 py-2 text-left hover:bg-sage-50 flex items-center gap-2"
                      onClick={() => handleMedicineSelect(medicine)}
                    >
                      <Pill className="h-4 w-4 text-sage-500" />
                      <div>
                        <span className="font-medium">{medicine.name}</span>
                        {medicine.genericName && (
                          <span className="text-xs text-gray-500 ml-2">
                            ({medicine.genericName})
                          </span>
                        )}
                        <span className="text-xs text-sage-500 ml-2 capitalize">
                          {medicine.form}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Timing Presets */}
            {activeTimingCard !== null && (
              <div className="flex items-center gap-2 p-3 bg-sage-50 rounded-md border border-sage-200">
                <Clock className="h-4 w-4 text-sage-600" />
                <span className="text-sm font-medium text-sage-700">Quick Timing:</span>
                {TIMING_PRESETS.map((preset, i) => (
                  <Button
                    key={i}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => applyTimingPreset(activeTimingCard, preset.pattern)}
                    className="text-xs"
                  >
                    {preset.label}
                  </Button>
                ))}
              </div>
            )}

            {/* Medicine List */}
            <div className="space-y-3">
              {fields.map((field, index) => {
                const isExpanded = expandedCards.has(index);
                const isComplete = isMedicineComplete(index);

                return (
                  <div
                    key={field.id}
                    className="border border-sage-200 rounded-lg overflow-hidden bg-white transition-shadow hover:shadow-md"
                  >
                    {/* Card Header */}
                    <div 
                      className="flex items-center justify-between p-4 cursor-pointer hover:bg-sage-50"
                      onClick={() => toggleCardExpanded(index)}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <Pill className="h-5 w-5 text-sage-600 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sage-900">#{index + 1}</span>
                            {watchMedicines?.[index]?.medicineName ? (
                              <span className="font-medium text-sage-900 truncate">
                                {watchMedicines[index].medicineName}
                              </span>
                            ) : (
                              <span className="text-gray-400 italic">New medicine</span>
                            )}
                            {isComplete && (
                              <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                            )}
                          </div>
                          {watchMedicines?.[index]?.medicineName && (
                            <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                              <span>{watchMedicines[index].dosage}</span>
                              <span className="px-2 py-0.5 bg-sage-100 text-sage-700 rounded font-mono">
                                {formatTimingDisplay(
                                  watchMedicines[index].morning,
                                  watchMedicines[index].afternoon,
                                  watchMedicines[index].evening,
                                  watchMedicines[index].night
                                )}
                              </span>
                              <span>{watchMedicines[index].durationDays} days</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {fields.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              remove(index);
                              setExpandedCards(prev => {
                                const newSet = new Set(prev);
                                newSet.delete(index);
                                return newSet;
                              });
                            }}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                        {isExpanded ? (
                          <ChevronUp className="h-5 w-5 text-gray-400" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-gray-400" />
                        )}
                      </div>
                    </div>

                    {/* Card Body - Collapsible */}
                    {isExpanded && (
                      <div className="p-4 pt-0 space-y-4 border-t border-sage-100">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label>Medicine Name *</Label>
                            <Input
                              {...register(`medicines.${index}.medicineName`)}
                              placeholder="e.g., Dolo 650"
                            />
                            {errors.medicines?.[index]?.medicineName && (
                              <p className="text-sm text-red-500">
                                {errors.medicines[index]?.medicineName?.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label>Dosage *</Label>
                            <Input
                              {...register(`medicines.${index}.dosage`)}
                              placeholder="e.g., 1 tablet, 5ml"
                            />
                            {errors.medicines?.[index]?.dosage && (
                              <p className="text-sm text-red-500">
                                {errors.medicines[index]?.dosage?.message}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label>Duration (days) *</Label>
                            <Input
                              type="number"
                              min="1"
                              {...register(`medicines.${index}.durationDays`)}
                            />
                            {errors.medicines?.[index]?.durationDays && (
                              <p className="text-sm text-red-500">
                                {errors.medicines[index]?.durationDays?.message}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Timing Selection */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label>Timing (Indian Format: M-A-E-N)</Label>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setActiveTimingCard(activeTimingCard === index ? null : index)}
                              className="text-xs text-sage-600"
                            >
                              {activeTimingCard === index ? "Hide" : "Show"} quick select
                            </Button>
                          </div>
                          <div className="flex flex-wrap items-center gap-4">
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id={`morning-${index}`}
                                checked={watchMedicines?.[index]?.morning}
                                onCheckedChange={(checked) =>
                                  setValue(`medicines.${index}.morning`, !!checked)
                                }
                              />
                              <Label htmlFor={`morning-${index}`} className="text-sm font-normal">
                                Morning
                              </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id={`afternoon-${index}`}
                                checked={watchMedicines?.[index]?.afternoon}
                                onCheckedChange={(checked) =>
                                  setValue(`medicines.${index}.afternoon`, !!checked)
                                }
                              />
                              <Label htmlFor={`afternoon-${index}`} className="text-sm font-normal">
                                Afternoon
                              </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id={`evening-${index}`}
                                checked={watchMedicines?.[index]?.evening}
                                onCheckedChange={(checked) =>
                                  setValue(`medicines.${index}.evening`, !!checked)
                                }
                              />
                              <Label htmlFor={`evening-${index}`} className="text-sm font-normal">
                                Evening
                              </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id={`night-${index}`}
                                checked={watchMedicines?.[index]?.night}
                                onCheckedChange={(checked) =>
                                  setValue(`medicines.${index}.night`, !!checked)
                                }
                              />
                              <Label htmlFor={`night-${index}`} className="text-sm font-normal">
                                Night
                              </Label>
                            </div>
                            <div className="ml-4 px-3 py-1 bg-sage-200 rounded text-sm font-mono text-sage-800">
                              {formatTimingDisplay(
                                watchMedicines?.[index]?.morning || false,
                                watchMedicines?.[index]?.afternoon || false,
                                watchMedicines?.[index]?.evening || false,
                                watchMedicines?.[index]?.night || false
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Before/After Food */}
                        <div className="flex items-center gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id={`beforeFood-${index}`}
                              checked={watchMedicines?.[index]?.beforeFood}
                              onCheckedChange={(checked) =>
                                setValue(`medicines.${index}.beforeFood`, !!checked)
                              }
                            />
                            <Label htmlFor={`beforeFood-${index}`} className="text-sm font-normal">
                              Before Food
                            </Label>
                          </div>
                          <span className="text-sm text-sage-500">
                            {watchMedicines?.[index]?.beforeFood ? "Before meals" : "After meals"}
                          </span>
                        </div>

                        {/* Instructions */}
                        <div className="space-y-2">
                          <Label>Special Instructions</Label>
                          <Input
                            {...register(`medicines.${index}.instructions`)}
                            placeholder="e.g., Take with warm water"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Additional Notes
            </h3>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Input
                id="notes"
                {...register("notes")}
                placeholder="Any additional instructions for the patient"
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
              {isEditing ? "Update Prescription" : "Create Prescription"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
