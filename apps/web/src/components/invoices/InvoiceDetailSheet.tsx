import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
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
import { useInvoice, useRecordPayment } from "@/lib/hooks/useInvoices";
import type { InvoiceStatus, PaymentMethod } from "@repo/types";
import {
  Loader2,
  RefreshCw,
  User,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  FileText,
  CreditCard,
  Printer,
} from "lucide-react";
import { toast } from "sonner";
import { format, isValid, parseISO } from "date-fns";
import { cn } from "@/lib/utils/cn";
import { pdf } from "@react-pdf/renderer";
import { InvoicePDF } from "./InvoicePDF";

// Helper to safely format dates
const formatDate = (
  dateString: string | undefined,
  formatStr: string = "MMM d, yyyy"
): string => {
  if (!dateString) return "N/A";
  const date = parseISO(dateString);
  return isValid(date) ? format(date, formatStr) : "Invalid Date";
};

const paymentFormSchema = z.object({
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  paymentMethod: z.enum([
    "cash",
    "card",
    "insurance",
    "bank_transfer",
    "check",
    "other",
  ]),
  paymentReference: z.string().optional(),
  notes: z.string().optional(),
});

type PaymentFormData = z.infer<typeof paymentFormSchema>;

interface InvoiceDetailSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceId: string | null;
}

const statusColors: Record<InvoiceStatus, string> = {
  draft: "bg-gray-100 text-gray-800",
  pending: "bg-blue-100 text-blue-800",
  paid: "bg-green-100 text-green-800",
  partial: "bg-yellow-100 text-yellow-800",
  overdue: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-800",
  refunded: "bg-purple-100 text-purple-800",
};

