import { useState } from "react";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { MedicineFormDialog } from "../components/medicines";
import {
  Plus,
  Edit,
  Trash2,
  MoreVertical,
  Pill,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  useMedicines,
  useDeleteMedicine,
} from "../lib/hooks/useMedicines";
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
import { toast } from "sonner";
import type { Medicine, MedicineForm } from "@/types";
import { cn } from "../lib/utils/cn";

const formLabels: Record<MedicineForm, string> = {
  tablet: "Tablet",
  capsule: "Capsule",
  syrup: "Syrup",
  injection: "Injection",
  cream: "Cream",
  gel: "Gel",
  drops: "Drops",
  inhaler: "Inhaler",
  powder: "Powder",
  solution: "Solution",
  suspension: "Suspension",
  ointment: "Ointment",
};

const formColors: Record<MedicineForm, string> = {
  tablet: "bg-blue-100 text-blue-800",
  capsule: "bg-purple-100 text-purple-800",
  syrup: "bg-orange-100 text-orange-800",
  injection: "bg-red-100 text-red-800",
  cream: "bg-pink-100 text-pink-800",
  gel: "bg-cyan-100 text-cyan-800",
  drops: "bg-teal-100 text-teal-800",
  inhaler: "bg-indigo-100 text-indigo-800",
  powder: "bg-yellow-100 text-yellow-800",
  solution: "bg-green-100 text-green-800",
  suspension: "bg-lime-100 text-lime-800",
  ointment: "bg-amber-100 text-amber-800",
};

export const Medicines = () => {
  const [search, setSearch] = useState("");
  const [formFilter, setFormFilter] = useState<MedicineForm | "all">("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);

  const {
    data: medicinesData,
    isLoading,
    refetch,
    isRefetching,
  } = useMedicines({
    search: search || undefined,
    form: formFilter !== "all" ? formFilter : undefined,
  });
  const deleteMedicine = useDeleteMedicine();

  const handleAddNew = () => {
    setSelectedMedicine(null);
    setIsFormOpen(true);
  };

  const handleEdit = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
    setIsFormOpen(true);
  };

  const handleDelete = async (medicine: Medicine) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${medicine.name}"?`
      )
    ) {
      try {
        await deleteMedicine.mutateAsync(medicine.id);
        toast.success("Medicine deleted successfully");
      } catch {
        toast.error("Failed to delete medicine");
      }
    }
  };

  const handleFormClose = (open: boolean) => {
    setIsFormOpen(open);
    if (!open) {
      setSelectedMedicine(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-sage-900">
              Medicine Master List
            </h1>
            <p className="text-gray-600 mt-1">
              Manage the list of available medicines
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
              Add Medicine
            </Button>
          </div>
        </div>

        {/* Main Content Card */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {/* Search */}
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <Input
                  placeholder="Search medicines..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Form Filter */}
              <Select
                value={formFilter}
                onValueChange={(value) =>
                  setFormFilter(value as MedicineForm | "all")
                }
              >
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Filter by form" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Forms</SelectItem>
                  {Object.entries(formLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {medicinesData?.pagination && (
                <div className="flex items-center gap-2 text-sm text-sage-600 ml-auto">
                  <Pill className="h-4 w-4" />
                  <span>
                    {medicinesData.pagination.total} medicine
                    {medicinesData.pagination.total !== 1 ? "s" : ""}
                  </span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-sage-600 mb-4" />
                <p className="text-gray-600">Loading medicines...</p>
              </div>
            ) : !medicinesData?.data || medicinesData.data.length === 0 ? (
              <div className="text-center py-12">
                <Pill className="h-12 w-12 text-sage-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-sage-900 mb-2">
                  {search || formFilter !== "all"
                    ? "No medicines found"
                    : "No medicines yet"}
                </h3>
                <p className="text-gray-600 mb-4 max-w-sm mx-auto">
                  {search || formFilter !== "all"
                    ? "Try adjusting your search or filter criteria"
                    : "Get started by adding medicines to the master list"}
                </p>
                {!search && formFilter === "all" && (
                  <Button onClick={handleAddNew}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Medicine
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
                        Generic Name
                      </TableHead>
                      <TableHead>Form</TableHead>
                      <TableHead className="hidden md:table-cell">
                        Category
                      </TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-[60px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {medicinesData.data.map((medicine) => (
                      <TableRow key={medicine.id} className="hover:bg-sage-50">
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <Pill className="h-4 w-4 text-sage-500" />
                            <span className="text-sage-900">{medicine.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell text-sage-600">
                          {medicine.genericName || "-"}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize",
                              formColors[medicine.form]
                            )}
                          >
                            {formLabels[medicine.form]}
                          </span>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-sage-600">
                          {medicine.category || "-"}
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
                              medicine.isActive
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                            )}
                          >
                            {medicine.isActive ? "Active" : "Inactive"}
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
                                onClick={() => handleEdit(medicine)}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleDelete(medicine)}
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

      {/* Medicine Form Dialog */}
      <MedicineFormDialog
        open={isFormOpen}
        onOpenChange={handleFormClose}
        medicine={selectedMedicine}
      />
    </DashboardLayout>
  );
};
