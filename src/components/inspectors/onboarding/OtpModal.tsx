"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useSendOtp } from "@/lib/hooks/useSendOtp";
import { useVerifyOtp } from "@/lib/hooks/useVerifyOtp";

export interface OtpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  phone: string;
  onVerified: () => void;
}

const RESEND_COOLDOWN_SECONDS = 30;

/**
 * 4-digit OTP dialog — adapted from the customer app's own OtpModal
 * (same box-input UX, resend cooldown), wired to this app's React Query
 * hooks instead of raw fetch calls. /api/otp/verify accepts any
 * well-formed 4-digit code (no real SMS provider behind this mock).
 */
export function OtpModal({ open, onOpenChange, phone, onVerified }: OtpModalProps) {
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [cooldown, setCooldown] = useState(0);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const sendOtp = useSendOtp();
  const verifyOtp = useVerifyOtp();

  useEffect(() => {
    if (!open) return;
    setDigits(["", "", "", ""]);
    sendOtp.mutate(phone, { onSuccess: () => setCooldown(RESEND_COOLDOWN_SECONDS) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function handleDigitChange(index: number, value: string) {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < 3) inputRefs.current[index + 1]?.focus();
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handleVerify() {
    const code = digits.join("");
    if (code.length !== 4) return;
    verifyOtp.mutate(
      { phone, code },
      {
        onSuccess: () => {
          onVerified();
          onOpenChange(false);
        },
      }
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[380px] rounded-[18px]">
        <DialogHeader>
          <DialogTitle className="text-[18px]">Verify phone number</DialogTitle>
        </DialogHeader>

        <p className="text-sm text-muted-foreground">
          Enter the 4-digit code sent to <span className="font-semibold text-foreground">+91 {phone}</span>
        </p>

        <div className="flex justify-center gap-3 py-2">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              value={digit}
              onChange={(e) => handleDigitChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              inputMode="numeric"
              maxLength={1}
              className="h-14 w-12 rounded-xl border-[1.5px] border-border text-center text-xl font-bold text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          ))}
        </div>

        <Button
          type="button"
          onClick={handleVerify}
          disabled={verifyOtp.isPending}
          className="h-12 w-full rounded-[10px] text-[14.5px] font-semibold"
        >
          {verifyOtp.isPending ? "Verifying…" : "Verify"}
        </Button>

        <button
          type="button"
          onClick={() => sendOtp.mutate(phone, { onSuccess: () => setCooldown(RESEND_COOLDOWN_SECONDS) })}
          disabled={cooldown > 0 || sendOtp.isPending}
          className="text-center text-sm font-semibold text-primary disabled:cursor-not-allowed disabled:text-muted-foreground"
        >
          {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
        </button>
      </DialogContent>
    </Dialog>
  );
}
