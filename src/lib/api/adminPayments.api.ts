import { apiClient } from "./client";
import type { AdminPaginatedResponse } from "@/types/admin.types";
import type {
  AdminListPaymentsParams,
  AdminPayment,
  AdminPaymentsAnalytics,
} from "@/types/adminPayment.types";

export const adminPaymentsApi = {
  listPayments: (
    params?: AdminListPaymentsParams
  ): Promise<AdminPaginatedResponse<AdminPayment>> => apiClient.get("/admin/payments", { params }),

  getAnalytics: (): Promise<AdminPaymentsAnalytics> => apiClient.get("/admin/payments/analytics"),
};
