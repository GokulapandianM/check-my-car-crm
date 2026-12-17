"use client";

import { useAdminStatsQuery } from "./useAdminStatsQuery";

export type NavBadgeKey = "pendingBookings" | "inProgressInspections";

/**
 * Live counts for the sidebar badges, from the same dashboard-stats
 * endpoint the Dashboard uses (shared React Query cache, so no extra
 * request when both are on screen). Zero → no badge.
 *  - pendingBookings: bookings still waiting for an inspector
 *  - inProgressInspections: inspections currently being carried out
 */
export function useNavBadges(): Partial<Record<NavBadgeKey, number>> {
  const { data } = useAdminStatsQuery({ refetchInterval: 60_000 });
  if (!data) return {};
  const nonZero = (n: number) => (n > 0 ? n : undefined);
  return {
    pendingBookings: nonZero(data.bookings.pendingAssignment),
    inProgressInspections: nonZero(data.bookings.inProgress),
  };
}
