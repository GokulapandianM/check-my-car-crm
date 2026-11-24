import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/mockClient";

interface BanksResponse {
  success: true;
  banks: string[];
}

export function useBanks() {
  return useQuery({
    queryKey: ["banks"],
    queryFn: () => apiFetch<BanksResponse>("/api/banks"),
    staleTime: Infinity,
  });
}
