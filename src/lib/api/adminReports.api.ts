import { apiClient } from "./client";
import type { AdminReportMeta, ReportViewData } from "@/types/adminReport.types";

export const adminReportsApi = {
  getByBooking: (bookingId: string): Promise<AdminReportMeta> =>
    apiClient.get(`/reports/by-booking/${bookingId}`),

  getView: (reportId: string): Promise<ReportViewData> => apiClient.get(`/reports/${reportId}/view`),

  getDownloadUrl: (reportId: string): Promise<{ url: string }> =>
    apiClient.get(`/reports/${reportId}/download`),
};
