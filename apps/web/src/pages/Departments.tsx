import { useState } from "react";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { DepartmentFormDialog } from "../components/departments";
import {
  Plus,
  Edit,
  Trash2,
  MoreVertical,
  Building2,
  RefreshCw,
  User,
  Users,
} from "lucide-react";
import {
  useDepartments,
  useDeleteDepartment,
} from "../lib/hooks/useDepartments";
import { useUsers } from "../lib/hooks/useUsers";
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
import { toast } from "sonner";
import type { Department } from "@repo/types";
import { cn } from "../lib/utils/cn";

export const Departments = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);

  const {
    data: departmentsResponse,
    isLoading,
    refetch,
    isRefetching,
  } = useDepartments();

  const departments = departmentsResponse?.data || [];

  const { data: users } = useUsers();
  const deleteDepartment = useDeleteDepartment();

  // Count staff in each department
  const getStaffCount = (departmentId: string) => {
    if (!users) return 0;
    return users.filter((u) => u.departmentId === departmentId).length;
  };

  // Get head doctor name
  const getHeadDoctorName = (headDoctorId?: string) => {
    if (!headDoctorId || !users) return null;
    const doctor = users.find((u) => u.id === headDoctorId);
    return doctor ? doctor.name : null;
  };

  const handleAddNew = () => {
    setSelectedDepartment(null);
    setIsFormOpen(true);
  };

  const handleEdit = (department: Department) => {
    setSelectedDepartment(department);
    setIsFormOpen(true);
  };

  const handleDelete = async (department: Department) => {
    const staffCount = getStaffCount(department.id);
    const confirmMessage =
      staffCount > 0
        ? `Are you sure you want to delete "${department.name}"? This department has ${staffCount} staff member${staffCount !== 1 ? "s" : ""} assigned.`
        : `Are you sure you want to delete "${department.name}"?`;

    if (window.confirm(confirmMessage)) {
      try {
        await deleteDepartment.mutateAsync(department.id);
        toast.success("Department deleted successfully");
      } catch {
        toast.error("Failed to delete department");
      }
    }
  };

  const handleFormClose = (open: boolean) => {
    setIsFormOpen(open);
    if (!open) {
      setSelectedDepartment(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-sage-900">
              Departments
            </h1>
            <p className="text-gray-600 mt-1">
              Manage hospital departments and their staff assignments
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
              Add Department
            </Button>
          </div>
        </div>

        {/* Main Content Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-sage-600">
                <Building2 className="h-4 w-4" />
                <span>
                  {departments.length || 0} department
                  {departments.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-sage-600 mb-4" />
                <p className="text-gray-600">Loading departments...</p>
              </div>
            ) : !departments || departments.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="h-12 w-12 text-sage-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-sage-900 mb-2">
                  No departments yet
                </h3>
                <p className="text-gray-600 mb-4 max-w-sm mx-auto">
                  Get started by creating your first department
                </p>
                <Button onClick={handleAddNew}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Department
                </Button>
              </div>
            ) : (
              <>
                {/* Card Grid View */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                  {departments.map((department) => (
                    <div
                      key={department.id}
                      className={cn(
                        "relative p-4 rounded-lg border-2 transition-all hover:shadow-md",
                        department.isActive
                          ? "bg-white border-sage-200"
                          : "bg-gray-50 border-gray-200 opacity-60"
                      )}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: department.color }}
                          />
                          <h3 className="font-semibold text-sage-900">
                            {department.name}
                          </h3>
                        </div>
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
                              onClick={() => handleEdit(department)}
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => handleDelete(department)}
                              className="text-red-600 focus:text-red-600"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      {department.description && (
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                          {department.description}
                        </p>
                      )}
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-sage-600">
                          <User className="h-4 w-4 text-sage-400" />
                          <span>
                            Head:{" "}
                            {getHeadDoctorName(department.headDoctorId) || (
                              <span className="text-gray-400">
                                Not assigned
                              </span>
                            )}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sage-600">
                          <Users className="h-4 w-4 text-sage-400" />
                          <span>
                            {getStaffCount(department.id)} staff member
                            {getStaffCount(department.id) !== 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>
                      {!department.isActive && (
                        <span className="absolute top-2 right-12 text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">
                          Inactive
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {/* Table View */}
                <div className="border-t border-sage-200 pt-6">
                  <h3 className="text-sm font-semibold text-sage-700 mb-4">
                    Detailed View
                  </h3>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Department</TableHead>
                          <TableHead className="hidden sm:table-cell">
                            Description
                          </TableHead>
                          <TableHead>Head Doctor</TableHead>
                          <TableHead className="hidden md:table-cell">
                            Staff
                          </TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="w-[60px]">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {departments.map((department) => (
                          <TableRow
                            key={department.id}
                            className="hover:bg-sage-50"
                          >
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-3 h-3 rounded-full"
                                  style={{ backgroundColor: department.color }}
                                />
                                <span className="font-medium text-sage-900">
                                  {department.name}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              <span className="text-sage-600 line-clamp-1">
                                {department.description || "-"}
                              </span>
                            </TableCell>
                            <TableCell>
                              <span className="text-sage-600">
                                {getHeadDoctorName(department.headDoctorId) ||
                                  "-"}
                              </span>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              <div className="flex items-center gap-1 text-sage-600">
                                <Users className="h-4 w-4 text-sage-400" />
                                {getStaffCount(department.id)}
                              </div>
                            </TableCell>
                            <TableCell>
                              <span
                                className={cn(
                                  "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
                                  department.isActive
                                    ? "bg-green-100 text-green-800"
                                    : "bg-gray-100 text-gray-800"
                                )}
                              >
                                {department.isActive ? "Active" : "Inactive"}
                              </span>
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
                                    onClick={() => handleEdit(department)}
                                  >
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    onClick={() => handleDelete(department)}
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
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Department Form Dialog */}
      <DepartmentFormDialog
        open={isFormOpen}
        onOpenChange={handleFormClose}
        department={selectedDepartment}
      />
    </DashboardLayout>
  );
};
