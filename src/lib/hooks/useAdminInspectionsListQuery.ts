"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { adminInspectionsApi } from "@/lib/api/adminInspections.api";
import type { AdminListInspectionsParams } from "@/types/adminInspection.types";

export function useAdminInspectionsListQuery(params: AdminListInspectionsParams) {
  return useQuery({
    queryKey: ["admin", "inspections", "list", params],
    queryFn: () => adminInspectionsApi.listInspections(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminInspectionsAnalyticsQuery() {
  return useQuery({
    queryKey: ["admin", "inspections", "analytics"],
    queryFn: () => adminInspectionsApi.getAnalytics(),
  });
}
