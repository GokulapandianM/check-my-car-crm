"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { DetailPanel } from "@/components/common/DetailPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState } from "@/components/common/ErrorState";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { downloadFile } from "@/lib/utils/downloadFile";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAdminBookingQuery } from "@/lib/hooks/useAdminBookingQuery";
import { useAdminUserDetailQuery } from "@/lib/hooks/useAdminUserDetailQuery";
import { useAdminInspectorsQuery } from "@/lib/hooks/useAdminInspectorsQuery";
import {
  useAssignInspectorMutation,
  useCancelBookingMutation,
  useUpdateAdminNotesMutation,
} from "@/lib/hooks/useAdminBookingMutations";
import { CancelBookingDialog } from "@/components/bookings/CancelBookingDialog";
import { formatINR } from "@/lib/utils/currency";
import type { AdminBooking, AdminBookingStatus } from "@/types/adminBooking.types";

export interface BookingDetailPanelProps {
  bookingId: string | null;
  onClose: () => void;
}

// Mirrors the customer dashboard's own BookingStatusTimeline — same 6-step
// ladder, no fabricated per-step timestamps (the backend only records
// createdAt/updatedAt on the booking itself, not a per-step event history).
const TIMELINE_STEPS = ["Booking Placed", "Confirmed", "Inspector Assigned", "In Progress", "Under Review", "Completed"];
const STATUS_RANK: Record<AdminBookingStatus, number> = {
  pending: 0,
  confirmed: 1,
  assigned: 2,
  in_progress: 3,
  review: 4,
  completed: 5,
  cancelled: -1,
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">{children}</div>
  );
}

function initials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?"
  );
}

function formatSchedule(date: string, slot: string): string {
  return `${format(new Date(date), "d MMM yyyy")}, ${slot}`;
}

function VehicleGrid({ booking }: { booking: AdminBooking }) {
  const rows: [string, string][] = [
    ["Make", booking.vehicle.brandId.name],
    ["Model", booking.vehicle.modelId.name],
    ["Year", String(booking.vehicle.year)],
    ["Fuel", booking.vehicle.fuelType],
    ["Transmission", booking.vehicle.transmissionType],
    ["Registration", booking.vehicle.registrationNumber ?? "—"],
  ];
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
      {rows.map(([label, value]) => (
        <div key={label}>
          <div className="text-[11px] text-muted-foreground">{label}</div>
          <div className="mt-0.5 text-[13px] font-semibold capitalize text-foreground">{value}</div>
        </div>
      ))}
    </div>
  );
}

