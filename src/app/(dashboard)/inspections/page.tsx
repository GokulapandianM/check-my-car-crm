"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import toast from "react-hot-toast";
import { CheckCircle2, ClipboardCheck, Clock, Download, Loader2, SlidersHorizontal } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { FilterBar, type FilterSelectField } from "@/components/common/FilterBar";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState } from "@/components/common/ErrorState";
import { DataTable } from "@/components/common/DataTable";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  useAdminInspectionsListQuery,
  useAdminInspectionsAnalyticsQuery,
} from "@/lib/hooks/useAdminInspectionsListQuery";
import { useCitiesQuery } from "@/lib/hooks/useCitiesQuery";
import { useAdminInspectorsQuery } from "@/lib/hooks/useAdminInspectorsQuery";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import type { AdminInspectionListEntry } from "@/types/adminInspection.types";
import type { AdminBookingStatus } from "@/types/adminBooking.types";

// Same client-side-pagination tradeoff as the Bookings/Payments pages'
// own LIST_LIMIT — fine at today's real data volume.
const LIST_LIMIT = 100;

const STATUS_PILLS: { value: AdminBookingStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "assigned", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "review", label: "Pending Review" },
  { value: "completed", label: "Completed" },
];

const SERVICE_OPTIONS = [
  { label: "All Services", value: "all" },
  { label: "Used Car", value: "used_car" },
  { label: "New Car PDI", value: "pdi" },
];

function formatDateTime(date: string, slot: string): string {
  return `${new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${slot}`;
}

