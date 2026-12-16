// Real shape returned by GET /admin/bookings — distinct from the mock
// Booking type in booking.ts (different field names/casing: in_progress
// vs inprogress, used_car vs usedcar) which still backs the not-yet-
// integrated Bookings Management page until its own phase lands.
export type AdminBookingStatus =
  | "pending"
  | "confirmed"
  | "assigned"
  | "in_progress"
  | "review"
  | "completed"
  | "cancelled";

export type AdminServiceType = "used_car" | "pdi" | "obd" | "fleet";
export type AdminPaymentStatus = "pending" | "paid" | "refunded" | "failed";
export type AdminPackageTier = "standard" | "comprehensive";

export interface AdminBooking {
  _id: string;
  bookingId: string;
  customer: { _id: string; fullName: string; email: string; phone: string };
  vehicle: {
    _id: string;
    brandId: { _id: string; name: string; slug: string };
    modelId: { _id: string; name: string; slug: string; category: string };
    year: number;
    fuelType: string;
    transmissionType: string;
    registrationNumber?: string;
  };
  inspector: { _id: string; fullName: string; email: string; phone: string } | null;
  serviceType: AdminServiceType;
  // Only set for serviceType "used_car" — its only price points are
  // per-tier (see check-my-car-api's PACKAGE_PRICES).
  packageTier: AdminPackageTier | null;
  // Car size the price was based on (used car / PDI); null on older bookings.
  seatingCapacity?: 5 | 7 | null;
  status: AdminBookingStatus;
  scheduledDate: string;
  scheduledTimeSlot: string;
  address: string;
  cityId: { _id: string; name: string; slug: string; state: string };
  basePrice: number;
  discountAmount: number;
  gstAmount: number;
  amount: number;
  paymentStatus: AdminPaymentStatus;
  adminNotes?: string;
  cancelledAt: string | null;
  cancellationReason?: string;
  refundEligible: boolean | null;
  refundAmount: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminListBookingsParams {
  status?: AdminBookingStatus;
  serviceType?: AdminServiceType;
  cityId?: string;
  inspectorId?: string;
  customerId?: string;
  from?: string;
  to?: string;
  search?: string;
  page?: number;
  limit?: number;
}

// GET /admin/bookings/analytics
export interface AdminBookingsAnalytics {
  totalBookings: number;
  totalRevenue: number;
  byStatus: Partial<Record<AdminBookingStatus, number>>;
  byServiceType: Partial<Record<AdminServiceType, { count: number; revenue: number }>>;
}

// POST /admin/bookings/bulk/assign-inspector, POST /admin/bookings/bulk/cancel
// — each booking is processed independently, so a bulk call can partially
// succeed; this isn't all-or-nothing.
export interface BulkActionResult {
  succeeded: string[];
  failed: { bookingId: string; message: string }[];
}
