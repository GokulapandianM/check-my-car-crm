"use client";

import { useQuery } from "@tanstack/react-query";
import { adminUsersApi } from "@/lib/api/adminUsers.api";

export interface InspectorQueryExtra {
  search?: string;
  status?: "active" | "inactive";
}

export function useAdminInspectorsQuery(limit = 5, extra: InspectorQueryExtra = {}) {
  return useQuery({
    queryKey: ["admin", "users", { role: "inspector", limit, ...extra }],
    queryFn: () => adminUsersApi.listUsers({ role: "inspector", limit, ...extra }),
  });
}
