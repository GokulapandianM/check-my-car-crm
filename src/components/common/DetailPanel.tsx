"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

export interface DetailPanelProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  width?: string;
}

/**
 * Generic slide-in-from-right shell — mechanics only (backdrop, slide
 * animation, Esc/backdrop-to-close, sticky header row, full-width on
 * mobile). `title` sits alongside the close button in one sticky header
 * (matching source's own structure — booking number + status badge +
 * close button as siblings, not a floating overlay button), `children`
 * is the scrollable body. Callers own everything below the header, so
 * this same shell works for the Bookings detail panel now and future
 * Inspector/Customer detail panels later.
 *
 * Layering: kept at z-40/41 — above the sticky top bar (z-30) and the
 * bookings bulk-action bar (z-35), but below Radix portals (z-50), so
 * Select dropdowns and confirm dialogs opened from inside the panel appear
 * on top of it instead of hidden behind it.
 */
export function DetailPanel({ isOpen, onClose, title, children, width = "480px" }: DetailPanelProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div onClick={onClose} className="fixed inset-0 z-40 animate-expandIn bg-charcoal/40" aria-hidden />
      <div
        className="fixed right-0 top-0 z-[41] h-screen w-full animate-slideInRight overflow-y-auto bg-white shadow-[-8px_0_32px_rgba(17,24,39,0.18)] md:w-[var(--panel-width)]"
        style={{ "--panel-width": width } as React.CSSProperties}
        role="dialog"
        aria-modal="true"
      >
        <div className="sticky top-0 z-[2] flex items-center justify-between border-b border-gray-100 bg-white px-[22px] py-[18px]">
          <div className="flex min-w-0 items-center gap-3">{title}</div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[9px] border border-border bg-white text-muted-foreground transition-colors hover:bg-gray-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-[22px]">{children}</div>
      </div>
    </>
  );
}
