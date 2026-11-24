"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export interface AccountStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  action: "suspend" | "reactivate";
  customerName: string;
  isPending?: boolean;
  onConfirm: (reason: string) => void;
}

// The backend requires a non-empty reason for either direction
// (AdminUpdateUserStatusDto), unlike booking cancellation's optional one
// — confirm stays disabled until something's typed.
export function AccountStatusDialog({
  open,
  onOpenChange,
  action,
  customerName,
  isPending = false,
  onConfirm,
}: AccountStatusDialogProps) {
  const [reason, setReason] = useState("");
  const isSuspend = action === "suspend";

  function handleOpenChange(next: boolean) {
    if (!next) setReason("");
    onOpenChange(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[420px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading">
            {isSuspend ? `Suspend ${customerName}?` : `Reactivate ${customerName}?`}
          </DialogTitle>
          <DialogDescription>
            {isSuspend
              ? "They won't be able to log in or book new inspections until reactivated."
              : "They'll regain full access to their account immediately."}
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason (required)"
          className="min-h-[70px] rounded-[10px] text-[13px]"
        />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isPending} className="h-10 rounded-[10px] text-[13.5px]">
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => onConfirm(reason.trim())}
            disabled={isPending || reason.trim().length === 0}
            className="h-10 rounded-[10px] bg-primary text-[13.5px] hover:bg-primary/90"
          >
            {isPending ? "Saving…" : isSuspend ? "Suspend Account" : "Reactivate Account"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
