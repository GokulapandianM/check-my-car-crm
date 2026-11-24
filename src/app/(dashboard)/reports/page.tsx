"use client";

import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { ClipboardCheck } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState } from "@/components/common/ErrorState";
import { DataTable } from "@/components/common/DataTable";
import { useAdminBookingsListQuery } from "@/lib/hooks/useAdminBookingsListQuery";
import type { AdminBooking } from "@/types/adminBooking.types";

function formatDateTime(date: string, slot: string): string {
  return `${new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${slot}`;
}

export default function ReportsPage() {
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useAdminBookingsListQuery({
    status: "review",
    limit: 100,
  });

  const bookings = data?.data ?? [];

  const columns: ColumnDef<AdminBooking, unknown>[] = [
    {
      accessorKey: "bookingId",
      header: "Booking #",
      cell: ({ row }) => <span className="font-semibold text-foreground">{row.original.bookingId}</span>,
    },
    {
      id: "customer",
      header: "Customer",
      cell: ({ row }) => row.original.customer.fullName,
    },
    {
      id: "vehicle",
      header: "Vehicle",
      cell: ({ row }) =>
        `${row.original.vehicle.brandId.name} ${row.original.vehicle.modelId.name} (${row.original.vehicle.year})`,
    },
    {
      id: "inspector",
      header: "Inspector",
      cell: ({ row }) => row.original.inspector?.fullName ?? "—",
    },
    {
      id: "serviceType",
      header: "Service",
      cell: ({ row }) => <StatusBadge variant="service" status={row.original.serviceType} />,
    },
    {
      accessorKey: "scheduledDate",
      header: "Inspected",
      cell: ({ row }) => formatDateTime(row.original.scheduledDate, row.original.scheduledTimeSlot),
    },
  ];

  if (isError) {
    return (
      <div>
        <PageHeader title="Reports" subtitle="Inspection reports awaiting your review" />
        <div className="mt-5">
          <ErrorState title="Couldn't load the review queue" onRetry={() => void refetch()} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Reports" subtitle="Inspection reports awaiting your review" />

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Pending Review"
          value={isLoading ? "—" : String(data?.total ?? bookings.length)}
          icon={ClipboardCheck}
        />
      </div>

      <div className="mt-5">
        <DataTable
          columns={columns}
          data={bookings}
          getRowId={(b) => b._id}
          isLoading={isLoading}
          onRowClick={(b) => router.push(`/reports/${b._id}`)}
          emptyTitle="Nothing waiting for review"
          emptyDescription="Reports show up here once an inspector submits a completed inspection."
        />
      </div>
    </div>
  );
}
