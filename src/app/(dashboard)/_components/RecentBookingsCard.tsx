"use client";

import { useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAdminRecentBookingsQuery } from "@/lib/hooks/useAdminRecentBookingsQuery";
import { cn } from "@/lib/utils/cn";
import type { AdminBookingStatus } from "@/types/adminBooking.types";

const TABS: { value: AdminBookingStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "review", label: "Review" },
];

function formatSchedule(date: string, slot: string): string {
  const d = new Date(date);
  return `${d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${slot}`;
}

export function RecentBookingsCard() {
  const [tab, setTab] = useState<AdminBookingStatus | "all">("all");
  const { data, isLoading, isError, refetch } = useAdminRecentBookingsQuery(tab === "all" ? undefined : tab, 10);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3F4F6] p-4">
        <div className="flex gap-1 rounded-[9px] bg-[#F3F4F6] p-[3px]">
          {TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setTab(t.value)}
              className={cn(
                "rounded-[7px] px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors",
                tab === t.value ? "bg-white text-foreground shadow-sm" : "text-muted-foreground"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        {isError ? (
          <ErrorState compact title="Couldn't load bookings" onRetry={() => void refetch()} />
        ) : isLoading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        ) : !data || data.data.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-muted-foreground">No bookings found.</div>
        ) : (
          <Table className="min-w-[560px]">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Booking</TableHead>
                <TableHead>Customer / Vehicle</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Inspector</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.map((b) => (
                <TableRow key={b._id}>
                  <TableCell className="whitespace-nowrap text-[12.5px] font-semibold text-foreground">
                    {b.bookingId}
                  </TableCell>
                  <TableCell>
                    <div className="text-[13px] font-semibold text-foreground">{b.customer.fullName}</div>
                    <div className="text-[11.5px] text-muted-foreground">
                      {b.vehicle.brandId.name} {b.vehicle.modelId.name} · {b.cityId.name}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-[12.5px] text-muted-foreground">
                    {formatSchedule(b.scheduledDate, b.scheduledTimeSlot)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={b.status} variant="booking" />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-[12.5px] text-[#374151]">
                    {b.inspector?.fullName ?? "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <div className="border-t border-[#F3F4F6] p-3 text-center">
        <Link href="/bookings" className="text-[13px] font-semibold text-primary">
          View All Bookings →
        </Link>
      </div>
    </div>
  );
}
