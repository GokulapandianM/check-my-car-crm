"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, Clock, Download, RotateCcw, SlidersHorizontal, XCircle } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { FilterBar } from "@/components/common/FilterBar";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState } from "@/components/common/ErrorState";
import { DataTable } from "@/components/common/DataTable";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAdminPaymentsListQuery, useAdminPaymentsAnalyticsQuery } from "@/lib/hooks/useAdminPaymentsListQuery";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import { formatINR } from "@/lib/utils/currency";
import type { AdminPayment, AdminPaymentStatus } from "@/types/adminPayment.types";

// Same client-side-pagination tradeoff as the Bookings page's own
// LIST_LIMIT — fine at today's real data volume.
const LIST_LIMIT = 100;

const STATUS_PILLS: { value: AdminPaymentStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

function csvCell(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function downloadPaymentsCsv(payments: AdminPayment[]) {
  const header = ["Date", "Booking No", "Customer", "Phone", "Amount", "Status", "Razorpay Order ID", "Razorpay Payment ID"];
  const rows = payments.map((p) => [
    formatDateTime(p.createdAt),
    p.booking?.bookingId ?? "—",
    p.customer?.fullName ?? "—",
    p.customer?.phone ?? "—",
    p.amount,
    p.status,
    p.razorpayOrderId ?? "—",
    p.razorpayPaymentId ?? "—",
  ]);
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `payments-export-${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function PaymentMobileCard({ payment }: { payment: AdminPayment }) {
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-white p-3.5">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-bold text-primary">{payment.booking?.bookingId ?? "—"}</span>
        <StatusBadge variant="payment" status={payment.status} />
      </div>
      <div>
        <div className="truncate text-[13.5px] font-semibold text-foreground">
          {payment.customer?.fullName ?? "—"}
        </div>
        <div className="truncate text-[11.5px] text-muted-foreground">{payment.customer?.phone ?? "—"}</div>
      </div>
      <div className="flex items-center justify-between text-[12px] text-muted-foreground">
        <span className="truncate">{formatDateTime(payment.createdAt)}</span>
        <span className="shrink-0 font-bold text-foreground">{formatINR(payment.amount)}</span>
      </div>
    </div>
  );
}

const columns: ColumnDef<AdminPayment, unknown>[] = [
  {
    id: "date",
    header: "Date",
    cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{formatDateTime(row.original.createdAt)}</span>,
  },
  {
    id: "bookingId",
    header: "Booking No",
    cell: ({ row }) => <span className="whitespace-nowrap font-bold text-primary">{row.original.booking?.bookingId ?? "—"}</span>,
  },
  {
    id: "customer",
    header: "Customer",
    cell: ({ row }) => (
      <div>
        <div className="whitespace-nowrap text-[12.5px] font-semibold text-foreground">
          {row.original.customer?.fullName ?? "—"}
        </div>
        <div className="text-[11px] text-muted-foreground">{row.original.customer?.phone ?? "—"}</div>
      </div>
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
    cell: ({ row }) => <StatusBadge variant="payment" status={row.original.status} />,
  },
  {
    id: "razorpayPaymentId",
    header: "Razorpay Payment ID",
    cell: ({ row }) => (
      <span className="whitespace-nowrap font-mono text-[11.5px] text-muted-foreground">
        {row.original.razorpayPaymentId ?? "—"}
      </span>
    ),
  },
];

export default function PaymentsPage() {
  const [searchInput, setSearchInput] = useState("");
  const search = useDebouncedValue(searchInput, 300);
  const [status, setStatus] = useState<AdminPaymentStatus | "all">("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const { data: analytics } = useAdminPaymentsAnalyticsQuery();

  const paymentsQuery = useAdminPaymentsListQuery({
    status: status === "all" ? undefined : status,
    from: dateFrom || undefined,
    to: dateTo || undefined,
    search: search || undefined,
    limit: LIST_LIMIT,
  });

  const payments = useMemo(() => paymentsQuery.data?.data ?? [], [paymentsQuery.data]);
  const total = paymentsQuery.data?.total ?? 0;

  function handleReset() {
    setSearchInput("");
    setStatus("all");
    setDateFrom("");
    setDateTo("");
  }

  const pillCounts: Record<AdminPaymentStatus | "all", number> = {
    all:
      (analytics?.collected.count ?? 0) +
      (analytics?.pending.count ?? 0) +
      (analytics?.failed.count ?? 0) +
      (analytics?.refunded.count ?? 0),
    paid: analytics?.collected.count ?? 0,
    pending: analytics?.pending.count ?? 0,
    failed: analytics?.failed.count ?? 0,
    refunded: analytics?.refunded.count ?? 0,
  };

  return (
    <div className="flex flex-col gap-4 pb-10">
      <PageHeader
        title="Payments"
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
            onClick={() => downloadPaymentsCsv(payments)}
            disabled={payments.length === 0}
          >
            <Download className="h-[15px] w-[15px]" /> Export CSV
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Collected" value={formatINR(analytics?.collected.amount ?? 0)} icon={CheckCircle2} color="#16A34A" />
        <StatCard label="Pending" value={formatINR(analytics?.pending.amount ?? 0)} icon={Clock} color="#D97706" />
        <StatCard label="Failed" value={String(analytics?.failed.count ?? "—")} icon={XCircle} color="#B91C1C" />
        <StatCard label="Refunded" value={formatINR(analytics?.refunded.amount ?? 0)} icon={RotateCcw} color="#BE123C" />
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
              <span
                className={`rounded-[10px] px-[7px] py-[1px] text-[11px] font-bold ${
                  active ? "bg-white/25 text-white" : "bg-[#E5E7EB] text-muted-foreground"
                }`}
              >
                {pillCounts[pill.value]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="hidden md:block">
        <FilterBar
          search={searchInput}
          onSearchChange={setSearchInput}
          searchPlaceholder="Search by booking ID, customer name, or phone…"
          filters={[]}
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
              filters={[]}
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

      {paymentsQuery.isError && (
        <ErrorState title="Couldn't load payments" onRetry={() => void paymentsQuery.refetch()} />
      )}

      {!paymentsQuery.isError && (
        <div className="hidden md:block">
          <DataTable
            columns={columns}
            data={payments}
            getRowId={(p) => p._id}
            isLoading={paymentsQuery.isLoading}
            pageSize={20}
            emptyTitle="No payments found"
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
        {paymentsQuery.isError ? null : paymentsQuery.isLoading ? (
          <div className="rounded-xl border border-border bg-white px-5 py-10 text-center text-[13.5px] text-muted-foreground">
            Loading payments…
          </div>
        ) : payments.length === 0 ? (
          <div className="rounded-xl border border-border bg-white px-5 py-10 text-center">
            <p className="mb-3 text-[13.5px] text-muted-foreground">No payments found.</p>
            <Button type="button" onClick={handleReset} className="h-10 rounded-[10px] text-[13.5px]">
              Clear Filters
            </Button>
          </div>
        ) : (
          payments.map((payment) => <PaymentMobileCard key={payment._id} payment={payment} />)
        )}
      </div>
    </div>
  );
}
