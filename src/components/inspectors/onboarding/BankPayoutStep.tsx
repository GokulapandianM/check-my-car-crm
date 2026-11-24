"use client";

import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download } from "lucide-react";
import {
  bankDetailsSchema,
  type BankDetailsFormValues,
} from "@/lib/validations/inspectorOnboarding";
import { useInspectorOnboardingStore, type OnboardingData } from "@/lib/store/inspectorOnboardingStore";
import { useBanks } from "@/lib/hooks/useBanks";
import { useIfscLookup } from "@/lib/hooks/useIfscLookup";
import { useVerifyUpi } from "@/lib/hooks/useVerifyUpi";
import { BankDetailsForm } from "./BankDetailsForm";
import { CommissionCalculator } from "./CommissionCalculator";
import { DocumentUploadCard } from "./DocumentUploadCard";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { OnboardingPayoutFrequency } from "@/types/onboarding";

const PAYOUT_FREQUENCY_OPTIONS: { value: OnboardingPayoutFrequency; label: string }[] = [
  { value: "weekly", label: "Weekly (every Friday)" },
  { value: "biweekly", label: "Bi-weekly (1st and 15th)" },
  { value: "monthly", label: "Monthly (last working day)" },
];

const ANNUAL_TDS_THRESHOLD = 30000;
// Assumes a modest baseline of one inspection a week — just enough to
// give the auto-suggestion a real, data-driven basis instead of a
// hardcoded guess. Purely a starting suggestion; the admin can always
// override it afterward.
const BASELINE_JOBS_PER_YEAR = 52;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-[12.5px] font-medium text-primary">{message}</p>;
}

export interface BankPayoutStepProps {
  onValidityChange: (valid: boolean) => void;
}

