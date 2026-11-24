import type { UserRole } from "./auth.types";

// GET /admin/stats/dashboard. "Revenue" means the amount of non-cancelled
// bookings, not money actually collected — there's no payment gateway
// wired up on the backend yet, so gating on a real "paid" status would
// make every number read as zero. inspectors.activeToday/pendingOnboarding
// and an avgRating figure were in the original design but have no real
// backing data on the backend (no presence tracking, no rating system) —
// they're intentionally not part of this type.
export interface AdminDashboardStats {
  bookings: {
    today: number;
    yesterday: number;
    pendingAssignment: number;
    inProgress: number;
    completedToday: number;
  };
  revenue: {
    today: number;
    yesterday: number;
    monthToDate: number;
    monthToDatePercentChange: number | null;
  };
  inspectors: {
    total: number;
  };
  customers: {
    totalRegistered: number;
    newToday: number;
    activeCustomers: number;
  };
}

export interface RevenueTrendPoint {
  date: string;
  bookings: number;
  revenue: number;
}

export interface TopCity {
  cityId: string;
  name: string;
  bookings: number;
  revenue: number;
}

// GET /admin/users — same User shape as the customer app's AuthUser,
// password field excluded server-side. totalBookings/lastBookingAt are
// only present when role=customer was requested (the backend computes
// them via an aggregation scoped to that role) — absent for inspectors.
export interface AdminUser {
  _id: string;
  email: string;
  phone: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  adminNotes?: string;
  address?: { line1?: string; line2?: string; city?: string; state?: string; pincode?: string };
  totalBookings?: number;
  lastBookingAt?: string | null;
}

export interface AdminListUsersParams {
  role?: UserRole;
  status?: "active" | "inactive";
  search?: string;
  page?: number;
  limit?: number;
}

export interface AdminPaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// GET /admin/users/:id
export interface AdminUserDetail {
  user: AdminUser;
  bookingsCount: number;
  reportsCount: number;
}

// GET /admin/users/:id/vehicles
export interface AdminVehicle {
  _id: string;
  brandId: { _id: string; name: string; slug: string };
  modelId: { _id: string; name: string; slug: string; category: string };
  year: number;
  fuelType: string;
  transmissionType: string;
  registrationNumber?: string;
  createdAt: string;
}