// No availability/rating/jobs-today tracking exists on inspector accounts
// (established in the Dashboard phase) — this lists every real inspector,
// not a filtered "available now" set, and shows no rating.
function InspectorAssignmentSection({ booking }: { booking: AdminBooking }) {
  const [reassigning, setReassigning] = useState(false);
  const [selectedInspectorId, setSelectedInspectorId] = useState("");
  const { data: inspectorsData } = useAdminInspectorsQuery(100);
  const assignInspector = useAssignInspectorMutation();

  function handleAssign() {
    if (!selectedInspectorId) return;
    assignInspector.mutate(
      { bookingId: booking._id, inspectorId: selectedInspectorId },
      { onSuccess: () => { setReassigning(false); setSelectedInspectorId(""); } }
    );
  }

  const isTerminal = booking.status === "completed" || booking.status === "cancelled";

  if (booking.inspector && !reassigning) {
    return (
      <div className="flex items-center gap-3 rounded-[10px] border border-border bg-background p-3">
        <div className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-gray-200 text-[13px] font-bold text-[#374151]">
          {initials(booking.inspector.fullName)}
        </div>
        <div className="flex-1">
          <div className="text-[13.5px] font-bold text-foreground">{booking.inspector.fullName}</div>
          <div className="text-[12px] text-muted-foreground">{booking.inspector.phone}</div>
        </div>
        {!isTerminal && (
          <button type="button" onClick={() => setReassigning(true)} className="text-[12.5px] font-semibold text-primary hover:underline">
            Reassign
          </button>
        )}
      </div>
    );
  }

  // The backend rejects assigning an inspector to a completed/cancelled
  // booking (assertNotTerminal) — don't show an assign form that would
  // just error when submitted.
  if (!booking.inspector && isTerminal) {
    return (
      <div className="rounded-[10px] border border-border bg-background px-3.5 py-3 text-[12.5px] text-muted-foreground">
        This booking was {booking.status} without an inspector ever being assigned.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {!booking.inspector && (
        <div className="rounded-[10px] border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-3 text-[12.5px] font-medium text-[#92400E]">
          This booking doesn&apos;t have an inspector assigned yet.
        </div>
      )}
      <Select value={selectedInspectorId} onValueChange={setSelectedInspectorId}>
        <SelectTrigger className="h-10 rounded-[9px] text-[13px]">
          <SelectValue placeholder="Select an inspector" />
        </SelectTrigger>
        <SelectContent>
          {(inspectorsData?.data ?? []).map((insp) => (
            <SelectItem key={insp._id} value={insp._id}>
              {insp.fullName}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex gap-2.5">
        <Button
          type="button"
          onClick={handleAssign}
          disabled={!selectedInspectorId || assignInspector.isPending}
          className="h-10 flex-1 rounded-[10px] text-[13px]"
        >
          {booking.inspector ? "Confirm Reassignment" : "Assign Inspector"}
        </Button>
        {booking.inspector && (
          <Button
            type="button"
            variant="outline"
            onClick={() => { setReassigning(false); setSelectedInspectorId(""); }}
            className="h-10 rounded-[10px] text-[13px]"
          >
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}

function TimelineSection({ booking }: { booking: AdminBooking }) {
  if (booking.status === "cancelled") {
    return (
      <div className="rounded-[10px] border border-[#FECACA] bg-[#FFF5F5] p-3.5">
        <div className="text-[13px] font-bold text-primary">
          Cancelled{booking.cancelledAt ? ` on ${format(new Date(booking.cancelledAt), "d MMM yyyy, h:mm a")}` : ""}
        </div>
        {booking.cancellationReason && (
          <div className="mt-1 text-[12.5px] text-muted-foreground">{booking.cancellationReason}</div>
        )}
        {booking.refundEligible !== null && (
          <div className="mt-1.5 text-[12.5px] text-muted-foreground">
            {booking.refundEligible ? "Fully refundable" : "20% cancellation fee applied"} ·{" "}
            {formatINR(booking.refundAmount ?? 0)} refund
          </div>
        )}
      </div>
    );
  }

  const reached = STATUS_RANK[booking.status];
  return (
    <div>
      {TIMELINE_STEPS.map((label, i) => {
        const done = i <= reached;
        const isLast = i === TIMELINE_STEPS.length - 1;
        const isCurrent = i === reached;
        return (
          <div key={label} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-[10px] text-white"
                style={{ background: done ? "#E8333A" : "#fff", borderColor: done ? "#E8333A" : "#D1D5DB" }}
              >
                {done && "✓"}
              </div>
              {!isLast && <div className="min-h-[14px] w-0.5 flex-1" style={{ background: i < reached ? "#E8333A" : "#E5E7EB" }} />}
            </div>
            <div className="pb-3">
              <div className="text-[13px] font-semibold" style={{ color: done ? "#111827" : "#9CA3AF" }}>
                {label}
              </div>
              {i === 0 && (
                <div className="text-[11px] text-muted-foreground">{format(new Date(booking.createdAt), "d MMM, h:mm a")}</div>
              )}
              {isCurrent && i !== 0 && (
                <div className="text-[11px] text-muted-foreground">
                  Last updated {format(new Date(booking.updatedAt), "d MMM, h:mm a")}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Only offered once money has actually moved (paid, or paid then refunded)
// — a receipt for an unpaid booking would be meaningless.
function DownloadReceiptButton({ booking }: { booking: AdminBooking }) {
  const [busy, setBusy] = useState(false);
  if (booking.paymentStatus !== "paid" && booking.paymentStatus !== "refunded") return null;

  async function handleDownload() {
    setBusy(true);
    try {
      await downloadFile(`/admin/payments/bookings/${booking._id}/receipt`, `Receipt-${booking.bookingId}.pdf`);
    } catch {
      toast.error("Couldn't download the receipt. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="h-10 rounded-[10px] text-[13px]"
      disabled={busy}
      onClick={() => void handleDownload()}
    >
      {busy ? "Preparing…" : "Download Receipt"}
    </Button>
  );
}

// Opens a WhatsApp chat with the customer (WhatsApp Web on desktop, the
// app on phones) with a booking message pre-typed for the admin to edit
// and send — no WhatsApp Business API needed.
function whatsAppLink(booking: AdminBooking): string {
  const digits = booking.customer.phone.replace(/\D/g, "");
  const phone = digits.length === 10 ? `91${digits}` : digits;
  const message =
    `Hi ${booking.customer.fullName}, this is Check My Car regarding your booking ${booking.bookingId} ` +
    `on ${formatSchedule(booking.scheduledDate, booking.scheduledTimeSlot)}.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function NotesSection({ booking }: { booking: AdminBooking }) {
  const [text, setText] = useState(booking.adminNotes ?? "");
  useEffect(() => setText(booking.adminNotes ?? ""), [booking._id, booking.adminNotes]);
  const updateNotes = useUpdateAdminNotesMutation();

  function handleSave() {
    updateNotes.mutate({ bookingId: booking._id, adminNotes: text.trim() });
  }

  return (
    <div>
      <SectionLabel>Admin Note</SectionLabel>
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add an internal note…"
        className="min-h-[72px] rounded-[10px] text-[13px]"
      />
      <Button
        type="button"
        onClick={handleSave}
        disabled={text.trim() === (booking.adminNotes ?? "") || updateNotes.isPending}
        className="mt-2 h-9 rounded-[9px] bg-charcoal text-[13px] hover:bg-charcoal/90"
      >
        {updateNotes.isPending ? "Saving…" : "Save Note"}
      </Button>
    </div>
  );
}

export function BookingDetailPanel({ bookingId, onClose }: BookingDetailPanelProps) {
  const { data: booking, isLoading, isError, refetch } = useAdminBookingQuery(bookingId);
  const { data: customerDetail } = useAdminUserDetailQuery(booking?.customer._id ?? null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const cancelBooking = useCancelBookingMutation();

  function handleConfirmCancel(reason: string) {
    if (!booking) return;
    cancelBooking.mutate(
      { bookingId: booking._id, reason: reason || undefined },
      { onSuccess: () => setCancelOpen(false) }
    );
  }

  return (
    <DetailPanel
      isOpen={Boolean(bookingId)}
      onClose={onClose}
      title={
        booking && (
          <>
            <span className="font-heading text-lg font-bold text-primary">{booking.bookingId}</span>
            <StatusBadge variant="booking" status={booking.status} />
          </>
        )
      }
    >
      {isError ? (
        <ErrorState title="Couldn't load this booking" onRetry={() => void refetch()} />
      ) : isLoading || !booking ? (
        <div className="py-16 text-center text-[13.5px] text-muted-foreground">Loading booking…</div>
      ) : (
        <div className="flex flex-col gap-[22px]">
          <div>
            <SectionLabel>Customer</SectionLabel>
            <div className="flex items-center gap-3">
              <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-[#b91c25] text-[15px] font-bold text-white">
                {initials(booking.customer.fullName)}
              </div>
              <div>
                <div className="text-[15px] font-bold text-foreground">{booking.customer.fullName}</div>
                <div className="mt-0.5 text-[12.5px] text-muted-foreground">
                  {booking.customer.phone} · {booking.customer.email}
                </div>
                {customerDetail && (
                  <div className="mt-[3px] text-[11.5px] text-muted-foreground/80">
                    Member since {format(new Date(customerDetail.user.createdAt), "MMM yyyy")} ·{" "}
                    {customerDetail.bookingsCount} bookings
                  </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <SectionLabel>Vehicle</SectionLabel>
            <VehicleGrid booking={booking} />
          </div>

          <div>
            <SectionLabel>Inspection Details</SectionLabel>
            <div className="mb-3 flex items-center gap-3">
              <StatusBadge variant="service" status={booking.serviceType} />
              {booking.seatingCapacity ? (
                <span className="rounded-md bg-[#F3F4F6] px-[9px] py-[3px] text-[11px] font-semibold text-[#374151]">
                  {booking.seatingCapacity} Seater
                </span>
              ) : (
                booking.packageTier && (
                  <span className="rounded-md bg-[#F3F4F6] px-[9px] py-[3px] text-[11px] font-semibold capitalize text-[#374151]">
                    {booking.packageTier}
                  </span>
                )
              )}
              <span className="text-[13px] font-semibold text-[#374151]">
                {formatSchedule(booking.scheduledDate, booking.scheduledTimeSlot)}
              </span>
            </div>
            <div className="text-[12.5px] text-muted-foreground">{booking.address}</div>
          </div>

          <div>
            <SectionLabel>Inspector Assignment</SectionLabel>
            <InspectorAssignmentSection booking={booking} />
          </div>

          <div>
            <SectionLabel>Payment</SectionLabel>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              <div>
                <div className="text-[11px] text-muted-foreground">Base Price</div>
                <div className="mt-0.5 text-[13px] font-semibold text-foreground">{formatINR(booking.basePrice)}</div>
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">GST</div>
                <div className="mt-0.5 text-[13px] font-semibold text-foreground">{formatINR(booking.gstAmount)}</div>
              </div>
              {booking.discountAmount > 0 && (
                <div>
                  <div className="text-[11px] text-muted-foreground">Discount</div>
                  <div className="mt-0.5 text-[13px] font-semibold text-foreground">
                    −{formatINR(booking.discountAmount)}
                  </div>
                </div>
              )}
              <div>
                <div className="text-[11px] text-muted-foreground">Total Amount</div>
                <div className="mt-0.5 text-[15px] font-bold text-foreground">{formatINR(booking.amount)}</div>
              </div>
              <div>
                <div className="text-[11px] text-muted-foreground">Payment Status</div>
                <div className="mt-0.5">
                  <StatusBadge variant="payment" status={booking.paymentStatus} />
                </div>
              </div>
            </div>
          </div>

          <div>
            <SectionLabel>Timeline</SectionLabel>
            <TimelineSection booking={booking} />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Button asChild variant="outline" className="h-10 rounded-[10px] text-[13px]">
              <a href={whatsAppLink(booking)} target="_blank" rel="noopener noreferrer">
                Send WhatsApp
              </a>
            </Button>
            <DownloadReceiptButton booking={booking} />
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-[10px] border-[#FECACA] text-[13px] text-primary hover:bg-primary hover:text-white"
              disabled={booking.status === "cancelled" || booking.status === "completed"}
              onClick={() => setCancelOpen(true)}
            >
              {booking.status === "cancelled" ? "Booking Cancelled" : "Cancel Booking"}
            </Button>
          </div>

          <NotesSection booking={booking} />
        </div>
      )}
      {booking && (
        <CancelBookingDialog
          open={cancelOpen}
          onOpenChange={setCancelOpen}
          title={`Cancel booking ${booking.bookingId}?`}
          description="This will cancel the booking and compute a refund based on the 24-hour free-cancellation policy."
          isPending={cancelBooking.isPending}
          onConfirm={handleConfirmCancel}
        />
      )}
    </DetailPanel>
  );
}
