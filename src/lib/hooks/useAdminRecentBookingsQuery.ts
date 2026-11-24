"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { adminBookingsApi } from "@/lib/api/adminBookings.api";
import type { AdminBookingStatus } from "@/types/adminBooking.types";

export function useAdminRecentBookingsQuery(status?: AdminBookingStatus, limit = 10) {
  return useQuery({
    queryKey: ["admin", "bookings", { status, limit }],
    queryFn: () => adminBookingsApi.listBookings({ status, limit }),
    placeholderData: keepPreviousData,
  });
}
