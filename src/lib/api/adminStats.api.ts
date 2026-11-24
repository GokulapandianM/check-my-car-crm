import { apiClient } from "./client";
import type { AdminDashboardStats, RevenueTrendPoint, TopCity } from "@/types/admin.types";

export const adminStatsApi = {
  getDashboardStats: (): Promise<AdminDashboardStats> => apiClient.get("/admin/stats/dashboard"),

  getRevenueTrend: (days = 7): Promise<RevenueTrendPoint[]> =>
    apiClient.get("/admin/stats/revenue-trend", { params: { days } }),

  getTopCities: (): Promise<TopCity[]> => apiClient.get("/admin/stats/cities"),
};
