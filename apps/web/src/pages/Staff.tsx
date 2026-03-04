import { useState } from "react";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { StaffFormDialog } from "../components/staff";
import {
  Plus,
  Edit,
  Trash2,
  MoreVertical,
  Users,
  RefreshCw,
  Mail,
  Phone,
  Shield,
} from "lucide-react";
import { useUsers, useDeleteUser } from "../lib/hooks/useUsers";
import { useDepartments } from "../lib/hooks/useDepartments";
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
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import type { User, UserRole } from "@repo/types";
import { cn } from "../lib/utils/cn";
import { Avatar, AvatarFallback } from "../components/ui/avatar";

const roleColors: Record<UserRole, string> = {
  admin: "bg-purple-100 text-purple-800",
  doctor: "bg-blue-100 text-blue-800",
  receptionist: "bg-green-100 text-green-800",
  billing: "bg-yellow-100 text-yellow-800",
  nurse: "bg-pink-100 text-pink-800",
  staff: "bg-gray-100 text-gray-800",
};

const roleLabels: Record<UserRole, string> = {
  admin: "Administrator",
  doctor: "Doctor",
  receptionist: "Receptionist",
  billing: "Billing Staff",
  nurse: "Nurse",
  staff: "General Staff",
};

export const Staff = () => {
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<User | null>(null);

  const {
    data: staffMembers,
    isLoading,
    refetch,
    isRefetching,
  } = useUsers({
    role: roleFilter !== "all" ? roleFilter : undefined,
    search: searchQuery || undefined,
    isActive: true, // Only show active staff members
  });

  const { data: departmentsResponse } = useDepartments();
  const departments = departmentsResponse?.data || [];
  const deleteUser = useDeleteUser();

  const getDepartmentName = (departmentId?: string) => {
    if (!departmentId || !departments) return null;
    const dept = departments.find((d) => d.id === departmentId);
    return dept ? dept.name : null;
  };

  const getDepartmentColor = (departmentId?: string) => {
    if (!departmentId || !departments) return null;
    const dept = departments.find((d) => d.id === departmentId);
    return dept ? dept.color : null;
  };

  const handleAddNew = () => {
    setSelectedStaff(null);
    setIsFormOpen(true);
  };

  const handleEdit = (staff: User) => {
    setSelectedStaff(staff);
    setIsFormOpen(true);
  };

  const handleDelete = async (staff: User) => {
    if (
      window.confirm(
        `Are you sure you want to delete ${staff.name}? This action cannot be undone.`
      )
    ) {
      try {
        await deleteUser.mutateAsync(staff.id);
        toast.success("Staff member deleted successfully");
      } catch {
        toast.error("Failed to delete staff member");
      }
    }
  };

  const handleFormClose = (open: boolean) => {
    setIsFormOpen(open);
    if (!open) {
      setSelectedStaff(null);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-sage-900">
              Staff Management
            </h1>
            <p className="text-gray-600 mt-1">
              Manage staff members and their access permissions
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
              Add Staff
            </Button>
          </div>
        </div>

        {/* Main Content Card */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex items-center gap-2 flex-1 w-full sm:w-auto">
                <Input
                  placeholder="Search staff..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="max-w-xs"
                />
                <Select
                  value={roleFilter}
                  onValueChange={(value) =>
                    setRoleFilter(value as UserRole | "all")
                  }
                >
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Filter by role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    {Object.entries(roleLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {staffMembers && (
                <div className="flex items-center gap-2 text-sm text-sage-600 ml-auto">
                  <Users className="h-4 w-4" />
                  <span>
                    {staffMembers.length} staff member
                    {staffMembers.length !== 1 ? "s" : ""}
                  </span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-sage-600 mb-4" />
                <p className="text-gray-600">Loading staff members...</p>
              </div>
            ) : !staffMembers || staffMembers.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-sage-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-sage-900 mb-2">
                  {roleFilter !== "all" || searchQuery
                    ? "No staff members found"
                    : "No staff members yet"}
                </h3>
                <p className="text-gray-600 mb-4 max-w-sm mx-auto">
                  {roleFilter !== "all" || searchQuery
                    ? "Try adjusting your search or filter criteria"
                    : "Get started by adding your first staff member"}
                </p>
                {roleFilter === "all" && !searchQuery && (
                  <Button onClick={handleAddNew}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Staff Member
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Staff Member</TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Contact
                      </TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead className="hidden md:table-cell">
                        Department
                      </TableHead>
                      <TableHead className="hidden lg:table-cell">
                        Status
                      </TableHead>
                      <TableHead className="w-[60px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {staffMembers.map((staff) => (
                      <TableRow key={staff.id} className="hover:bg-sage-50">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback
                                className={cn(
                                  "text-white text-sm",
                                  staff.isActive ? "bg-sage-600" : "bg-gray-400"
                                )}
                              >
                                {getInitials(staff.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-sage-900">
                                {staff.name}
                              </p>
                              {staff.specialization && (
                                <p className="text-xs text-sage-500">
                                  {staff.specialization}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm text-sage-600">
                              <Mail className="h-3 w-3 text-sage-400" />
                              {staff.email}
                            </div>
                            {staff.phone && (
                              <div className="flex items-center gap-2 text-sm text-sage-600">
                                <Phone className="h-3 w-3 text-sage-400" />
                                {staff.phone}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium",
                              roleColors[staff.role]
                            )}
                          >
                            <Shield className="h-3 w-3" />
                            {roleLabels[staff.role]}
                          </span>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          {staff.departmentId ? (
                            <div className="flex items-center gap-2">
                              <span
                                className="w-3 h-3 rounded-full"
                                style={{
                                  backgroundColor:
                                    getDepartmentColor(staff.departmentId) ||
                                    "#ccc",
                                }}
                              />
                              <span className="text-sage-600">
                                {getDepartmentName(staff.departmentId)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-sage-400">-</span>
                          )}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <span
                            className={cn(
                              "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
                              staff.isActive
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            )}
                          >
                            {staff.isActive ? "Active" : "Inactive"}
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
                                onClick={() => handleEdit(staff)}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleDelete(staff)}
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

      {/* Staff Form Dialog */}
      <StaffFormDialog
        open={isFormOpen}
        onOpenChange={handleFormClose}
        staff={selectedStaff}
      />
    </DashboardLayout>
  );
};
