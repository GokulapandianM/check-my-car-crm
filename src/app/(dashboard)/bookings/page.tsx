"use client";

import { useEffect, useMemo, useState } from "react";
import type { ColumnDef, RowSelectionState } from "@tanstack/react-table";
import toast from "react-hot-toast";
import { AlertTriangle, Calendar, CheckCircle2, Download, Loader2, SlidersHorizontal } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { FilterBar, type FilterSelectField } from "@/components/common/FilterBar";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState } from "@/components/common/ErrorState";
import { DataTable } from "@/components/common/DataTable";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAdminStatsQuery } from "@/lib/hooks/useAdminStatsQuery";
import { useAdminBookingsListQuery, useAdminBookingsAnalyticsQuery } from "@/lib/hooks/useAdminBookingsListQuery";
import { useCitiesQuery } from "@/lib/hooks/useCitiesQuery";
import { useAdminInspectorsQuery } from "@/lib/hooks/useAdminInspectorsQuery";
import { useBulkAssignInspectorMutation, useBulkCancelMutation } from "@/lib/hooks/useAdminBookingMutations";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import { formatINR } from "@/lib/utils/currency";
import type { AdminBooking, AdminBookingStatus, AdminServiceType } from "@/types/adminBooking.types";
import { BookingDetailPanel } from "@/components/bookings/BookingDetailPanel";
import { CancelBookingDialog } from "@/components/bookings/CancelBookingDialog";

// The real total could exceed this — DataTable paginates client-side
// over whatever comes back, so a dataset bigger than this ceiling would
// silently show only its most recent LIMIT matches. Fine at today's real
// data volume; worth revisiting with true server-side pagination once
// booking volume grows past a few hundred.
const LIST_LIMIT = 100;

