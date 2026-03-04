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
import { useCreateInvoice } from "@/lib/hooks/useInvoices";
import { usePatients } from "@/lib/hooks/usePatients";
import { useTreatments } from "@/lib/hooks/useTreatments";
import { Loader2, Search, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

const invoiceItemSchema = z.object({
  treatmentId: z.string().optional(),
  description: z.string().min(1, "Description is required"),
  quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
  unitPrice: z.coerce.number().min(0, "Price must be positive"),
});

const invoiceFormSchema = z.object({
  patientId: z.string().min(1, "Patient is required"),
  items: z.array(invoiceItemSchema).min(1, "At least one item is required"),
  taxRate: z.coerce.number().min(0).max(100).optional(),
  discountAmount: z.coerce.number().min(0).optional(),
  dueDate: z.string().min(1, "Due date is required"),
  notes: z.string().optional(),
});

type InvoiceFormData = z.infer<typeof invoiceFormSchema>;

interface InvoiceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvoiceFormDialog({
  open,
  onOpenChange,
}: InvoiceFormDialogProps) {
  const createInvoice = useCreateInvoice();

  const [patientSearch, setPatientSearch] = useState("");
  const { data: patientsData } = usePatients({ search: patientSearch });
  const patients = patientsData?.data || [];

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    control,
    formState: { errors, isSubmitting },
  } = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      patientId: "",
      items: [{ description: "", quantity: 1, unitPrice: 0 }],
      taxRate: 0,
      discountAmount: 0,
      dueDate: "",
      notes: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const watchPatientId = watch("patientId");
  const watchItems = watch("items");
  const watchTaxRate = watch("taxRate") || 0;
  const watchDiscountAmount = watch("discountAmount") || 0;

  // Load treatments for selected patient
  const { data: treatmentsData } = useTreatments(
    watchPatientId ? { patientId: watchPatientId } : undefined
  );
  const patientTreatments = treatmentsData?.data || [];

  // Calculate totals
  const subtotal = watchItems.reduce((sum, item) => {
    return sum + (item.quantity || 0) * (item.unitPrice || 0);
  }, 0);
  const taxAmount = (subtotal * watchTaxRate) / 100;
  const totalAmount = subtotal + taxAmount - watchDiscountAmount;

  useEffect(() => {
    if (!open) {
      reset({
        patientId: "",
        items: [{ description: "", quantity: 1, unitPrice: 0 }],
        taxRate: 0,
        discountAmount: 0,
        dueDate: "",
        notes: "",
      });
      setPatientSearch("");
    }
  }, [open, reset]);

  const onSubmit = async (data: InvoiceFormData) => {
    try {
      await createInvoice.mutateAsync({
        ...data,
        taxRate: data.taxRate || 0,
        discountAmount: data.discountAmount || 0,
        notes: data.notes || undefined,
      });
      toast.success("Invoice created successfully");
      onOpenChange(false);
    } catch {
      toast.error("Failed to create invoice");
    }
  };

  const handleAddTreatmentAsItem = (treatmentId: string) => {
    const treatment = patientTreatments.find((t) => t.id === treatmentId);
    if (treatment) {
      append({
        treatmentId: treatment.id,
        description: treatment.procedureName,
        quantity: 1,
        unitPrice: treatment.actualCost || treatment.estimatedCost,
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Invoice</DialogTitle>
          <DialogDescription>
            Create an invoice for a patient with itemized charges
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Patient Selection */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
              Patient Information
            </h3>

            <div className="space-y-2">
              <Label>Patient *</Label>
              <div className="relative mb-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Search patients..."
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select
                value={watchPatientId}
                onValueChange={(value) => setValue("patientId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select patient" />
                </SelectTrigger>
                <SelectContent>
                  {patients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.name}{" "}
                      {patient.medicalRecordNumber &&
                        `(MRN: ${patient.medicalRecordNumber})`}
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
          </div>

          {/* Quick Add from Treatments */}
          {watchPatientId && patientTreatments.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
                Add from Treatments
              </h3>
              <div className="flex flex-wrap gap-2">
                {patientTreatments.map((treatment) => (
                  <Button
                    key={treatment.id}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddTreatmentAsItem(treatment.id)}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    {treatment.procedureName} (
                    {formatCurrency(
                      treatment.actualCost || treatment.estimatedCost
                    )}
                    )
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Invoice Items */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-sage-200 pb-2">
              <h3 className="text-sm font-semibold text-sage-900">
                Invoice Items
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  append({ description: "", quantity: 1, unitPrice: 0 })
                }
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Item
              </Button>
            </div>

            <div className="space-y-3">
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="grid grid-cols-12 gap-2 items-start p-3 bg-sage-50 rounded-lg"
                >
                  <div className="col-span-12 sm:col-span-5 space-y-1">
                    <Label className="text-xs">Description</Label>
                    <Input
                      {...register(`items.${index}.description`)}
                      placeholder="Item description"
                    />
                    {errors.items?.[index]?.description && (
                      <p className="text-xs text-red-500">
                        {errors.items[index]?.description?.message}
                      </p>
                    )}
                  </div>
                  <div className="col-span-4 sm:col-span-2 space-y-1">
                    <Label className="text-xs">Qty</Label>
                    <Input
                      type="number"
                      min="1"
                      {...register(`items.${index}.quantity`)}
                    />
                  </div>
                  <div className="col-span-5 sm:col-span-3 space-y-1">
                    <Label className="text-xs">Unit Price</Label>
                    <Input
                      type="number"
                      step="0.01"
                      {...register(`items.${index}.unitPrice`)}
                    />
                  </div>
                  <div className="col-span-3 sm:col-span-2 flex items-end">
                    <div className="flex items-center gap-2 h-10">
                      <span className="text-sm font-medium text-sage-700">
                        {formatCurrency(
                          (watchItems[index]?.quantity || 0) *
                            (watchItems[index]?.unitPrice || 0)
                        )}
                      </span>
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                          onClick={() => remove(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {errors.items && (
              <p className="text-sm text-red-500">{errors.items.message}</p>
            )}
          </div>

          {/* Totals & Additional Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
                Additional Information
              </h3>

              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date *</Label>
                <Input id="dueDate" type="date" {...register("dueDate")} />
                {errors.dueDate && (
                  <p className="text-sm text-red-500">
                    {errors.dueDate.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="taxRate">Tax Rate (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    step="0.01"
                    {...register("taxRate")}
                    placeholder="0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="discountAmount">Discount ($)</Label>
                  <Input
                    id="discountAmount"
                    type="number"
                    step="0.01"
                    {...register("discountAmount")}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  {...register("notes")}
                  placeholder="Additional notes"
                />
              </div>
            </div>

            {/* Totals Summary */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-sage-900 border-b border-sage-200 pb-2">
                Invoice Summary
              </h3>

              <div className="bg-sage-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-sage-600">Subtotal:</span>
                  <span className="font-medium">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-sage-600">Tax ({watchTaxRate}%):</span>
                  <span className="font-medium">
                    {formatCurrency(taxAmount)}
                  </span>
                </div>
                {watchDiscountAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-sage-600">Discount:</span>
                    <span className="font-medium text-red-600">
                      -{formatCurrency(watchDiscountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-lg pt-2 border-t border-sage-200">
                  <span className="font-semibold text-sage-900">Total:</span>
                  <span className="font-bold text-sage-900">
                    {formatCurrency(totalAmount)}
                  </span>
                </div>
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
              Create Invoice
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
