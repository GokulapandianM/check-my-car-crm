"use client";

import { useQuery } from "@tanstack/react-query";
import { adminBookingsApi } from "@/lib/api/adminBookings.api";

export function useAdminBookingQuery(id: string | null) {
  return useQuery({
    queryKey: ["admin", "bookings", "detail", id],
    queryFn: () => adminBookingsApi.getById(id as string),
    enabled: Boolean(id),
  });
}
