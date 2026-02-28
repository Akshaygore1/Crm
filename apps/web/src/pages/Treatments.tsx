import { useState } from "react";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { TreatmentFormDialog } from "../components/treatments";
import {
  Plus,
  Edit,
  Trash2,
  MoreVertical,
  Stethoscope,
  RefreshCw,
  Calendar,
  DollarSign,
  User,
} from "lucide-react";
import { useTreatments, useDeleteTreatment } from "../lib/hooks/useTreatments";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { format } from "date-fns";
import { toast } from "sonner";
import type { TreatmentWithDetails, TreatmentStatus } from "@repo/types";
import { cn } from "../lib/utils/cn";

const statusColors: Record<TreatmentStatus, string> = {
  planned: "bg-blue-100 text-blue-800",
  "in-progress": "bg-yellow-100 text-yellow-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-800",
};

const statusLabels: Record<TreatmentStatus, string> = {
  planned: "Planned",
  "in-progress": "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const Treatments = () => {
  const [statusFilter, setStatusFilter] = useState<TreatmentStatus | "all">(
    "all"
  );
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTreatment, setSelectedTreatment] =
    useState<TreatmentWithDetails | null>(null);

  const {
    data: treatmentsData,
    isLoading,
    refetch,
    isRefetching,
  } = useTreatments(
    statusFilter !== "all" ? { status: statusFilter } : undefined
  );
  const deleteTreatment = useDeleteTreatment();

  const handleAddNew = () => {
    setSelectedTreatment(null);
    setIsFormOpen(true);
  };

  const handleEdit = (treatment: TreatmentWithDetails) => {
    setSelectedTreatment(treatment);
    setIsFormOpen(true);
  };

  const handleDelete = async (treatment: TreatmentWithDetails) => {
    if (
      window.confirm(
        `Are you sure you want to delete the treatment "${treatment.procedureName}"?`
      )
    ) {
      try {
        await deleteTreatment.mutateAsync(treatment.id);
        toast.success("Treatment deleted successfully");
      } catch {
        toast.error("Failed to delete treatment");
      }
    }
  };

  const handleFormClose = (open: boolean) => {
    setIsFormOpen(open);
    if (!open) {
      setSelectedTreatment(null);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-sage-900">
              Treatments
            </h1>
            <p className="text-gray-600 mt-1">
              Manage patient treatments and procedures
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
              Add Treatment
            </Button>
          </div>
        </div>

        {/* Main Content Card */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex items-center gap-2">
                <Select
                  value={statusFilter}
                  onValueChange={(value) =>
                    setStatusFilter(value as TreatmentStatus | "all")
                  }
                >
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="planned">Planned</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {treatmentsData?.pagination && (
                <div className="flex items-center gap-2 text-sm text-sage-600 ml-auto">
                  <Stethoscope className="h-4 w-4" />
                  <span>
                    {treatmentsData.pagination.total} treatment
                    {treatmentsData.pagination.total !== 1 ? "s" : ""}
                  </span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-sage-600 mb-4" />
                <p className="text-gray-600">Loading treatments...</p>
              </div>
            ) : !treatmentsData?.data || treatmentsData.data.length === 0 ? (
              <div className="text-center py-12">
                <Stethoscope className="h-12 w-12 text-sage-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-sage-900 mb-2">
                  {statusFilter !== "all"
                    ? "No treatments found"
                    : "No treatments yet"}
                </h3>
                <p className="text-gray-600 mb-4 max-w-sm mx-auto">
                  {statusFilter !== "all"
                    ? "Try adjusting your filter criteria"
                    : "Get started by adding your first treatment record"}
                </p>
                {statusFilter === "all" && (
                  <Button onClick={handleAddNew}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Treatment
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Procedure</TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Patient
                      </TableHead>
                      <TableHead className="hidden md:table-cell">
                        Doctor
                      </TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden lg:table-cell">
                        Scheduled
                      </TableHead>
                      <TableHead className="hidden md:table-cell">
                        Est. Cost
                      </TableHead>
                      <TableHead className="w-[60px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {treatmentsData.data.map((treatment) => (
                      <TableRow key={treatment.id} className="hover:bg-sage-50">
                        <TableCell className="font-medium">
                          <div>
                            <p className="font-medium text-sage-900">
                              {treatment.procedureName}
                            </p>
                            {treatment.procedureCode && (
                              <p className="text-xs text-sage-500">
                                Code: {treatment.procedureCode}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-sage-400" />
                            <span className="text-sage-600">
                              {treatment.patientName || "Unknown"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-sage-600">
                          {treatment.doctorName || "Unknown"}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
                              statusColors[treatment.status]
                            )}
                          >
                            {statusLabels[treatment.status]}
                          </span>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <div className="flex items-center gap-2 text-sage-600">
                            <Calendar className="h-4 w-4 text-sage-400" />
                            {treatment.scheduledDate
                              ? format(
                                  new Date(treatment.scheduledDate),
                                  "MMM d, yyyy"
                                )
                              : "-"}
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="flex items-center gap-1 text-sage-600">
                            <DollarSign className="h-4 w-4 text-sage-400" />
                            {formatCurrency(treatment.estimatedCost)}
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
                                onClick={() => handleEdit(treatment)}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleDelete(treatment)}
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

      {/* Treatment Form Dialog */}
      <TreatmentFormDialog
        open={isFormOpen}
        onOpenChange={handleFormClose}
        treatment={selectedTreatment}
      />
    </DashboardLayout>
  );
};
