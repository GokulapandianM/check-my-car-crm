"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { adminBookingsApi } from "@/lib/api/adminBookings.api";
import type { AdminListBookingsParams } from "@/types/adminBooking.types";

export function useAdminBookingsListQuery(params: AdminListBookingsParams) {
  return useQuery({
    queryKey: ["admin", "bookings", "list", params],
    queryFn: () => adminBookingsApi.listBookings(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminBookingsAnalyticsQuery() {
  return useQuery({
    queryKey: ["admin", "bookings", "analytics"],
    queryFn: () => adminBookingsApi.getAnalytics(),
  });
}
