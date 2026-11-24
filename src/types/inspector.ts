// 3 of these 4 come from the source design's own statusMeta() map
// (available/busy/offline); "on_leave" is the mega-prompt's concrete
// addition — see the Phase A plan's reconciliation notes.
export type InspectorAvailability = "available" | "busy" | "offline" | "on_leave";
export type InspectorAccountStatus = "active" | "inactive" | "pending_onboarding" | "suspended";

export interface InspectorCertification {
  name: string;
  issuingAuthority: string;
  issuedAt: string;
  expiresAt: string;
  // null = no expiry tracked for this certification type.
  expiresInDays: number | null;
}

// Fields only needed inside the detail panel's Overview tab — kept off
// the base Inspector so card/list/assign-dropdown consumers (Bookings'
// useInspectors call sites) aren't forced to carry data they never read.
export interface InspectorProfileDetails {
  dob: string;
  gender: string;
  address: string;
  experienceYears: number;
  serviceRadiusKm: number;
  hourlyRate: number;
  zone: string;
  languages: string[];
  bankName: string;
  accountMasked: string;
  ifsc: string;
  upi: string;
}

// The one canonical inspector record — used both by Bookings' lightweight
// assign/reassign dropdowns (id/name/initials/phone/rating/city/jobsToday
// were the original fields) and by Inspector Management's richer
// card/list/panel views (everything added below). One shared mock pool
// means an inspector assigned to a booking is the same person with a full
// profile here, not a coincidentally different mock record.
export interface Inspector {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  rating: number;
  reviewCount: number;
  city: string;
  jobsToday: number;
  distanceKm: number;
  status: InspectorAvailability;
  accountStatus: InspectorAccountStatus;
  avatarColor: string;
  joinedAt: string;
  jobsDone: number;
  avgScore: number;
  onTimeRate: number;
  certifications: InspectorCertification[];
  nextSlotTime: string | null;
  profile: InspectorProfileDetails;
}

// Nested per-inspector resources — each fetched via its own endpoint
// (Step 5) and rendered in the detail panel's matching tab (Phase G–I).
// These are read-only derived views computed from the inspector's own
// record, not separately mutable records, so they don't need the
// globalThis store pattern the base Inspector list uses.

export type InspectorJobStatus = "completed" | "in_progress" | "cancelled";

export interface InspectorJobHistoryEntry {
  bookingNo: string;
  customer: string;
  vehicle: string;
  date: string;
  score: number | null;
  rating: number | null;
  // Added for the Jobs History tab's explicit column list (Duration,
  // Earnings) — Phase C's job generator predates that spec and didn't
  // need them yet.
  durationMin: number | null;
  earnings: number | null;
  status: InspectorJobStatus;
}

export type InspectorPayoutStatus = "paid" | "pending";

export interface InspectorPayout {
  id: string;
  payoutDate: string;
  periodFrom: string;
  periodTo: string;
  jobsCount: number;
  grossAmount: number;
  tdsAmount: number;
  netAmount: number;
  status: InspectorPayoutStatus;
  transactionId: string | null;
}

export interface InspectorMonthlyEarning {
  month: string;
  jobs: number;
  amount: number;
}

export interface InspectorEarnings {
  thisMonth: number;
  pendingPayout: number;
  lifetime: number;
  nextPayoutDate: string;
  payouts: InspectorPayout[];
  monthly: InspectorMonthlyEarning[];
}

export interface InspectorReview {
  id: string;
  customerName: string;
  rating: number;
  text: string;
  bookingNo: string;
  date: string;
  adminResponse: string | null;
}

export interface InspectorRatingBreakdownRow {
  stars: number;
  percentage: number;
  count: number;
}

export interface InspectorReviews {
  breakdown: InspectorRatingBreakdownRow[];
  reviews: InspectorReview[];
}

export type InspectorDocumentStatus = "verified" | "pending" | "rejected" | "missing";

export interface InspectorDocument {
  id: string;
  name: string;
  category: string;
  uploadedAt: string | null;
  status: InspectorDocumentStatus;
}

export interface InspectorActivityEntry {
  id: string;
  type: string;
  message: string;
  at: string;
}

export type InspectorCalendarDayStatus = "available" | "booked" | "blocked" | "holiday";

export interface InspectorCalendarDay {
  date: string;
  status: InspectorCalendarDayStatus;
}
