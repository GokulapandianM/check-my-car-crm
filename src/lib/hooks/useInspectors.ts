import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/mockClient";
import type { Inspector } from "@/types/inspector";

export interface InspectorsQueryFilters {
  available?: boolean;
  city?: string;
  status?: string;
  accountStatus?: string;
  minRating?: number;
  certification?: string;
  search?: string;
  sort?: "newest" | "rating" | "jobs" | "az" | "recent";
}

interface InspectorsResponse {
  success: true;
  inspectors: Inspector[];
  total: number;
}

function buildQueryString(filters: InspectorsQueryFilters): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === "" || value === null) return;
    if (key === "available" && !value) return;
    params.set(key, String(value));
  });
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function useInspectors(filters: InspectorsQueryFilters = {}) {
  return useQuery({
    queryKey: ["inspectors", filters],
    queryFn: () => apiFetch<InspectorsResponse>(`/api/inspectors${buildQueryString(filters)}`),
    placeholderData: (previousData) => previousData,
  });
}