function csvCell(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function downloadInspectionsCsv(entries: AdminInspectionListEntry[]) {
  const header = ["Booking No", "Customer", "Vehicle", "Service", "City", "Scheduled", "Inspector", "Status", "Score", "Verdict"];
  const rows = entries.map((e) => [
    e.booking.bookingId,
    e.booking.customer.fullName,
    `${e.booking.vehicle.brandId.name} ${e.booking.vehicle.modelId.name}`,
    e.booking.serviceType,
    e.booking.cityId.name,
    formatDateTime(e.booking.scheduledDate, e.booking.scheduledTimeSlot),
    e.booking.inspector?.fullName ?? "Unassigned",
    e.booking.status,
    e.inspection?.overallScore ?? "—",
    e.inspection?.verdict ?? "—",
  ]);
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `inspections-export-${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function InspectionMobileCard({ entry, onOpen }: { entry: AdminInspectionListEntry; onOpen: (entry: AdminInspectionListEntry) => void }) {
  const { booking, inspection } = entry;
  return (
    <button
      type="button"
      onClick={() => onOpen(entry)}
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
        {inspection?.rating && <StatusBadge variant="rating" status={inspection.rating} />}
      </div>
      <div className="text-[12px]">
        <span className={booking.inspector ? "font-medium text-[#374151]" : "font-semibold text-primary"}>
          {booking.inspector?.fullName ?? "Unassigned"}
        </span>
      </div>
    </button>
  );
}

const columns: ColumnDef<AdminInspectionListEntry, unknown>[] = [
  {
    id: "bookingId",
    header: "Booking No",
    cell: ({ row }) => <span className="whitespace-nowrap font-bold text-primary">{row.original.booking.bookingId}</span>,
  },
  {
    id: "customer",
    header: "Customer",
    cell: ({ row }) => (
      <div>
        <div className="whitespace-nowrap text-[12.5px] font-semibold text-foreground">
          {row.original.booking.customer.fullName}
        </div>
        <div className="text-[11px] text-muted-foreground">{row.original.booking.customer.phone}</div>
      </div>
    ),
  },
  {
    id: "vehicle",
    header: "Vehicle",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-[#374151]">
        {row.original.booking.vehicle.brandId.name} {row.original.booking.vehicle.modelId.name}
      </span>
    ),
  },
  {
    id: "serviceType",
    header: "Service",
    cell: ({ row }) => <StatusBadge variant="service" status={row.original.booking.serviceType} />,
  },
  {
    id: "schedule",
    header: "Scheduled",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {formatDateTime(row.original.booking.scheduledDate, row.original.booking.scheduledTimeSlot)}
      </span>
    ),
  },
  {
    id: "inspector",
    header: "Inspector",
    cell: ({ row }) => (
      <span
        className={`whitespace-nowrap ${row.original.booking.inspector ? "font-medium text-[#374151]" : "font-semibold text-primary"}`}
      >
        {row.original.booking.inspector?.fullName ?? "Unassigned"}
      </span>
    ),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge variant="booking" status={row.original.booking.status} />,
  },
  {
    id: "score",
    header: "Score",
    cell: ({ row }) => {
      const { inspection } = row.original;
      if (inspection?.overallScore == null) return <span className="text-muted-foreground">—</span>;
      return (
        <div className="flex items-center gap-1.5">
          <span className="font-semibold text-foreground">{inspection.overallScore}</span>
          {inspection.rating && <StatusBadge variant="rating" status={inspection.rating} />}
        </div>
      );
    },
  },
  {
    id: "verdict",
    header: "Verdict",
    cell: ({ row }) => {
      const verdict = row.original.inspection?.verdict;
      return verdict ? <StatusBadge variant="verdict" status={verdict} /> : <span className="text-muted-foreground">—</span>;
    },
  },
];

export default function InspectionsPage() {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState("");
  const search = useDebouncedValue(searchInput, 300);
  const [status, setStatus] = useState<AdminBookingStatus | "all">("all");
  const [cityId, setCityId] = useState("all");
  const [serviceType, setServiceType] = useState("all");
  const [inspectorId, setInspectorId] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const { data: analytics } = useAdminInspectionsAnalyticsQuery();
  const { data: cities } = useCitiesQuery();
  const { data: inspectorsData } = useAdminInspectorsQuery(100);

  const inspectionsQuery = useAdminInspectionsListQuery({
    status: status === "all" ? undefined : status,
    cityId: cityId === "all" ? undefined : cityId,
    serviceType: serviceType === "all" ? undefined : (serviceType as "used_car" | "pdi"),
    inspectorId: inspectorId === "all" ? undefined : inspectorId,
    from: dateFrom || undefined,
    to: dateTo || undefined,
    search: search || undefined,
    limit: LIST_LIMIT,
  });

  const entries = useMemo(() => inspectionsQuery.data?.data ?? [], [inspectionsQuery.data]);
  const total = inspectionsQuery.data?.total ?? 0;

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

  function handleOpen(entry: AdminInspectionListEntry) {
    const { booking, inspection } = entry;
    const canReview = inspection && (booking.status === "review" || booking.status === "completed");
    if (!canReview) {
      toast(`${booking.bookingId} hasn't been submitted by the inspector yet.`, { icon: "ℹ️" });
      return;
    }
    router.push(`/reports/${booking._id}`);
  }

  return (
    <div className="flex flex-col gap-4 pb-10">
      <PageHeader
        title="Inspections"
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
            onClick={() => downloadInspectionsCsv(entries)}
            disabled={entries.length === 0}
          >
            <Download className="h-[15px] w-[15px]" /> Export CSV
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Not Started" value={String(analytics?.notStarted ?? "—")} icon={Clock} color="#D97706" />
        <StatCard label="In Progress" value={String(analytics?.inProgress ?? "—")} icon={Loader2} color="#16A34A" />
        <StatCard label="Pending Review" value={String(analytics?.pendingReview ?? "—")} icon={ClipboardCheck} color="#6D28D9" />
        <StatCard label="Submitted Today" value={String(analytics?.submittedToday ?? "—")} icon={CheckCircle2} color="#4B5563" />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-0.5">
        {STATUS_PILLS.map((pill) => {
          const active = status === pill.value;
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

      {inspectionsQuery.isError && (
        <ErrorState title="Couldn't load inspections" onRetry={() => void inspectionsQuery.refetch()} />
      )}

      {!inspectionsQuery.isError && (
        <div className="hidden md:block">
          <DataTable
            columns={columns}
            data={entries}
            getRowId={(e) => e.booking._id}
            isLoading={inspectionsQuery.isLoading}
            onRowClick={handleOpen}
            pageSize={20}
            emptyTitle="No inspections found"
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
        {inspectionsQuery.isError ? null : inspectionsQuery.isLoading ? (
          <div className="rounded-xl border border-border bg-white px-5 py-10 text-center text-[13.5px] text-muted-foreground">
            Loading inspections…
          </div>
        ) : entries.length === 0 ? (
          <div className="rounded-xl border border-border bg-white px-5 py-10 text-center">
            <p className="mb-3 text-[13.5px] text-muted-foreground">No inspections found.</p>
            <Button type="button" onClick={handleReset} className="h-10 rounded-[10px] text-[13.5px]">
              Clear Filters
            </Button>
          </div>
        ) : (
          entries.map((entry) => <InspectionMobileCard key={entry.booking._id} entry={entry} onOpen={handleOpen} />)
        )}
      </div>
    </div>
  );
}