const statusLabels: Record<InvoiceStatus, string> = {
  draft: "Draft",
  pending: "Pending",
  paid: "Paid",
  partial: "Partial",
  overdue: "Overdue",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

const paymentMethodLabels: Record<PaymentMethod, string> = {
  cash: "Cash",
  card: "Card",
  insurance: "Insurance",
  bank_transfer: "Bank Transfer",
  check: "Check",
  other: "Other",
};

export function InvoiceDetailSheet({
  open,
  onOpenChange,
  invoiceId,
}: InvoiceDetailSheetProps) {
  const { data: invoice, isLoading } = useInvoice(invoiceId);
  const recordPayment = useRecordPayment();
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      amount: 0,
      paymentMethod: "cash",
      paymentReference: "",
      notes: "",
    },
  });

  const watchPaymentMethod = watch("paymentMethod");

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const handleRecordPayment = async (data: PaymentFormData) => {
    if (!invoiceId) return;

    try {
      await recordPayment.mutateAsync({
        id: invoiceId,
        data: {
          ...data,
          paymentReference: data.paymentReference || undefined,
          notes: data.notes || undefined,
        },
      });
      toast.success("Payment recorded successfully");
      setShowPaymentForm(false);
      reset();
    } catch {
      toast.error("Failed to record payment");
    }
  };

  const openPaymentForm = () => {
    if (invoice) {
      setValue("amount", invoice.balance);
    }
    setShowPaymentForm(true);
  };

  const handlePrintPDF = async () => {
    if (!invoice) return;

    try {
      toast.loading("Generating PDF...");

      // Generate PDF blob
      const blob = await pdf(<InvoicePDF invoice={invoice} />).toBlob();

      // Create a URL for the blob
      const url = URL.createObjectURL(blob);

      // Open in new tab for printing
      const newWindow = window.open(url, "_blank");

      if (newWindow) {
        // Clean up the URL after the window is opened
        newWindow.onload = () => {
          URL.revokeObjectURL(url);
        };
        toast.dismiss();
        toast.success("PDF opened in new tab");
      } else {
        toast.dismiss();
        toast.error("Please allow pop-ups to view the PDF");
      }
    } catch (error) {
      toast.dismiss();
      toast.error("Failed to generate PDF");
      console.error("PDF generation error:", error);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Invoice Details</SheetTitle>
          <SheetDescription>
            View invoice information and record payments
          </SheetDescription>
        </SheetHeader>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <RefreshCw className="h-8 w-8 animate-spin text-sage-600 mb-4" />
            <p className="text-gray-600">Loading invoice...</p>
          </div>
        ) : invoice ? (
          <div className="mt-6 space-y-6">
            {/* Invoice Header */}
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-sage-600" />
                  <span className="text-lg font-semibold text-sage-900">
                    #{invoice.invoiceNumber}
                  </span>
                </div>
                <p className="text-sm text-sage-500 mt-1">
                  Issued: {formatDate(invoice.issueDate)}
                </p>
              </div>
              <span
                className={cn(
                  "inline-flex items-center px-3 py-1 rounded-full text-sm font-medium",
                  statusColors[invoice.status]
                )}
              >
                {statusLabels[invoice.status]}
              </span>
            </div>

            {/* Patient Information */}
            <div className="bg-sage-50 rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-semibold text-sage-900">
                Patient Information
              </h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-sage-500" />
                  <span className="text-sage-700">
                    {invoice.patientName || "Unknown Patient"}
                  </span>
                </div>
                {invoice.patientEmail && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-sage-500" />
                    <span className="text-sage-700">
                      {invoice.patientEmail}
                    </span>
                  </div>
                )}
                {invoice.patientPhone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-sage-500" />
                    <span className="text-sage-700">
                      {invoice.patientPhone}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Invoice Items */}
            {invoice.items && invoice.items.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-sage-900">
                  Invoice Items
                </h4>
                <div className="border border-sage-200 rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-sage-50">
                      <tr>
                        <th className="text-left px-3 py-2 font-medium text-sage-700">
                          Description
                        </th>
                        <th className="text-center px-3 py-2 font-medium text-sage-700">
                          Qty
                        </th>
                        <th className="text-right px-3 py-2 font-medium text-sage-700">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sage-100">
                      {invoice.items.map((item) => (
                        <tr key={item.id}>
                          <td className="px-3 py-2 text-sage-900">
                            {item.description}
                          </td>
                          <td className="px-3 py-2 text-center text-sage-600">
                            {item.quantity}
                          </td>
                          <td className="px-3 py-2 text-right text-sage-900">
                            {formatCurrency(item.total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Financial Summary */}
            <div className="bg-sage-50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-sage-600">Subtotal:</span>
                <span className="text-sage-900">
                  {formatCurrency(invoice.subtotal)}
                </span>
              </div>
              {invoice.taxAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-sage-600">
                    Tax ({invoice.taxRate}%):
                  </span>
                  <span className="text-sage-900">
                    {formatCurrency(invoice.taxAmount)}
                  </span>
                </div>
              )}
              {invoice.discountAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-sage-600">Discount:</span>
                  <span className="text-red-600">
                    -{formatCurrency(invoice.discountAmount)}
                  </span>
                </div>
              )}
              {invoice.insuranceAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-sage-600">Insurance:</span>
                  <span className="text-green-600">
                    -{formatCurrency(invoice.insuranceAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-base pt-2 border-t border-sage-200">
                <span className="font-semibold text-sage-900">Total:</span>
                <span className="font-bold text-sage-900">
                  {formatCurrency(invoice.totalAmount)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-sage-600">Paid:</span>
                <span className="text-green-600">
                  {formatCurrency(invoice.paidAmount)}
                </span>
              </div>
              <div className="flex justify-between text-base pt-2 border-t border-sage-200">
                <span className="font-semibold text-sage-900">
                  Balance Due:
                </span>
                <span
                  className={cn(
                    "font-bold",
                    invoice.balance > 0 ? "text-red-600" : "text-green-600"
                  )}
                >
                  {formatCurrency(invoice.balance)}
                </span>
              </div>
            </div>

            {/* Due Date */}
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-sage-500" />
              <span className="text-sage-600">Due Date:</span>
              <span
                className={cn(
                  "font-medium",
                  invoice.dueDate &&
                    parseISO(invoice.dueDate) < new Date() &&
                    invoice.balance > 0
                    ? "text-red-600"
                    : "text-sage-900"
                )}
              >
                {formatDate(invoice.dueDate)}
              </span>
            </div>

            {/* Payment Method (if paid) */}
            {invoice.paymentMethod && (
              <div className="flex items-center gap-2 text-sm">
                <CreditCard className="h-4 w-4 text-sage-500" />
                <span className="text-sage-600">Payment Method:</span>
                <span className="font-medium text-sage-900">
                  {paymentMethodLabels[invoice.paymentMethod]}
                </span>
              </div>
            )}

            {/* Notes */}
            {invoice.notes && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-sage-900">Notes</h4>
                <p className="text-sm text-sage-600 bg-sage-50 rounded-lg p-3">
                  {invoice.notes}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              {/* Print PDF Button */}
              <Button
                onClick={handlePrintPDF}
                variant="outline"
                className="w-full"
              >
                <Printer className="h-4 w-4 mr-2" />
                Print PDF
              </Button>

              {/* Record Payment Button */}
              {invoice.balance > 0 && !showPaymentForm && (
                <Button onClick={openPaymentForm} className="w-full">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Record Payment
                </Button>
              )}
            </div>

            {/* Payment Form */}
            {showPaymentForm && (
              <div className="border border-sage-200 rounded-lg p-4 space-y-4">
                <h4 className="text-sm font-semibold text-sage-900">
                  Record Payment
                </h4>
                <form
                  onSubmit={handleSubmit(handleRecordPayment)}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="amount">Amount *</Label>
                      <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        {...register("amount")}
                      />
                      {errors.amount && (
                        <p className="text-xs text-red-500">
                          {errors.amount.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>Payment Method *</Label>
                      <Select
                        value={watchPaymentMethod}
                        onValueChange={(value) =>
                          setValue("paymentMethod", value as PaymentMethod)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="card">Card</SelectItem>
                          <SelectItem value="insurance">Insurance</SelectItem>
                          <SelectItem value="bank_transfer">
                            Bank Transfer
                          </SelectItem>
                          <SelectItem value="check">Check</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paymentReference">Reference #</Label>
                    <Input
                      id="paymentReference"
                      {...register("paymentReference")}
                      placeholder="Transaction ID, check number, etc."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="paymentNotes">Notes</Label>
                    <Input
                      id="paymentNotes"
                      {...register("notes")}
                      placeholder="Payment notes"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowPaymentForm(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1"
                    >
                      {isSubmitting && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Record Payment
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600">Invoice not found</p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
