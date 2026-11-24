"use client";

import { useQuery } from "@tanstack/react-query";
import { adminUsersApi } from "@/lib/api/adminUsers.api";

export function useAdminCustomerVehiclesQuery(customerId: string | null) {
  return useQuery({
    queryKey: ["admin", "users", "vehicles", customerId],
    queryFn: () => adminUsersApi.getVehicles(customerId as string),
    enabled: Boolean(customerId),
  });
}
