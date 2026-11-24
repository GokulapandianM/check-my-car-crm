// Real shape returned by GET /admin/payments — backed by check-my-car-api's
// Payment schema (populated via Razorpay order creation/verification), not
// mock data.
export type AdminPaymentStatus = "pending" | "paid" | "refunded" | "failed";

export interface AdminPayment {
  _id: string;
  booking: {
    _id: string;
    bookingId: string;
    serviceType: string;
    scheduledDate: string;
    scheduledTimeSlot: string;
  } | null;
  customer: { _id: string; fullName: string; phone: string; email: string } | null;
  amount: number;
  currency: string;
  status: AdminPaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminListPaymentsParams {
  status?: AdminPaymentStatus;
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

// GET /admin/payments/analytics
export interface AdminPaymentsAnalytics {
  collected: { count: number; amount: number };
  pending: { count: number; amount: number };
  failed: { count: number; amount: number };
  refunded: { count: number; amount: number };
}
