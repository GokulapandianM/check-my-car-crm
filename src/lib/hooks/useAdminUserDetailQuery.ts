"use client";

import { useQuery } from "@tanstack/react-query";
import { adminUsersApi } from "@/lib/api/adminUsers.api";

export function useAdminUserDetailQuery(id: string | null) {
  return useQuery({
    queryKey: ["admin", "users", "detail", id],
    queryFn: () => adminUsersApi.getUserById(id as string),
    enabled: Boolean(id),
  });
}
