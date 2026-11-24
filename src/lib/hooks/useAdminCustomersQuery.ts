"use client";

import { useQuery } from "@tanstack/react-query";
import { adminUsersApi } from "@/lib/api/adminUsers.api";

export interface CustomerQueryParams {
  search?: string;
  status?: "active" | "inactive";
  limit?: number;
}

export function useAdminCustomersQuery(params: CustomerQueryParams) {
  return useQuery({
    queryKey: ["admin", "users", { role: "customer", ...params }],
    queryFn: () => adminUsersApi.listUsers({ role: "customer", ...params }),
  });
}
