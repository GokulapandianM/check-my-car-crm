"use client";

import { useQuery } from "@tanstack/react-query";
import { adminStatsApi } from "@/lib/api/adminStats.api";

export function useAdminStatsQuery(options: { refetchInterval?: number } = {}) {
  return useQuery({
    queryKey: ["admin", "stats", "dashboard"],
    queryFn: () => adminStatsApi.getDashboardStats(),
    refetchInterval: options.refetchInterval,
  });
}

export function useAdminRevenueTrendQuery(days = 7) {
  return useQuery({
    queryKey: ["admin", "stats", "revenue-trend", days],
    queryFn: () => adminStatsApi.getRevenueTrend(days),
  });
}

export function useAdminTopCitiesQuery() {
  return useQuery({
    queryKey: ["admin", "stats", "cities"],
    queryFn: () => adminStatsApi.getTopCities(),
  });
}
