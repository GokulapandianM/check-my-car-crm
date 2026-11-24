import { apiClient } from "./client";
import type {
  AdminInspectionsAnalytics,
  AdminInspectionsPaginatedResponse,
  AdminListInspectionsParams,
} from "@/types/adminInspection.types";

export const adminInspectionsApi = {
  listInspections: (
    params?: AdminListInspectionsParams
  ): Promise<AdminInspectionsPaginatedResponse> => apiClient.get("/admin/inspections", { params }),

  getAnalytics: (): Promise<AdminInspectionsAnalytics> => apiClient.get("/admin/inspections/analytics"),
};
