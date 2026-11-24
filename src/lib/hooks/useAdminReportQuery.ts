"use client";

import { useQuery } from "@tanstack/react-query";
import { adminReportsApi } from "@/lib/api/adminReports.api";
import type { ApiError } from "@/types/api.types";

// A 404 here just means no report exists yet for this booking (still
// generating, or the inspection hasn't been submitted) — not a real
// error to retry.
export function useAdminReportByBookingQuery(bookingId: string | null) {
  return useQuery({
    queryKey: ["admin", "reports", "by-booking", bookingId],
    queryFn: () => adminReportsApi.getByBooking(bookingId as string),
    enabled: Boolean(bookingId),
    retry: (failureCount, error) =>
      (error as unknown as ApiError)?.statusCode !== 404 && failureCount < 1,
  });
}

export function useAdminReportViewQuery(reportId: string | null) {
  return useQuery({
    queryKey: ["admin", "reports", "view", reportId],
    queryFn: () => adminReportsApi.getView(reportId as string),
    enabled: Boolean(reportId),
  });
}
