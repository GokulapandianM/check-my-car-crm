"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export interface CancelBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  keepLabel?: string;
  isPending?: boolean;
  onConfirm: (reason: string) => void;
}

// Shared by the detail panel's single-booking cancel and the bulk-actions
// bar's cancel-selected flow — same reason textarea either way, just a
// different title/description/keepLabel from the caller.
export function CancelBookingDialog({
  open,
  onOpenChange,
  title,
  description,
  keepLabel = "Keep Booking",
  isPending = false,
  onConfirm,
}: CancelBookingDialogProps) {
  const [reason, setReason] = useState("");

  function handleOpenChange(next: boolean) {
    if (!next) setReason("");
    onOpenChange(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[420px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for cancelling (optional)"
          className="min-h-[70px] rounded-[10px] text-[13px]"
        />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isPending} className="h-10 rounded-[10px] text-[13.5px]">
            {keepLabel}
          </Button>
          <Button
            type="button"
            onClick={() => onConfirm(reason.trim())}
            disabled={isPending}
            className="h-10 rounded-[10px] bg-primary text-[13.5px] hover:bg-primary/90"
          >
            {isPending ? "Cancelling…" : "Cancel Booking"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
