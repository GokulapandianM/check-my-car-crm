import { apiClient } from "./client";
import type { City } from "@/types/city.types";

export const citiesApi = {
  // Chennai-only launch: the backend excludes isComingSoon cities by
  // default (same flag the customer app's booking flow relies on), so the
  // plain call already limits the City filter to the currently-launched
  // city/cities. Re-enabling a city later is a backend flag flip, not a
  // frontend change.
  listCities: (): Promise<City[]> => apiClient.get("/cities"),
};
