"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { DetailPanel } from "@/components/common/DetailPanel";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState } from "@/components/common/ErrorState";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AccountStatusDialog } from "./AccountStatusDialog";
import { useAdminUserDetailQuery } from "@/lib/hooks/useAdminUserDetailQuery";
import { useAdminBookingsListQuery } from "@/lib/hooks/useAdminBookingsListQuery";
import { useAdminCustomerVehiclesQuery } from "@/lib/hooks/useAdminCustomerVehiclesQuery";
import { useUpdateCustomerNotesMutation, useUpdateCustomerStatusMutation } from "@/lib/hooks/useAdminCustomerMutations";
import { formatINR } from "@/lib/utils/currency";
import type { AdminUser } from "@/types/admin.types";

export interface CustomerDetailPanelProps {
  customerId: string | null;
  onClose: () => void;
}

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

function cosmeticToast(action: string) {
  toast(`${action} isn't available yet.`, { icon: "ℹ️" });
}

function NotesSection({ customer }: { customer: AdminUser }) {
  const [text, setText] = useState(customer.adminNotes ?? "");
  useEffect(() => setText(customer.adminNotes ?? ""), [customer._id, customer.adminNotes]);
  const updateNotes = useUpdateCustomerNotesMutation();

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
        onClick={() => updateNotes.mutate({ userId: customer._id, adminNotes: text.trim() })}
        disabled={text.trim() === (customer.adminNotes ?? "") || updateNotes.isPending}
        className="mt-2 h-9 rounded-[9px] bg-charcoal text-[13px] hover:bg-charcoal/90"
      >
        {updateNotes.isPending ? "Saving…" : "Save Note"}
      </Button>
    </div>
  );
}

export function CustomerDetailPanel({ customerId, onClose }: CustomerDetailPanelProps) {
  const { data: detail, isLoading, isError, refetch } = useAdminUserDetailQuery(customerId);
  const customer = detail?.user;
  const bookingsQuery = useAdminBookingsListQuery({ customerId: customerId ?? undefined, limit: 20 });
  const bookings = bookingsQuery.data?.data ?? [];
  const { data: vehicles } = useAdminCustomerVehiclesQuery(customerId);
  const updateStatus = useUpdateCustomerStatusMutation();
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);

  function handleConfirmStatus(reason: string) {
    if (!customer) return;
    updateStatus.mutate(
      { userId: customer._id, isActive: !customer.isActive, reason },
      { onSuccess: () => setStatusDialogOpen(false) }
    );
  }

  return (
    <DetailPanel
      isOpen={Boolean(customerId)}
      onClose={onClose}
      title={
        customer && (
          <>
            <span className="font-heading text-lg font-bold text-primary">{customer.fullName}</span>
            <StatusBadge variant="accountStatus" status={customer.isActive ? "active" : "inactive"} />
          </>
        )
      }
    >
      {isError ? (
        <ErrorState title="Couldn't load this customer" onRetry={() => void refetch()} />
      ) : isLoading || !customer ? (
        <div className="py-16 text-center text-[13.5px] text-muted-foreground">Loading customer…</div>
      ) : (
        <div className="flex flex-col gap-[22px]">
          <div>
            <SectionLabel>Customer</SectionLabel>
            <div className="flex items-center gap-3">
              <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-[#b91c25] text-[15px] font-bold text-white">
                {initials(customer.fullName)}
              </div>
              <div>
                <div className="text-[15px] font-bold text-foreground">{customer.fullName}</div>
                <div className="mt-0.5 text-[12.5px] text-muted-foreground">
                  {customer.phone} · {customer.email}
                </div>
                <div className="mt-[3px] text-[11.5px] text-muted-foreground/80">
                  Member since {format(new Date(customer.createdAt), "MMM yyyy")} · {detail.bookingsCount} bookings
                  {customer.address?.city ? ` · ${customer.address.city}` : ""}
                </div>
              </div>
            </div>
          </div>

          <div>
            <SectionLabel>Saved Vehicles</SectionLabel>
            {!vehicles || vehicles.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">No saved vehicles.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {vehicles.map((v) => (
                  <div key={v._id} className="rounded-[10px] border border-border bg-background p-2.5 text-[13px]">
                    <span className="font-semibold text-foreground">
                      {v.brandId.name} {v.modelId.name} ({v.year})
                    </span>
                    <span className="ml-2 text-muted-foreground">{v.registrationNumber ?? "No registration"}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <SectionLabel>Booking History</SectionLabel>
            {bookingsQuery.isLoading ? (
              <p className="text-[13px] text-muted-foreground">Loading…</p>
            ) : bookings.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">No bookings yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {bookings.map((b) => (
                  <div key={b._id} className="flex items-center justify-between rounded-[10px] border border-border bg-background p-2.5">
                    <div>
                      <div className="text-[13px] font-semibold text-primary">{b.bookingId}</div>
                      <div className="text-[11.5px] text-muted-foreground">
                        {format(new Date(b.scheduledDate), "d MMM yyyy")} · {b.vehicle.brandId.name} {b.vehicle.modelId.name}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[13px] font-bold text-foreground">{formatINR(b.amount)}</div>
                      <StatusBadge variant="booking" status={b.status} className="mt-0.5" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <SectionLabel>Payment History</SectionLabel>
            {/* Composed from each booking's own amount/paymentStatus — there's
                no separate Payments collection on the backend. */}
            {bookings.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">No payments yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {bookings.map((b) => (
                  <div key={b._id} className="flex items-center justify-between text-[12.5px]">
                    <span className="text-muted-foreground">{b.bookingId}</span>
                    <span className="font-semibold text-foreground">{formatINR(b.amount)}</span>
                    <StatusBadge variant="payment" status={b.paymentStatus} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="outline"
              className="col-span-2 h-10 rounded-[10px] text-[13px]"
              onClick={() => cosmeticToast("Sending notifications")}
            >
              Send Notification
            </Button>
            <Button
              type="button"
              variant="outline"
              className="col-span-2 h-10 rounded-[10px] border-[#FECACA] text-[13px] text-primary hover:bg-primary hover:text-white"
              onClick={() => setStatusDialogOpen(true)}
            >
              {customer.isActive ? "Suspend Account" : "Reactivate Account"}
            </Button>
          </div>

          <NotesSection customer={customer} />
        </div>
      )}
      {customer && (
        <AccountStatusDialog
          open={statusDialogOpen}
          onOpenChange={setStatusDialogOpen}
          action={customer.isActive ? "suspend" : "reactivate"}
          customerName={customer.fullName}
          isPending={updateStatus.isPending}
          onConfirm={handleConfirmStatus}
        />
      )}
    </DetailPanel>
  );
}