const STATUS_PILLS: { value: AdminBookingStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "assigned", label: "Assigned" },
  { value: "in_progress", label: "In Progress" },
  { value: "review", label: "Review" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const SERVICE_OPTIONS = [
  { label: "All Services", value: "all" },
  { label: "Used Car", value: "used_car" },
  { label: "New Car PDI", value: "pdi" },
  { label: "OBD Scan", value: "obd" },
  { label: "Fleet", value: "fleet" },
];

function csvCell(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function formatDateTime(date: string, slot: string): string {
  return `${new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${slot}`;
}

function downloadBookingsCsv(bookings: AdminBooking[]) {
  const header = ["Booking No", "Customer", "Phone", "Vehicle", "Service", "City", "Date & Time", "Inspector", "Amount", "Status"];
  const rows = bookings.map((b) => [
    b.bookingId,
    b.customer.fullName,
    b.customer.phone,
    `${b.vehicle.brandId.name} ${b.vehicle.modelId.name}`,
    b.serviceType,
    b.cityId.name,
    formatDateTime(b.scheduledDate, b.scheduledTimeSlot),
    b.inspector?.fullName ?? "—",
    b.amount,
    b.status,
  ]);
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `bookings-export-${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function BookingMobileCard({ booking, onOpen }: { booking: AdminBooking; onOpen: (id: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(booking._id)}
      className="flex flex-col gap-2.5 rounded-xl border border-border bg-white p-3.5 text-left"
    >
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-bold text-primary">{booking.bookingId}</span>
        <StatusBadge variant="booking" status={booking.status} />
      </div>
      <div>
        <div className="truncate text-[13.5px] font-semibold text-foreground">{booking.customer.fullName}</div>
        <div className="truncate text-[11.5px] text-muted-foreground">
          {booking.vehicle.brandId.name} {booking.vehicle.modelId.name}
        </div>
      </div>
      <div className="flex items-center justify-between text-[12px] text-muted-foreground">
        <span className="truncate">
          {booking.cityId.name} · {formatDateTime(booking.scheduledDate, booking.scheduledTimeSlot)}
        </span>
        <span className="shrink-0 font-bold text-foreground">{formatINR(booking.amount)}</span>
      </div>
      <div className="text-[12px]">
        <span className={booking.inspector ? "font-medium text-[#374151]" : "font-semibold text-primary"}>
          {booking.inspector?.fullName ?? "Unassigned"}
        </span>
      </div>
    </button>
  );
}

const columns: ColumnDef<AdminBooking, unknown>[] = [
  {
    accessorKey: "bookingId",
    header: "Booking No",
    cell: ({ row }) => <span className="whitespace-nowrap font-bold text-primary">{row.original.bookingId}</span>,
  },
  {
    id: "customer",
    header: "Customer",
    cell: ({ row }) => (
      <div>
        <div className="whitespace-nowrap text-[12.5px] font-semibold text-foreground">
          {row.original.customer.fullName}
        </div>
        <div className="text-[11px] text-muted-foreground">{row.original.customer.phone}</div>
      </div>
    ),
  },
  {
    id: "vehicle",
    header: "Vehicle",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-[#374151]">
        {row.original.vehicle.brandId.name} {row.original.vehicle.modelId.name}
      </span>
    ),
  },
  {
    accessorKey: "serviceType",
    header: "Service",
    cell: ({ row }) => <StatusBadge variant="service" status={row.original.serviceType} />,
  },
  {
    id: "city",
    header: "City",
    cell: ({ row }) => <span className="text-muted-foreground">{row.original.cityId.name}</span>,
  },
  {
    id: "schedule",
    header: "Date & Time",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {formatDateTime(row.original.scheduledDate, row.original.scheduledTimeSlot)}
      </span>
    ),
  },
  {
    id: "inspector",
    header: "Inspector",
    cell: ({ row }) => (
      <span
        className={`whitespace-nowrap ${row.original.inspector ? "font-medium text-[#374151]" : "font-semibold text-primary"}`}
      >
        {row.original.inspector?.fullName ?? "Unassigned"}
      </span>
    ),
  },
  {
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => <span className="whitespace-nowrap font-bold text-foreground">{formatINR(row.original.amount)}</span>,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge variant="booking" status={row.original.status} />,
  },
];

export default function BookingsPage() {
  const [searchInput, setSearchInput] = useState("");

  // Lets the top bar's global search (Enter) deep-link straight into a
  // pre-filled search here — read once via window.location rather than
  // useSearchParams(), so this page doesn't need a Suspense boundary.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialSearch = params.get("search");
    if (initialSearch) setSearchInput(initialSearch);
  }, []);

  const search = useDebouncedValue(searchInput, 300);
  const [status, setStatus] = useState<AdminBookingStatus | "all">("all");
  const [cityId, setCityId] = useState("all");
  const [serviceType, setServiceType] = useState("all");
  const [inspectorId, setInspectorId] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [bulkCancelOpen, setBulkCancelOpen] = useState(false);

  const { data: dashboardStats } = useAdminStatsQuery();
  const { data: analytics } = useAdminBookingsAnalyticsQuery();
  const { data: cities } = useCitiesQuery();
  const { data: inspectorsData } = useAdminInspectorsQuery(100);
  const bulkAssignInspector = useBulkAssignInspectorMutation();
  const bulkCancel = useBulkCancelMutation();

  const bookingsQuery = useAdminBookingsListQuery({
    status: status === "all" ? undefined : status,
    serviceType: serviceType === "all" ? undefined : (serviceType as AdminServiceType),
    cityId: cityId === "all" ? undefined : cityId,
    inspectorId: inspectorId === "all" ? undefined : inspectorId,
    from: dateFrom || undefined,
    to: dateTo || undefined,
    search: search || undefined,
    limit: LIST_LIMIT,
  });

  const bookings = useMemo(() => bookingsQuery.data?.data ?? [], [bookingsQuery.data]);
  const total = bookingsQuery.data?.total ?? 0;
  const selectedIds = Object.keys(rowSelection).filter((id) => rowSelection[id]);
  const selectedBookings = bookings.filter((b) => selectedIds.includes(b._id));

  const cityOptions: FilterSelectField["options"] = [
    { label: "All Cities", value: "all" },
    ...(cities ?? []).map((c) => ({ label: c.name, value: c._id })),
  ];
  const inspectorOptions: FilterSelectField["options"] = [
    { label: "All Inspectors", value: "all" },
    ...(inspectorsData?.data ?? []).map((i) => ({ label: i.fullName, value: i._id })),
  ];

  const filters: FilterSelectField[] = [
    { key: "city", label: "City", value: cityId, options: cityOptions, onChange: setCityId },
    { key: "service", label: "Service Type", value: serviceType, options: SERVICE_OPTIONS, onChange: setServiceType },
    { key: "inspector", label: "Inspector", value: inspectorId, options: inspectorOptions, onChange: setInspectorId },
  ];

  function handleReset() {
    setSearchInput("");
    setStatus("all");
    setCityId("all");
    setServiceType("all");
    setInspectorId("all");
    setDateFrom("");
    setDateTo("");
  }

  function handleBulkAssign(assignInspectorId: string) {
    bulkAssignInspector.mutate(
      { bookingIds: selectedIds, inspectorId: assignInspectorId },
      { onSuccess: () => setRowSelection({}) }
    );
  }

  function handleBulkExport() {
    downloadBookingsCsv(selectedBookings);
    setRowSelection({});
  }

  function handleBulkReminder() {
    // No SMS/WhatsApp provider is wired up on the backend at all (every
    // "send" elsewhere in this codebase is console.log-mocked) — an
    // honest message instead of a fake "sent!" toast.
    toast(`Reminders aren't available yet — would have reached ${selectedIds.length} customers.`, {
      icon: "ℹ️",
    });
    setRowSelection({});
  }

  function handleConfirmBulkCancel(reason: string) {
    bulkCancel.mutate(
      { bookingIds: selectedIds, reason: reason || undefined },
      { onSuccess: () => { setRowSelection({}); setBulkCancelOpen(false); } }
    );
  }

  return (
    <div className="flex flex-col gap-4 pb-10">
      <PageHeader
        title="Bookings Management"
        badge={
          <span className="rounded-full bg-[#FFE4E5] px-[11px] py-1 text-[12.5px] font-bold text-primary">
            {total} total
          </span>
        }
        actions={
          <Button
            type="button"
            variant="outline"
            className="h-10 gap-1.5 rounded-[10px] text-[13.5px]"
            onClick={() => downloadBookingsCsv(bookings)}
            disabled={bookings.length === 0}
          >
            <Download className="h-[15px] w-[15px]" /> Export CSV
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Today's Bookings"
          value={String(dashboardStats?.bookings.today ?? "—")}
          icon={Calendar}
        />
        <StatCard
          label="Pending Assignment"
          value={String(dashboardStats?.bookings.pendingAssignment ?? "—")}
          icon={AlertTriangle}
          color="#D97706"
        />
        <StatCard label="In Progress" value={String(dashboardStats?.bookings.inProgress ?? "—")} icon={Loader2} color="#16A34A" />
        <StatCard
          label="Completed Today"
          value={String(dashboardStats?.bookings.completedToday ?? "—")}
          icon={CheckCircle2}
          color="#4B5563"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-0.5">
        {STATUS_PILLS.map((pill) => {
          const active = status === pill.value;
          const count = pill.value === "all" ? analytics?.totalBookings ?? 0 : analytics?.byStatus[pill.value] ?? 0;
          return (
            <button
              key={pill.value}
              type="button"
              onClick={() => setStatus(pill.value)}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-[13px] py-[7px] font-sans text-[12.5px] font-semibold transition-colors ${
                active ? "bg-primary text-white" : "bg-[#F3F4F6] text-muted-foreground"
              }`}
            >
              {pill.label}
              <span
                className={`rounded-[10px] px-[7px] py-[1px] text-[11px] font-bold ${
                  active ? "bg-white/25 text-white" : "bg-[#E5E7EB] text-muted-foreground"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="hidden md:block">
        <FilterBar
          search={searchInput}
          onSearchChange={setSearchInput}
          searchPlaceholder="Search by booking ID, customer, phone, registration…"
          filters={filters}
          dateRange={{ from: dateFrom, to: dateTo, onFromChange: setDateFrom, onToChange: setDateTo }}
          showActions={false}
          onReset={handleReset}
          trailing={
            <Button type="button" variant="outline" className="h-[38px] rounded-[9px] text-[13px] text-muted-foreground" onClick={handleReset}>
              Reset
            </Button>
          }
        />
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={() => setMobileFilterOpen(true)}
        className="h-11 gap-2 rounded-[10px] text-[14px] md:hidden"
      >
        <SlidersHorizontal className="h-4 w-4" /> Filter &amp; Sort
      </Button>
      <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-2xl">
          <SheetHeader>
            <SheetTitle className="font-heading">Filter &amp; Sort</SheetTitle>
          </SheetHeader>
          <div className="mt-4">
            <FilterBar
              search={searchInput}
              onSearchChange={setSearchInput}
              searchPlaceholder="Search by booking ID, customer, phone…"
              filters={filters}
              dateRange={{ from: dateFrom, to: dateTo, onFromChange: setDateFrom, onToChange: setDateTo }}
              showActions={false}
              onReset={handleReset}
            />
          </div>
          <Button type="button" onClick={() => setMobileFilterOpen(false)} className="mt-4 h-11 w-full rounded-[10px] text-[14px]">
            Show Results
          </Button>
        </SheetContent>
      </Sheet>

      {bookingsQuery.isError && (
        <ErrorState title="Couldn't load bookings" onRetry={() => void bookingsQuery.refetch()} />
      )}

      {!bookingsQuery.isError && (
        <div className="hidden md:block">
          <DataTable
            columns={columns}
            data={bookings}
            getRowId={(b) => b._id}
            isLoading={bookingsQuery.isLoading}
            onRowClick={(b) => setSelectedBookingId(b._id)}
            enableRowSelection
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
            pageSize={20}
            emptyTitle="No bookings found"
            emptyDescription="Try adjusting your filters or search terms."
            emptyAction={
              <Button type="button" onClick={handleReset} className="h-10 rounded-[10px] text-[13.5px]">
                Clear Filters
              </Button>
            }
          />
        </div>
      )}

      <div className="flex flex-col gap-3 md:hidden">
        {bookingsQuery.isError ? null : bookingsQuery.isLoading ? (
          <div className="rounded-xl border border-border bg-white px-5 py-10 text-center text-[13.5px] text-muted-foreground">
            Loading bookings…
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-xl border border-border bg-white px-5 py-10 text-center">
            <p className="mb-3 text-[13.5px] text-muted-foreground">No bookings found.</p>
            <Button type="button" onClick={handleReset} className="h-10 rounded-[10px] text-[13.5px]">
              Clear Filters
            </Button>
          </div>
        ) : (
          bookings.map((booking) => (
            <BookingMobileCard key={booking._id} booking={booking} onOpen={setSelectedBookingId} />
          ))
        )}
      </div>

      {selectedIds.length > 0 && (
        <div className="fixed inset-x-4 bottom-[22px] z-[35] flex flex-wrap items-center justify-between gap-3.5 rounded-xl bg-charcoal px-[18px] py-3 text-white shadow-[0_12px_32px_rgba(17,24,39,0.28)] md:left-[280px] md:right-[26px]">
          <span className="text-[13.5px] font-semibold">{selectedIds.length} selected</span>
          <div className="flex flex-wrap gap-2.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  className="h-9 rounded-[9px] bg-primary text-[13px] hover:bg-primary/90"
                  disabled={bulkAssignInspector.isPending || (inspectorsData?.data ?? []).length === 0}
                >
                  Assign to Inspector
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {(inspectorsData?.data ?? []).map((insp) => (
                  <DropdownMenuItem key={insp._id} onClick={() => handleBulkAssign(insp._id)}>
                    {insp.fullName}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-[9px] border-gray-600 bg-transparent text-[13px] text-gray-200 hover:bg-white/10 hover:text-white"
              onClick={handleBulkReminder}
            >
              Send Reminder
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-[9px] border-gray-600 bg-transparent text-[13px] text-gray-200 hover:bg-white/10 hover:text-white"
              onClick={handleBulkExport}
            >
              Export Selected
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-[9px] border-gray-600 bg-transparent text-[13px] text-red-300 hover:bg-white/10 hover:text-red-200"
              onClick={() => setBulkCancelOpen(true)}
              disabled={bulkCancel.isPending}
            >
              Cancel Selected
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-[9px] bg-white/10 text-gray-300 hover:bg-white/20 hover:text-white"
              onClick={() => setRowSelection({})}
              aria-label="Clear selection"
            >
              ✕
            </Button>
          </div>
        </div>
      )}

      <CancelBookingDialog
        open={bulkCancelOpen}
        onOpenChange={setBulkCancelOpen}
        title={`Cancel ${selectedIds.length} selected bookings?`}
        description="This cancels every selected booking and computes a refund for each based on the 24-hour free-cancellation policy. Bookings that are already completed or cancelled are skipped."
        keepLabel="Keep Bookings"
        isPending={bulkCancel.isPending}
        onConfirm={handleConfirmBulkCancel}
      />

      <BookingDetailPanel bookingId={selectedBookingId} onClose={() => setSelectedBookingId(null)} />
    </div>
  );
}
