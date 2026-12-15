"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  bankDetailsSchema,
  type BankDetailsFormValues,
} from "@/lib/validations/inspectorOnboarding";
import { useInspectorOnboardingStore, type OnboardingData } from "@/lib/store/inspectorOnboardingStore";
import { useBanks } from "@/lib/hooks/useBanks";
import { BankDetailsForm } from "./BankDetailsForm";
import { DocumentUploadCard } from "./DocumentUploadCard";
import { Checkbox } from "@/components/ui/checkbox";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-[12.5px] font-medium text-primary">{message}</p>;
}

export interface BankPayoutStepProps {
  onValidityChange: (valid: boolean) => void;
}

export function BankPayoutStep({ onValidityChange }: BankPayoutStepProps) {
  const {
    fullName,
    bankAccountHolderName, bankName, accountNumber, confirmAccountNumber, ifscCode,
    accountType, upiId, agreementFile, agreementSignedConsent, bgVerificationConsent, bankDetailsConfirmed, updateField,
  } = useInspectorOnboardingStore();

  const { data: banksData } = useBanks();

  const {
    setValue,
    watch,
    formState: { errors },
  } = useForm<BankDetailsFormValues>({
    resolver: zodResolver(bankDetailsSchema),
    mode: "onChange",
    defaultValues: {
      bankAccountHolderName: bankAccountHolderName || fullName,
      bankName, accountNumber, confirmAccountNumber, ifscCode, accountType,
      upiId, agreementFile,
      agreementSignedConsent: (agreementSignedConsent as true) || undefined,
      bgVerificationConsent: (bgVerificationConsent as true) || undefined,
      bankDetailsConfirmed: (bankDetailsConfirmed as true) || undefined,
    },
  });

  const values = watch();

  // The holder name is pre-filled from Step 1's full name — persist that
  // pre-fill too, or the final submit (which validates the store, not this
  // form) would see an empty holder name the admin never had to touch.
  useEffect(() => {
    if (!bankAccountHolderName && fullName) updateField("bankAccountHolderName", fullName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    onValidityChange(bankDetailsSchema.safeParse(values).success);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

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
      />
      <FieldError message={errors.confirmAccountNumber?.message} />
      <FieldError message={errors.ifscCode?.message} />
      <FieldError message={errors.upiId?.message} />

      <div className="rounded-xl bg-background p-4">
        <h3 className="mb-3 text-[14px] font-bold text-foreground">Legal Agreements</h3>

        <DocumentUploadCard
          label="Signed Service Agreement"
          required
          file={values.agreementFile ?? null}
          onChange={(file) => setBoth("agreementFile", file)}
          accept="application/pdf,image/jpeg,image/png,image/webp"
          maxSizeMb={10}
        />
        <FieldError message={errors.agreementFile?.message as string | undefined} />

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
