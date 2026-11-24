"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { adminPaymentsApi } from "@/lib/api/adminPayments.api";
import type { AdminListPaymentsParams } from "@/types/adminPayment.types";

export function useAdminPaymentsListQuery(params: AdminListPaymentsParams) {
  return useQuery({
    queryKey: ["admin", "payments", "list", params],
    queryFn: () => adminPaymentsApi.listPayments(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminPaymentsAnalyticsQuery() {
  return useQuery({
    queryKey: ["admin", "payments", "analytics"],
    queryFn: () => adminPaymentsApi.getAnalytics(),
  });
}
