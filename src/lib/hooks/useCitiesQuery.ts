"use client";

import { useQuery } from "@tanstack/react-query";
import { citiesApi } from "@/lib/api/cities.api";

export function useCitiesQuery() {
  return useQuery({
    queryKey: ["cities"],
    queryFn: () => citiesApi.listCities(),
    staleTime: 5 * 60 * 1000,
  });
}
