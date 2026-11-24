import { cn } from "@/lib/utils/cn";

export type StatusBadgeVariant =
  | "booking"
  | "service"
  | "payment"
  | "availability"
  | "accountStatus"
  | "document"
  | "rating"
  | "verdict";

export interface StatusBadgeProps {
  status: string;
  variant?: StatusBadgeVariant;
  label?: string;
  className?: string;
}

interface StatusStyle {
  color: string;
  bg: string;
  label?: string;
}

// Hex values taken directly from the source design's own `statusBadge()`
// and `serviceBadge()` methods — note `assigned` is cyan there, not
// purple as a looser paraphrase might suggest, and `review` (purple) is
// a real status the source defines a color for but never actually
// generates a row with (fixed in the Phase E mock generator).
const BOOKING_STYLES: Record<string, StatusStyle> = {
  pending: { color: "#B45309", bg: "#FEF3C7", label: "Pending" },
  confirmed: { color: "#1D4ED8", bg: "#DBEAFE", label: "Confirmed" },
  assigned: { color: "#0E7490", bg: "#CFFAFE", label: "Assigned" },
  // Both spellings map to the same style: "inprogress" is the still-mock
  // Bookings page's key, "in_progress" is the real backend's — drop the
  // first once that page is integrated in its own phase.
  inprogress: { color: "#15803D", bg: "#DCFCE7", label: "In Progress" },
  in_progress: { color: "#15803D", bg: "#DCFCE7", label: "In Progress" },
  review: { color: "#6D28D9", bg: "#EDE9FE", label: "Review" },
  completed: { color: "#4B5563", bg: "#F3F4F6", label: "Completed" },
  cancelled: { color: "#B91C1C", bg: "#FEE2E2", label: "Cancelled" },
};

const SERVICE_STYLES: Record<string, StatusStyle> = {
  // Both spellings map to the same style: "usedcar" is the still-mock
  // Bookings page's key, "used_car" is the real backend's.
  usedcar: { color: "#B45309", bg: "#FEF3C7", label: "Used Car" },
  used_car: { color: "#B45309", bg: "#FEF3C7", label: "Used Car" },
  pdi: { color: "#1D4ED8", bg: "#DBEAFE", label: "New Car PDI" },
  obd: { color: "#15803D", bg: "#DCFCE7", label: "OBD Scan" },
  fleet: { color: "#6D28D9", bg: "#EDE9FE", label: "Fleet" },
};

// Not in source's statusBadge map at all — source only ever shows
// "Refunded" as a derived payStatus string, never a real booking status.
// This variant exists so `refunded` (and paid/failed) can be colored
// without forcing them into the booking-status enum where they don't
// semantically belong (Payment card in the detail panel uses this).
const PAYMENT_STYLES: Record<string, StatusStyle> = {
  paid: { color: "#16A34A", bg: "#DCFCE7", label: "Paid" },
  pending: { color: "#D97706", bg: "#FEF3C7", label: "Pending" },
  refunded: { color: "#BE123C", bg: "#FFE4E6", label: "Refunded" },
  failed: { color: "#B91C1C", bg: "#FEE2E2", label: "Failed" },
};

// available/busy/offline colors are source's own statusMeta() values
// (Inspector Management design); on_leave is the mega-prompt's addition
// with no source equivalent — reusing the booking-cancelled red.
const AVAILABILITY_STYLES: Record<string, StatusStyle> = {
  available: { color: "#16A34A", bg: "#DCFCE7", label: "Available" },
  busy: { color: "#D97706", bg: "#FEF3C7", label: "Busy" },
  offline: { color: "#9CA3AF", bg: "#F3F4F6", label: "Offline" },
  on_leave: { color: "#DC2626", bg: "#FEE2E2", label: "On Leave" },
};

// Inspector account lifecycle — not present in source at all (its own
// profile page only shows availability, never an account-status field);
// added for Inspector Management's list-view Status column and the
// future detail-panel status toggle.
const ACCOUNT_STATUS_STYLES: Record<string, StatusStyle> = {
  active: { color: "#16A34A", bg: "#DCFCE7", label: "Active" },
  inactive: { color: "#6B7280", bg: "#F3F4F6", label: "Inactive" },
  pending_onboarding: { color: "#D97706", bg: "#FEF3C7", label: "Pending Onboarding" },
  suspended: { color: "#DC2626", bg: "#FEE2E2", label: "Suspended" },
};

// Verification status for uploaded inspector documents — "missing" reuses
// primary red (source's own treatment for a missing-doc slot), distinct
// from "rejected"'s harder red, so a missing upload reads as "needs
// action" rather than "something went wrong".
const DOCUMENT_STYLES: Record<string, StatusStyle> = {
  verified: { color: "#16A34A", bg: "#DCFCE7", label: "Verified" },
  pending: { color: "#D97706", bg: "#FEF3C7", label: "Pending" },
  rejected: { color: "#DC2626", bg: "#FEE2E2", label: "Rejected" },
  missing: { color: "#E8333A", bg: "#FFE4E5", label: "Missing" },
};

// Inspection rating (check-my-car-api's InspectionRating) — "critical" is
// a real 5th tier the backend produces that the customer app's own badge
// collapses into "poor" visually; the CRM's admin audience gets to see it
// distinctly instead, since telling "bad" apart from "worst" matters more
// for a reviewer deciding whether to approve a report.
const RATING_STYLES: Record<string, StatusStyle> = {
  excellent: { color: "#16A34A", bg: "#DCFCE7", label: "Excellent" },
  good: { color: "#16A34A", bg: "#DCFCE7", label: "Good" },
  fair: { color: "#D97706", bg: "#FEF3C7", label: "Fair" },
  poor: { color: "#DC2626", bg: "#FEE2E2", label: "Poor" },
  critical: { color: "#B91C1C", bg: "#FEE2E2", label: "Critical" },
};

// Inspection verdict (check-my-car-api's InspectionVerdict) — the
// purchase recommendation, distinct from the rating above.
const VERDICT_STYLES: Record<string, StatusStyle> = {
  recommended: { color: "#16A34A", bg: "#DCFCE7", label: "Recommended" },
  recommended_with_conditions: {
    color: "#D97706",
    bg: "#FEF3C7",
    label: "Recommended with Conditions",
  },
  not_recommended: { color: "#B91C1C", bg: "#FEE2E2", label: "Not Recommended" },
};

const STYLE_MAP: Record<StatusBadgeVariant, Record<string, StatusStyle>> = {
  booking: BOOKING_STYLES,
  service: SERVICE_STYLES,
  payment: PAYMENT_STYLES,
  availability: AVAILABILITY_STYLES,
  accountStatus: ACCOUNT_STATUS_STYLES,
  document: DOCUMENT_STYLES,
  rating: RATING_STYLES,
  verdict: VERDICT_STYLES,
};

/** Reusable status pill — `variant` selects the color/label map, `status` is the raw key within it. `label` overrides the map's default label text. */
export function StatusBadge({ status, variant = "booking", label, className }: StatusBadgeProps) {
  const map = STYLE_MAP[variant];
  const style = map[status] ?? map[Object.keys(map)[0]];

  return (
    <span
      className={cn(
        "inline-block whitespace-nowrap rounded-md px-[9px] py-[3px] text-[11px] font-semibold",
        className
      )}
      style={{ color: style.color, background: style.bg }}
    >
      {label ?? style.label ?? status}
    </span>
  );
}
