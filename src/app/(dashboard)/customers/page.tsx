"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreVertical, Search, UserCheck, UserPlus, Users } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState } from "@/components/common/ErrorState";
import { DataTable } from "@/components/common/DataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAdminStatsQuery } from "@/lib/hooks/useAdminStatsQuery";
import { useAdminCustomersQuery } from "@/lib/hooks/useAdminCustomersQuery";
import { useUpdateCustomerStatusMutation } from "@/lib/hooks/useAdminCustomerMutations";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import { CustomerDetailPanel } from "@/components/customers/CustomerDetailPanel";
import { AccountStatusDialog } from "@/components/customers/AccountStatusDialog";
import type { AdminUser } from "@/types/admin.types";

const LIST_LIMIT = 100;

function initials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?"
  );
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "Never";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

interface CustomerRowActionsProps {
  customer: AdminUser;
  onView: (id: string) => void;
  onToggleStatus: (customer: AdminUser) => void;
}

function CustomerRowActions({ customer, onView, onToggleStatus }: CustomerRowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground"
          onClick={(e) => e.stopPropagation()}
          aria-label={`Actions for ${customer.fullName}`}
        >
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuItem onClick={() => onView(customer._id)}>View Profile</DropdownMenuItem>
        <DropdownMenuItem className={customer.isActive ? "text-primary" : undefined} onClick={() => onToggleStatus(customer)}>
          {customer.isActive ? "Suspend" : "Reactivate"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function buildColumns(
  onView: (id: string) => void,
  onToggleStatus: (customer: AdminUser) => void
): ColumnDef<AdminUser, unknown>[] {
  return [
    {
      id: "name",
      header: "Customer",
      cell: ({ row }) => (
        <div className="flex items-center gap-2.5">
          <div className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-gray-100 text-[11px] font-bold text-gray-700">
            {initials(row.original.fullName)}
          </div>
          <span className="whitespace-nowrap text-[12.5px] font-semibold text-foreground">{row.original.fullName}</span>
        </div>
      ),
    },
    { accessorKey: "phone", header: "Phone", cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{row.original.phone}</span> },
    { accessorKey: "email", header: "Email", cell: ({ row }) => <span className="text-muted-foreground">{row.original.email}</span> },
    { id: "city", header: "City", cell: ({ row }) => <span className="text-muted-foreground">{row.original.address?.city ?? "—"}</span> },
    { accessorKey: "totalBookings", header: "Total Bookings", cell: ({ row }) => row.original.totalBookings ?? 0 },
    {
      id: "lastBooking",
      header: "Last Booking",
      cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(row.original.lastBookingAt)}</span>,
    },
    {
      id: "memberSince",
      header: "Member Since",
      cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(row.original.createdAt)}</span>,
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => <StatusBadge variant="accountStatus" status={row.original.isActive ? "active" : "inactive"} />,
    },
    {
      id: "actions",
      header: "",
      enableSorting: false,
      cell: ({ row }) => <CustomerRowActions customer={row.original} onView={onView} onToggleStatus={onToggleStatus} />,
    },
  ];
}

export default function CustomersPage() {
  const [searchInput, setSearchInput] = useState("");
  const search = useDebouncedValue(searchInput, 300);
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [statusTarget, setStatusTarget] = useState<AdminUser | null>(null);

  const { data: dashboardStats } = useAdminStatsQuery();
  const customersQuery = useAdminCustomersQuery({
    search: search || undefined,
    status: status === "all" ? undefined : status,
    limit: LIST_LIMIT,
  });
  const updateStatus = useUpdateCustomerStatusMutation();
  const customers = useMemo(() => customersQuery.data?.data ?? [], [customersQuery.data]);
  const total = customersQuery.data?.total ?? 0;

  function handleConfirmStatus(reason: string) {
    if (!statusTarget) return;
    updateStatus.mutate(
      { userId: statusTarget._id, isActive: !statusTarget.isActive, reason },
      { onSuccess: () => setStatusTarget(null) }
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Customer Management"
        badge={
          <span className="rounded-full bg-[#DBEAFE] px-[11px] py-1 text-[12.5px] font-bold text-[#1D4ED8]">
            {total} Total
          </span>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Customers" value={String(dashboardStats?.customers.totalRegistered ?? "—")} icon={Users} color="#2563EB" />
        <StatCard label="New Today" value={String(dashboardStats?.customers.newToday ?? "—")} icon={UserPlus} color="#16A34A" />
        <StatCard label="Active (30d)" value={String(dashboardStats?.customers.activeCustomers ?? "—")} icon={UserCheck} color="#D97706" />
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-[18px] sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-[13px] top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, email, or phone…"
            className="h-[42px] rounded-[10px] pl-10 text-[13.5px]"
          />
        </div>
        <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
          <SelectTrigger className="h-[42px] w-full rounded-[10px] text-[13px] sm:w-[160px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {customersQuery.isError ? (
        <ErrorState title="Couldn't load customers" onRetry={() => void customersQuery.refetch()} />
      ) : (
        <DataTable
          columns={buildColumns(setSelectedCustomerId, setStatusTarget)}
          data={customers}
          getRowId={(c) => c._id}
          isLoading={customersQuery.isLoading}
          onRowClick={(c) => setSelectedCustomerId(c._id)}
          pageSize={20}
          emptyTitle="No customers found"
          emptyDescription="Try adjusting your search or filter."
        />
      )}

      <CustomerDetailPanel customerId={selectedCustomerId} onClose={() => setSelectedCustomerId(null)} />

      {statusTarget && (
        <AccountStatusDialog
          open={Boolean(statusTarget)}
          onOpenChange={(open) => !open && setStatusTarget(null)}
          action={statusTarget.isActive ? "suspend" : "reactivate"}
          customerName={statusTarget.fullName}
          isPending={updateStatus.isPending}
          onConfirm={handleConfirmStatus}
        />
      )}
    </div>
  );
}
