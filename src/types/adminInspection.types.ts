import type { AdminBooking, AdminBookingStatus, AdminServiceType } from "./adminBooking.types";

// Real shape returned by GET /admin/inspections — a left-join of every
// inspection-relevant booking (assigned/in_progress/review/completed)
// against its Inspection document, which may not exist yet (inspector
// hasn't opened the checklist) or may still be in progress (not scored).
export type AdminInspectionRating = "excellent" | "good" | "fair" | "poor" | "critical";
export type AdminInspectionVerdict = "recommended" | "recommended_with_conditions" | "not_recommended";
export type AdminInspectionStatus = "scheduled" | "in_progress" | "completed" | "cancelled";

export interface AdminInspectionListEntry {
  booking: AdminBooking;
  inspection: {
    id: string;
    status: AdminInspectionStatus;
    startedAt?: string;
    completedAt?: string;
    overallScore: number | null;
    rating: AdminInspectionRating | null;
    verdict: AdminInspectionVerdict | null;
  } | null;
}

export interface AdminListInspectionsParams {
  status?: AdminBookingStatus;
  inspectorId?: string;
  cityId?: string;
  serviceType?: AdminServiceType;
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface AdminInspectionsPaginatedResponse {
  data: AdminInspectionListEntry[];
  total: number;
  page: number;
  limit: number;
}

// GET /admin/inspections/analytics
export interface AdminInspectionsAnalytics {
  notStarted: number;
  inProgress: number;
  pendingReview: number;
  submittedToday: number;
}
