import { useState } from "react";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { Card, CardContent, CardHeader } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { InvoiceFormDialog, InvoiceDetailSheet } from "../components/invoices";
import {
  Plus,
  Eye,
  Trash2,
  MoreVertical,
  FileText,
  RefreshCw,
  Calendar,
  DollarSign,
  User,
  AlertCircle,
} from "lucide-react";
import { useInvoices, useDeleteInvoice } from "../lib/hooks/useInvoices";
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
import { format, parseISO, isValid } from "date-fns";
import { toast } from "sonner";
import type { InvoiceWithDetails, InvoiceStatus } from "@repo/types";
import { cn } from "../lib/utils/cn";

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

export const Invoices = () => {
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | "all">(
    "all"
  );
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(
    null
  );

  const {
    data: invoicesData,
    isLoading,
    refetch,
    isRefetching,
  } = useInvoices(
    statusFilter !== "all" ? { status: statusFilter } : undefined
  );
  const deleteInvoice = useDeleteInvoice();

  const handleAddNew = () => {
    setIsFormOpen(true);
  };

  const handleView = (invoice: InvoiceWithDetails) => {
    setSelectedInvoiceId(invoice.id);
    setIsDetailOpen(true);
  };

  const handleDelete = async (invoice: InvoiceWithDetails) => {
    if (
      window.confirm(
        `Are you sure you want to delete invoice #${invoice.invoiceNumber}?`
      )
    ) {
      try {
        await deleteInvoice.mutateAsync(invoice.id);
        toast.success("Invoice deleted successfully");
      } catch {
        toast.error("Failed to delete invoice");
      }
    }
  };

  const handleFormClose = (open: boolean) => {
    setIsFormOpen(open);
  };

  const handleDetailClose = (open: boolean) => {
    setIsDetailOpen(open);
    if (!open) {
      setSelectedInvoiceId(null);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString: string | undefined): string => {
    if (!dateString) return "N/A";
    const date = parseISO(dateString);
    return isValid(date) ? format(date, "MMM d, yyyy") : "Invalid Date";
  };

  const isOverdue = (invoice: InvoiceWithDetails) => {
    if (!invoice.dueDate) return false;
    const dueDate = parseISO(invoice.dueDate);
    return (
      isValid(dueDate) &&
      dueDate < new Date() &&
      invoice.balance > 0 &&
      invoice.status !== "cancelled"
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-sage-900">
              Invoices
            </h1>
            <p className="text-gray-600 mt-1">
              Manage billing and payment records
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
              Create Invoice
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
                    setStatusFilter(value as InvoiceStatus | "all")
                  }
                >
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {invoicesData?.pagination && (
                <div className="flex items-center gap-2 text-sm text-sage-600 ml-auto">
                  <FileText className="h-4 w-4" />
                  <span>
                    {invoicesData.pagination.total} invoice
                    {invoicesData.pagination.total !== 1 ? "s" : ""}
                  </span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-sage-600 mb-4" />
                <p className="text-gray-600">Loading invoices...</p>
              </div>
            ) : !invoicesData?.data || invoicesData.data.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-sage-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-sage-900 mb-2">
                  {statusFilter !== "all"
                    ? "No invoices found"
                    : "No invoices yet"}
                </h3>
                <p className="text-gray-600 mb-4 max-w-sm mx-auto">
                  {statusFilter !== "all"
                    ? "Try adjusting your filter criteria"
                    : "Get started by creating your first invoice"}
                </p>
                {statusFilter === "all" && (
                  <Button onClick={handleAddNew}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Invoice
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice #</TableHead>
                      <TableHead className="hidden sm:table-cell">
                        Patient
                      </TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="hidden md:table-cell">
                        Due Date
                      </TableHead>
                      <TableHead className="hidden lg:table-cell">
                        Total
                      </TableHead>
                      <TableHead>Balance</TableHead>
                      <TableHead className="w-[60px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoicesData.data.map((invoice) => (
                      <TableRow
                        key={invoice.id}
                        className="cursor-pointer hover:bg-sage-50"
                        onClick={() => handleView(invoice)}
                      >
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-sage-400" />
                            <span className="text-sage-900">
                              #{invoice.invoiceNumber}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-sage-400" />
                            <span className="text-sage-600">
                              {invoice.patientName || "Unknown"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
                                statusColors[invoice.status]
                              )}
                            >
                              {statusLabels[invoice.status]}
                            </span>
                            {isOverdue(invoice) &&
                              invoice.status !== "overdue" && (
                                <AlertCircle className="h-4 w-4 text-red-500" />
                              )}
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="flex items-center gap-2 text-sage-600">
                            <Calendar className="h-4 w-4 text-sage-400" />
                            <span
                              className={cn(
                                isOverdue(invoice) && "text-red-600 font-medium"
                              )}
                            >
                              {formatDate(invoice.dueDate)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <div className="flex items-center gap-1 text-sage-600">
                            <DollarSign className="h-4 w-4 text-sage-400" />
                            {formatCurrency(invoice.totalAmount)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "font-medium",
                              invoice.balance > 0
                                ? "text-red-600"
                                : "text-green-600"
                            )}
                          >
                            {formatCurrency(invoice.balance)}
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
                                onClick={() => handleView(invoice)}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleDelete(invoice)}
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

      {/* Invoice Form Dialog */}
      <InvoiceFormDialog open={isFormOpen} onOpenChange={handleFormClose} />

      {/* Invoice Detail Sheet */}
      <InvoiceDetailSheet
        open={isDetailOpen}
        onOpenChange={handleDetailClose}
        invoiceId={selectedInvoiceId}
      />
    </DashboardLayout>
  );
};
