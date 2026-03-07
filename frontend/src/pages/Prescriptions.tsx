import { useState } from "react";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { PrescriptionFormDialog, PrescriptionPrintView } from "../components/prescriptions";
import {
  Plus,
  Edit,
  Trash2,
  MoreVertical,
  FileText,
  RefreshCw,
  Calendar,
  User,
  Printer,
} from "lucide-react";
import { usePrescriptions, useDeletePrescription } from "../lib/hooks/usePrescriptions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "../components/ui/dropdown-menu";
import { format } from "date-fns";
import { toast } from "sonner";
import type { PrescriptionWithDetails } from "@/types";
import { cn } from "../lib/utils/cn";

export const Prescriptions = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPrescription, setSelectedPrescription] =
    useState<PrescriptionWithDetails | null>(null);
  const [printPrescription, setPrintPrescription] =
    useState<PrescriptionWithDetails | null>(null);

  const {
    data: prescriptionsData,
    isLoading,
    refetch,
    isRefetching,
  } = usePrescriptions();
  const deletePrescription = useDeletePrescription();

  const handleAddNew = () => {
    setSelectedPrescription(null);
    setIsFormOpen(true);
  };

  const handleEdit = (prescription: PrescriptionWithDetails) => {
    setSelectedPrescription(prescription);
    setIsFormOpen(true);
  };

  const handlePrint = (prescription: PrescriptionWithDetails) => {
    setPrintPrescription(prescription);
  };

  const handleDelete = async (prescription: PrescriptionWithDetails) => {
    if (
      window.confirm(
        `Are you sure you want to delete prescription "${prescription.prescriptionNumber}"?`
      )
    ) {
      try {
        await deletePrescription.mutateAsync(prescription.id);
        toast.success("Prescription deleted successfully");
      } catch {
        toast.error("Failed to delete prescription");
      }
    }
  };

  const handleFormClose = (open: boolean) => {
    setIsFormOpen(open);
    if (!open) {
      setSelectedPrescription(null);
    }
  };

  // Helper to format timing string (e.g., "1-0-1-0")
  const formatTimingString = (prescription: PrescriptionWithDetails): string => {
    if (!prescription.medicines || prescription.medicines.length === 0) {
      return "-";
    }
    // Show count of medicines
    return `${prescription.medicines.length} medicine${prescription.medicines.length > 1 ? "s" : ""}`;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-sage-900">
              Prescriptions
            </h1>
            <p className="text-gray-600 mt-1">
              Manage patient prescriptions and medications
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
              New Prescription
            </Button>
          </div>
        </div>

        {/* Main Content Card */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {prescriptionsData?.pagination && (
                <div className="flex items-center gap-2 text-sm text-sage-600 ml-auto">
                  <FileText className="h-4 w-4" />
                  <span>
                    {prescriptionsData.pagination.total} prescription
                    {prescriptionsData.pagination.total !== 1 ? "s" : ""}
                  </span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-sage-600 mb-4" />
                <p className="text-gray-600">Loading prescriptions...</p>
              </div>
            ) : !prescriptionsData?.data || prescriptionsData.data.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-sage-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-sage-900 mb-2">
                  No prescriptions yet
                </h3>
                <p className="text-gray-600 mb-4 max-w-sm mx-auto">
                  Get started by creating your first prescription
                </p>
                <Button onClick={handleAddNew}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Prescription
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Rx Number</TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Patient
                      </TableHead>
                      <TableHead className="hidden md:table-cell">
                        Diagnosis
                      </TableHead>
                      <TableHead>Medicines</TableHead>
                      <TableHead className="hidden lg:table-cell">
                        Date
                      </TableHead>
                      <TableHead className="w-[60px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {prescriptionsData.data.map((prescription) => (
                      <TableRow key={prescription.id} className="hover:bg-sage-50">
                        <TableCell className="font-medium">
                          <div>
                            <p className="font-medium text-sage-900">
                              {prescription.prescriptionNumber}
                            </p>
                            {prescription.doctorName && (
                              <p className="text-xs text-sage-500">
                                Dr. {prescription.doctorName}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-sage-400" />
                            <div>
                              <span className="text-sage-600">
                                {prescription.patientName || "Unknown"}
                              </span>
                              {prescription.patientAge && (
                                <span className="text-xs text-sage-400 ml-1">
                                  ({prescription.patientAge}y/{prescription.patientGender?.charAt(0).toUpperCase() || "?"})
                                </span>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-sage-600">
                          {prescription.diagnosis || prescription.treatmentName || "-"}
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            {formatTimingString(prescription)}
                          </span>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <div className="flex items-center gap-2 text-sage-600">
                            <Calendar className="h-4 w-4 text-sage-400" />
                            {prescription.prescriptionDate
                              ? format(
                                  new Date(prescription.prescriptionDate),
                                  "MMM d, yyyy"
                                )
                              : "-"}
                          </div>
                        </TableCell>
                        <TableCell>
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
                                onClick={() => handlePrint(prescription)}
                              >
                                <Printer className="h-4 w-4 mr-2" />
                                Print
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleEdit(prescription)}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleDelete(prescription)}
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
          </CardContent>
        </Card>
      </div>

      {/* Prescription Form Dialog */}
      <PrescriptionFormDialog
        open={isFormOpen}
        onOpenChange={handleFormClose}
        prescription={selectedPrescription}
      />

      {/* Print View */}
      {printPrescription && (
        <PrescriptionPrintView
          prescription={printPrescription}
          onClose={() => setPrintPrescription(null)}
        />
      )}
    </DashboardLayout>
  );
};
