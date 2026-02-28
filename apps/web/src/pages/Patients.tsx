import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { PatientFormDialog, PatientDetailSheet } from "../components/patients";
import {
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  Users,
  RefreshCw,
} from "lucide-react";
import { usePatients, useDeletePatient } from "../lib/hooks/usePatients";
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
import type { Patient } from "@repo/types";
import { cn } from "../lib/utils/cn";

export const Patients = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(
    null
  );

  const {
    data: patientsData,
    isLoading,
    refetch,
    isRefetching,
  } = usePatients({ search });

  console.log("patientData", patientsData);
  const deletePatient = useDeletePatient();

  // Handle URL action parameter (e.g., ?action=new)
  useEffect(() => {
    const action = searchParams.get("action");
    if (action === "new") {
      setSelectedPatient(null);
      setIsFormOpen(true);
      // Clear the action param after opening
      searchParams.delete("action");
      setSearchParams(searchParams);
    }
  }, [searchParams, setSearchParams]);

  const handleAddNew = () => {
    setSelectedPatient(null);
    setIsFormOpen(true);
  };

  const handleEdit = (patient: Patient) => {
    setSelectedPatient(patient);
    setIsFormOpen(true);
    setIsDetailOpen(false);
  };

  const handleView = (patient: Patient) => {
    setSelectedPatientId(patient.id);
    setIsDetailOpen(true);
  };

  const handleDelete = async (patient: Patient) => {
    if (window.confirm(`Are you sure you want to delete ${patient.name}?`)) {
      try {
        await deletePatient.mutateAsync(patient.id);
        toast.success("Patient deleted successfully");
      } catch {
        toast.error("Failed to delete patient");
      }
    }
  };

  const handleFormClose = (open: boolean) => {
    setIsFormOpen(open);
    if (!open) {
      setSelectedPatient(null);
    }
  };

  const handleDetailClose = (open: boolean) => {
    setIsDetailOpen(open);
    if (!open) {
      setSelectedPatientId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-sage-900">
              Patients
            </h1>
            <p className="text-gray-600 mt-1">
              Manage your patient records and information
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
              Add Patient
            </Button>
          </div>
        </div>

        {/* Main Content Card */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="relative flex-1 w-full sm:max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Search patients by name, email, or phone..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              {patientsData?.pagination && (
                <div className="flex items-center gap-2 text-sm text-sage-600">
                  <Users className="h-4 w-4" />
                  <span>
                    {patientsData.pagination.total} patient
                    {patientsData.pagination.total !== 1 ? "s" : ""}
                  </span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-sage-600 mb-4" />
                <p className="text-gray-600">Loading patients...</p>
              </div>
            ) : !patientsData?.data || patientsData.data.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-sage-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-sage-900 mb-2">
                  {search ? "No patients found" : "No patients yet"}
                </h3>
                <p className="text-gray-600 mb-4 max-w-sm mx-auto">
                  {search
                    ? "Try adjusting your search criteria"
                    : "Get started by adding your first patient to the system"}
                </p>
                {!search && (
                  <Button onClick={handleAddNew}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Patient
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Email
                      </TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead className="hidden md:table-cell">
                        Blood Group
                      </TableHead>
                      <TableHead className="hidden lg:table-cell">
                        Date of Birth
                      </TableHead>
                      <TableHead className="hidden md:table-cell">
                        Status
                      </TableHead>
                      <TableHead className="w-[60px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {patientsData.data.map((patient) => (
                      <TableRow
                        key={patient.id}
                        className="cursor-pointer hover:bg-sage-50"
                        onClick={() => handleView(patient)}
                      >
                        <TableCell className="font-medium">
                          <div>
                            <p className="font-medium text-sage-900">
                              {patient.name}
                            </p>
                            {patient.medicalRecordNumber && (
                              <p className="text-xs text-sage-500">
                                MRN: {patient.medicalRecordNumber}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-sage-600">
                          {patient.email || "-"}
                        </TableCell>
                        <TableCell className="text-sage-600">
                          {patient.phone || "-"}
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          {patient.bloodGroup ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                              {patient.bloodGroup}
                            </span>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell text-sage-600">
                          {patient.dateOfBirth
                            ? format(
                                new Date(patient.dateOfBirth),
                                "MMM d, yyyy"
                              )
                            : "-"}
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <span
                            className={cn(
                              "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
                              patient.isActive
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                            )}
                          >
                            {patient.isActive ? "Active" : "Inactive"}
                          </span>
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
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
                                onClick={() => handleView(patient)}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleEdit(patient)}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleDelete(patient)}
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

      {/* Patient Form Dialog */}
      <PatientFormDialog
        open={isFormOpen}
        onOpenChange={handleFormClose}
        patient={selectedPatient}
      />

      {/* Patient Detail Sheet */}
      <PatientDetailSheet
        open={isDetailOpen}
        onOpenChange={handleDetailClose}
        patientId={selectedPatientId}
        onEdit={handleEdit}
      />
    </DashboardLayout>
  );
};
