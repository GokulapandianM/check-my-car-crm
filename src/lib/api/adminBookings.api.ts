import { apiClient } from "./client";
import type { AdminPaginatedResponse } from "@/types/admin.types";
import type {
  AdminBooking,
  AdminBookingsAnalytics,
  AdminBookingStatus,
  AdminListBookingsParams,
  BulkActionResult,
} from "@/types/adminBooking.types";

export const adminBookingsApi = {
  listBookings: (
    params?: AdminListBookingsParams
  ): Promise<AdminPaginatedResponse<AdminBooking>> => apiClient.get("/admin/bookings", { params }),

  getAnalytics: (): Promise<AdminBookingsAnalytics> => apiClient.get("/admin/bookings/analytics"),

  getById: (id: string): Promise<AdminBooking> => apiClient.get(`/admin/bookings/${id}`),

  assignInspector: (id: string, inspectorId: string): Promise<AdminBooking> =>
    apiClient.patch(`/admin/bookings/${id}/assign-inspector`, { inspectorId }),

  updateNotes: (id: string, adminNotes: string): Promise<AdminBooking> =>
    apiClient.patch(`/admin/bookings/${id}/notes`, { adminNotes }),

  // Cancellation is just a status update — the backend computes the
  // refund (24hr-free / 20%-fee policy) as a side effect of this call,
  // there's no separate cancel-specific route.
  cancelBooking: (id: string, reason?: string): Promise<AdminBooking> =>
    apiClient.patch(`/admin/bookings/${id}/status`, { status: "cancelled", adminNotes: reason }),

  updateStatus: (id: string, status: AdminBookingStatus, adminNotes?: string): Promise<AdminBooking> =>
    apiClient.patch(`/admin/bookings/${id}/status`, { status, adminNotes }),

  bulkAssignInspector: (bookingIds: string[], inspectorId: string): Promise<BulkActionResult> =>
    apiClient.post("/admin/bookings/bulk/assign-inspector", { bookingIds, inspectorId }),

  bulkCancel: (bookingIds: string[], reason?: string): Promise<BulkActionResult> =>
    apiClient.post("/admin/bookings/bulk/cancel", { bookingIds, reason }),
};
