"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  accountType: OnboardingAccountType;
  upiId: string;
}

export interface BankDetailsFormProps {
  value: BankDetailsFormValue;
  onChange: (patch: Partial<BankDetailsFormValue>) => void;
  banks: string[];
}

/** Bank account + optional UPI ID — account/confirm mismatch is flagged live. */
export function BankDetailsForm({
  value,
  onChange,
  banks,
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
              placeholder="HDFC0001234"
              className="h-12 rounded-[10px] text-[14.5px] uppercase"
            />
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
        <Label className="mb-2 block text-[13px] font-semibold">
          UPI ID <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          value={value.upiId}
          onChange={(e) => onChange({ upiId: e.target.value.trim() })}
          placeholder="name@okhdfcbank"
          className="h-12 max-w-[420px] rounded-[10px] text-[13.5px]"
        />
      </div>
    </div>
  );
}
