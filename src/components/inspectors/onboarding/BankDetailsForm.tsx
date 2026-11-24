"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PillGroup } from "./PillGroup";
import type { OnboardingAccountType } from "@/types/onboarding";

export interface BankDetailsFormValue {
  accountHolderName: string;
  bankName: string;
  accountNumber: string;
  confirmAccountNumber: string;
  ifscCode: string;
  branchName: string;
  accountType: OnboardingAccountType;
  upiId: string;
}

export interface BankDetailsFormProps {
  value: BankDetailsFormValue;
  onChange: (patch: Partial<BankDetailsFormValue>) => void;
  banks: string[];
  onIfscBlur?: (ifsc: string) => void;
  isLookingUpIfsc?: boolean;
  onVerifyUpi?: () => void;
  isVerifyingUpi?: boolean;
  upiVerified?: boolean;
}

/** Bank account + UPI section — account/confirm mismatch flagged live, IFSC lookup and UPI verify are hooks the page wires to real (mock) endpoints. */
export function BankDetailsForm({
  value,
  onChange,
  banks,
  onIfscBlur,
  isLookingUpIfsc = false,
  onVerifyUpi,
  isVerifyingUpi = false,
  upiVerified = false,
}: BankDetailsFormProps) {
  const accountMismatch =
    value.confirmAccountNumber.length > 0 && value.accountNumber !== value.confirmAccountNumber;

  return (
    <div className="flex flex-col gap-[22px]">
      <div>
        <h3 className="mb-3.5 text-[17px] font-bold text-foreground">Bank Account Information</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label className="mb-2 block text-[13px] font-semibold">Account Holder Name</Label>
            <Input
              value={value.accountHolderName}
              onChange={(e) => onChange({ accountHolderName: e.target.value })}
              className="h-12 rounded-[10px] text-[14.5px]"
            />
          </div>
          <div>
            <Label className="mb-2 block text-[13px] font-semibold">Bank Name</Label>
            <Select value={value.bankName} onValueChange={(v) => onChange({ bankName: v })}>
              <SelectTrigger className="h-12 rounded-[10px] text-[14.5px]">
                <SelectValue placeholder="Select bank" />
              </SelectTrigger>
              <SelectContent>
                {banks.map((bank) => (
                  <SelectItem key={bank} value={bank}>
                    {bank}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-2 block text-[13px] font-semibold">Account Number</Label>
            <Input
              type="password"
              value={value.accountNumber}
              onChange={(e) => onChange({ accountNumber: e.target.value.replace(/\D/g, "") })}
              placeholder="••••••••••"
              className="h-12 rounded-[10px] text-[14.5px]"
            />
          </div>
          <div>
            <Label className="mb-2 block text-[13px] font-semibold">Confirm Account Number</Label>
            <Input
              value={value.confirmAccountNumber}
              onChange={(e) => onChange({ confirmAccountNumber: e.target.value.replace(/\D/g, "") })}
              placeholder="Re-enter"
              className="h-12 rounded-[10px] text-[14.5px]"
            />
            {accountMismatch && <p className="mt-1 text-[11.5px] font-medium text-primary">Account numbers don&apos;t match</p>}
          </div>
          <div>
            <Label className="mb-2 block text-[13px] font-semibold">IFSC Code</Label>
            <Input
              value={value.ifscCode}
              onChange={(e) => onChange({ ifscCode: e.target.value.toUpperCase() })}
              onBlur={() => value.ifscCode && onIfscBlur?.(value.ifscCode)}
              placeholder="HDFC0001234"
              className="h-12 rounded-[10px] text-[14.5px] uppercase"
            />
          </div>
          <div>
            <Label className="mb-2 block text-[13px] font-semibold">Branch</Label>
            <div className="flex h-12 items-center rounded-[10px] bg-background px-[15px] text-[14.5px] text-muted-foreground">
              {isLookingUpIfsc ? (
                <span className="inline-flex items-center gap-1.5">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Looking up…
                </span>
              ) : (
                value.branchName || "Auto-filled from IFSC"
              )}
            </div>
          </div>
          <div>
            <Label className="mb-2 block text-[13px] font-semibold">Account Type</Label>
            <PillGroup
              options={["Savings", "Current"]}
              value={value.accountType === "savings" ? "Savings" : "Current"}
              onChange={(v) => onChange({ accountType: v === "Savings" ? "savings" : "current" })}
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-[15px] font-bold text-foreground">
          UPI Details <span className="text-[13px] font-normal text-muted-foreground">— alternative</span>
        </h3>
        <div className="flex max-w-[420px] gap-2">
          <Input
            value={value.upiId}
            onChange={(e) => onChange({ upiId: e.target.value })}
            placeholder="name@upi"
            className="h-12 rounded-[10px] text-[13.5px]"
          />
          <Button
            type="button"
            variant="outline"
            onClick={onVerifyUpi}
            disabled={!value.upiId || isVerifyingUpi}
            className="h-12 shrink-0 gap-1.5 rounded-[10px] border-primary text-[13px] text-primary hover:bg-primary/5"
          >
            {isVerifyingUpi ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : upiVerified ? (
              <CheckCircle2 className="h-4 w-4 text-success" />
            ) : null}
            {upiVerified ? "Verified" : "Verify"}
          </Button>
        </div>
      </div>
    </div>
  );
}