export function BankPayoutStep({ onValidityChange }: BankPayoutStepProps) {
  const {
    fullName, perInspectionRate,
    bankAccountHolderName, bankName, accountNumber, confirmAccountNumber, ifscCode, branchName,
    accountType, upiId, isUpiVerified, commissionPercent, payoutFrequency, tdsApplicable,
    agreementFile, agreementSignedConsent, bgVerificationConsent, bankDetailsConfirmed, updateField,
  } = useInspectorOnboardingStore();

  const { data: banksData } = useBanks();
  const ifscLookup = useIfscLookup();
  const verifyUpi = useVerifyUpi();
  const hasAutoSuggestedTds = useRef(false);

  const {
    setValue,
    watch,
    formState: { errors },
  } = useForm<BankDetailsFormValues>({
    resolver: zodResolver(bankDetailsSchema),
    mode: "onChange",
    defaultValues: {
      bankAccountHolderName: bankAccountHolderName || fullName,
      bankName, accountNumber, confirmAccountNumber, ifscCode, branchName, accountType,
      upiId, commissionPercent, payoutFrequency, tdsApplicable, agreementFile,
      agreementSignedConsent: (agreementSignedConsent as true) || undefined,
      bgVerificationConsent: (bgVerificationConsent as true) || undefined,
      bankDetailsConfirmed: (bankDetailsConfirmed as true) || undefined,
    },
  });

  const values = watch();

  useEffect(() => {
    onValidityChange(bankDetailsSchema.safeParse(values).success);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  // One-time suggestion, per Step 4's own spec ("auto-enabled if annual
  // expected earnings > ₹30,000") — never re-fires once the admin has
  // interacted with the toggle themselves.
  useEffect(() => {
    if (hasAutoSuggestedTds.current || values.tdsApplicable) return;
    const estimatedAnnual = perInspectionRate * BASELINE_JOBS_PER_YEAR;
    if (estimatedAnnual > ANNUAL_TDS_THRESHOLD) {
      hasAutoSuggestedTds.current = true;
      setValue("tdsApplicable", true, { shouldValidate: true });
      updateField("tdsApplicable", true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The 3 consent checkboxes are z.literal(true) fields — RHF needs
  // `true | undefined` (undefined = "unchecked", triggers the required
  // error), but the store's own field is a plain boolean. Writing
  // `undefined` into the store would corrupt its declared boolean type
  // and any other reader of it — same split the customer app's own
  // `agreedToTerms` checkbox already established for this exact case.
  function setConsent(
    field: "agreementSignedConsent" | "bgVerificationConsent" | "bankDetailsConfirmed",
    checked: boolean
  ) {
    setValue(field, (checked ? true : undefined) as unknown as true, { shouldValidate: true });
    updateField(field, checked);
  }

  function setBoth<K extends keyof BankDetailsFormValues & keyof OnboardingData>(
    field: K,
    value: BankDetailsFormValues[K] & OnboardingData[K]
  ) {
    setValue(field as never, value as never, { shouldValidate: true });
    updateField(field, value);
  }

  function handleToggleTds() {
    hasAutoSuggestedTds.current = true;
    setBoth("tdsApplicable", !values.tdsApplicable);
  }

  return (
    <div className="flex flex-col gap-[22px]">
      <h3 className="text-[17px] font-bold text-foreground">Bank &amp; Payout Details</h3>

      <BankDetailsForm
        value={{
          accountHolderName: values.bankAccountHolderName ?? "",
          bankName: values.bankName ?? "",
          accountNumber: values.accountNumber ?? "",
          confirmAccountNumber: values.confirmAccountNumber ?? "",
          ifscCode: values.ifscCode ?? "",
          branchName: values.branchName ?? "",
          accountType: values.accountType ?? "savings",
          upiId: values.upiId ?? "",
        }}
        onChange={(patch) => {
          if ("accountHolderName" in patch) setBoth("bankAccountHolderName", patch.accountHolderName!);
          if ("bankName" in patch) setBoth("bankName", patch.bankName!);
          if ("accountNumber" in patch) setBoth("accountNumber", patch.accountNumber!);
          if ("confirmAccountNumber" in patch) setBoth("confirmAccountNumber", patch.confirmAccountNumber!);
          if ("ifscCode" in patch) setBoth("ifscCode", patch.ifscCode!);
          if ("accountType" in patch) setBoth("accountType", patch.accountType!);
          if ("upiId" in patch) setBoth("upiId", patch.upiId!);
        }}
        banks={banksData?.banks ?? []}
        onIfscBlur={(ifsc) => ifscLookup.mutate(ifsc)}
        isLookingUpIfsc={ifscLookup.isPending}
        onVerifyUpi={() => values.upiId && verifyUpi.mutate(values.upiId)}
        isVerifyingUpi={verifyUpi.isPending}
        upiVerified={isUpiVerified}
      />
      <FieldError message={errors.confirmAccountNumber?.message} />
      <FieldError message={errors.ifscCode?.message} />

      <div>
        <h3 className="mb-3 text-[15px] font-bold text-foreground">Payout Configuration</h3>
        <CommissionCalculator
          commissionPercent={values.commissionPercent ?? 70}
          onChange={(v) => setBoth("commissionPercent", v)}
        />

        <div className="mt-4">
          <Label className="mb-2 block text-[13px] font-semibold">Payout Frequency</Label>
          <Select
            value={values.payoutFrequency}
            onValueChange={(v) => setBoth("payoutFrequency", v as OnboardingPayoutFrequency)}
          >
            <SelectTrigger className="h-12 rounded-[10px] text-[14.5px]">
              <SelectValue placeholder="Select frequency" />
            </SelectTrigger>
            <SelectContent>
              {PAYOUT_FREQUENCY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError message={errors.payoutFrequency?.message} />
        </div>

        <label className="mt-4 flex cursor-pointer items-center gap-3">
          <Switch checked={values.tdsApplicable} onCheckedChange={handleToggleTds} />
          <span className="text-[13.5px] font-medium text-foreground">
            TDS Applicable{" "}
            <span className="font-normal text-muted-foreground">(auto-suggested if annual earnings &gt; ₹30,000)</span>
          </span>
        </label>
      </div>

      <div className="rounded-xl bg-background p-4">
        <h3 className="mb-3 text-[14px] font-bold text-foreground">Legal Agreements</h3>

        <DocumentUploadCard
          label="Signed Service Agreement"
          required
          file={values.agreementFile ?? null}
          onChange={(file) => setBoth("agreementFile", file)}
          accept="application/pdf"
          maxSizeMb={10}
        />
        <FieldError message={errors.agreementFile?.message as string | undefined} />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => window.open("/service-agreement-template.pdf", "_blank")}
          className="mt-1.5 h-8 gap-1.5 rounded-lg text-[12px] text-primary hover:text-primary"
        >
          <Download className="h-3.5 w-3.5" /> Download Agreement Template
        </Button>

        <div className="mt-3 flex flex-col gap-3">
          <label className="flex cursor-pointer items-start gap-2.5">
            <Checkbox
              checked={values.agreementSignedConsent === true}
              onCheckedChange={(checked) => setConsent("agreementSignedConsent", checked === true)}
              className="mt-0.5"
            />
            <span className="text-[13px] text-foreground">Inspector has signed the service agreement</span>
          </label>
          <label className="flex cursor-pointer items-start gap-2.5">
            <Checkbox
              checked={values.bgVerificationConsent === true}
              onCheckedChange={(checked) => setConsent("bgVerificationConsent", checked === true)}
              className="mt-0.5"
            />
            <span className="text-[13px] text-foreground">Background verification consent obtained from inspector</span>
          </label>
          <label className="flex cursor-pointer items-start gap-2.5">
            <Checkbox
              checked={values.bankDetailsConfirmed === true}
              onCheckedChange={(checked) => setConsent("bankDetailsConfirmed", checked === true)}
              className="mt-0.5"
            />
            <span className="text-[13px] text-foreground">Bank account details are verified and correct</span>
          </label>
        </div>
      </div>
    </div>
  );
}
