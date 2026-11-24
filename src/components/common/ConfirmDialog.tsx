"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  isPending?: boolean;
  // Renders a third, middle button (e.g. onboarding's exit confirm needs
  // Cancel/Discard/Save Draft — a genuine 3-way choice, not just
  // confirm-or-cancel) — optional so every existing 2-button caller is
  // unaffected.
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

/**
 * Shared destructive-action confirmation — replaces the `window.confirm`
 * calls used through Phases G–I (bulk cancel, row cancel, panel cancel)
 * with a themed modal, per Step 8's "confirmation modals for destructive
 * actions" ask.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  isPending = false,
  secondaryActionLabel,
  onSecondaryAction,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[420px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-10 rounded-[10px] text-[13.5px]"
          >
            {cancelLabel}
          </Button>
          {secondaryActionLabel && onSecondaryAction && (
            <Button
              type="button"
              variant="outline"
              onClick={onSecondaryAction}
              disabled={isPending}
              className="h-10 rounded-[10px] text-[13.5px] text-primary hover:text-primary"
            >
              {secondaryActionLabel}
            </Button>
          )}
          <Button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            className="h-10 rounded-[10px] bg-primary text-[13.5px] hover:bg-primary/90"
          >
            {isPending ? "Please wait…" : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
