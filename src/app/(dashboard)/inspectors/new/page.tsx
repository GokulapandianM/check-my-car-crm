"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { OnboardingLayout } from "@/components/inspectors/onboarding/OnboardingLayout";
import { PersonalInfoStep } from "@/components/inspectors/onboarding/PersonalInfoStep";
import { ProfessionalDetailsStep } from "@/components/inspectors/onboarding/ProfessionalDetailsStep";
import { DocumentsStep } from "@/components/inspectors/onboarding/DocumentsStep";
import { BankPayoutStep } from "@/components/inspectors/onboarding/BankPayoutStep";
import { InspectorCreatedModal } from "@/components/inspectors/onboarding/InspectorCreatedModal";
import { FormActions } from "@/components/common/FormActions";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreateInspector } from "@/lib/hooks/useCreateInspector";
import {
  personalInfoSchema,
  professionalDetailsSchema,
  documentsSchema,
  bankDetailsSchema,
} from "@/lib/validations/inspectorOnboarding";
import { useInspectorOnboardingStore, type OnboardingData } from "@/lib/store/inspectorOnboardingStore";
import type { CreateInspectorPayload, CreateInspectorResult } from "@/lib/api/adminInspectors.api";

const STEPS = [
  { n: 1, label: "Personal Info" },
  { n: 2, label: "Professional Details" },
  { n: 3, label: "Documents & Verification" },
  { n: 4, label: "Bank & Payout Details" },
];

const STEP_DESCRIPTIONS: Record<number, string> = {
  1: "Basic details about the inspector",
  2: "Experience, skills, and availability",
  3: "Upload required documents for verification",
  4: "Setup payment method and payout preferences",
};

function hasUnsavedProgress(data: OnboardingData): boolean {
  return Boolean(
    data.fullName || data.email || data.phone || data.experienceYears > 0 || data.certifications.length > 0
  );
}

// Only call after validateAllSteps() — it relies on the required uploads
// being present.
function buildCreateInspectorPayload(state: OnboardingData): CreateInspectorPayload {
  const { documents } = state;
  return {
    profilePhotoKey: state.profilePhoto!.key,
    fullName: state.fullName.trim(),
    dateOfBirth: state.dateOfBirth,
    gender: state.gender!,
    phone: `+91${state.phone}`,
    email: state.email.trim(),
    alternatePhone: state.alternatePhone.trim() || undefined,
    addressLine1: state.addressLine1.trim(),
    addressLine2: state.addressLine2.trim() || undefined,
    city: state.city.trim(),
    state: state.state,
    pincode: state.pincode,
    experienceYears: state.experienceYears,
    specializations: state.specializations,
    certifications: state.certifications.map((c) => ({
      name: c.name.trim(),
      issuingAuthority: c.issuingAuthority.trim() || undefined,
      issueDate: c.issueDate || undefined,
      expiryDate: c.expiryDate || undefined,
      fileKey: c.file?.key,
    })),
    languages: state.languages,
    assignedCities: state.assignedCities,
    serviceRadiusKm: state.serviceRadius,
    availability: state.availability,
    documents: {
      aadhaar: documents.aadhaar!.key,
      panCard: documents.panCard!.key,
      drivingLicense: documents.drivingLicense!.key,
      policeVerification: documents.policeVerification?.key,
    },
    backgroundVerificationStatus: state.backgroundVerificationStatus,
    adminNotes: state.adminNotes.trim() || undefined,
    bank: {
      accountHolderName: state.bankAccountHolderName.trim(),
      bankName: state.bankName,
      accountNumber: state.accountNumber,
      ifscCode: state.ifscCode,
      accountType: state.accountType,
      upiId: state.upiId.trim() || undefined,
    },
    agreementKey: state.agreementFile!.key,
    consentsConfirmed: true,
  };
}

function validateAllSteps(state: OnboardingData): boolean {
  return (
    personalInfoSchema.safeParse(state).success &&
    professionalDetailsSchema.safeParse(state).success &&
    documentsSchema.safeParse({
      documents: state.documents,
      backgroundVerificationStatus: state.backgroundVerificationStatus,
      adminNotes: state.adminNotes,
    }).success &&
    bankDetailsSchema.safeParse({
      bankAccountHolderName: state.bankAccountHolderName,
      bankName: state.bankName,
      accountNumber: state.accountNumber,
      confirmAccountNumber: state.confirmAccountNumber,
      ifscCode: state.ifscCode,
      accountType: state.accountType,
      upiId: state.upiId,
      agreementFile: state.agreementFile,
      agreementSignedConsent: state.agreementSignedConsent,
      bgVerificationConsent: state.bgVerificationConsent,
      bankDetailsConfirmed: state.bankDetailsConfirmed,
    }).success
  );
}

export default function AddInspectorPage() {
  const router = useRouter();
  const hasHydrated = useInspectorOnboardingStore((s) => s.hasHydrated);
  const currentStep = useInspectorOnboardingStore((s) => s.currentStep);
  const furthestStep = useInspectorOnboardingStore((s) => s.furthestStep);
  const setStep = useInspectorOnboardingStore((s) => s.setStep);
  const resetOnboarding = useInspectorOnboardingStore((s) => s.resetOnboarding);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);
  const [step1Valid, setStep1Valid] = useState(false);
  const [step2Valid, setStep2Valid] = useState(false);
  const [step3Valid, setStep3Valid] = useState(false);
  const [step4Valid, setStep4Valid] = useState(false);
  const [createdResult, setCreatedResult] = useState<CreateInspectorResult | null>(null);
  const STEP_VALIDITY: Record<number, boolean> = { 1: step1Valid, 2: step2Valid, 3: step3Valid, 4: step4Valid };
  const isCurrentStepValid = STEP_VALIDITY[currentStep] ?? false;
  const createInspector = useCreateInspector();

  // The form (including already-uploaded documents) is saved in this
  // browser automatically as it's filled in, so a draft is simply the
  // current state — no separate server round-trip needed.
  function handleSaveDraft() {
    toast.success("Draft saved on this device — you can continue later");
  }

  function handleClose() {
    if (hasUnsavedProgress(useInspectorOnboardingStore.getState())) {
      setExitConfirmOpen(true);
    } else {
      router.push("/inspectors");
    }
  }

  function handleSubmit() {
    const state = useInspectorOnboardingStore.getState();
    if (!validateAllSteps(state)) {
      toast.error("Please complete all required fields before submitting.");
      return;
    }
    createInspector.mutate(buildCreateInspectorPayload(state), {
      onSuccess: (result) => setCreatedResult(result),
    });
  }

  function handleContinue() {
    if (currentStep < 4) {
      setStep(currentStep + 1);
      return;
    }
    handleSubmit();
  }

  function handleAddAnother() {
    setCreatedResult(null);
    resetOnboarding();
  }

  function handleBackToList() {
    resetOnboarding();
    router.push("/inspectors");
  }

  if (!hasHydrated) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-[420px] rounded-2xl" />
      </div>
    );
  }

  return (
    <>
      <OnboardingLayout
        subtitle={STEP_DESCRIPTIONS[currentStep]}
        currentStep={currentStep}
        totalSteps={4}
        furthestStep={furthestStep}
        steps={STEPS}
        onStepClick={setStep}
        onClose={handleClose}
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={handleSaveDraft}
              className="h-[46px] rounded-[11px] px-5 text-[14px] font-semibold text-muted-foreground"
            >
              Save as Draft
            </Button>
            <FormActions
              onBack={() => setStep(Math.max(1, currentStep - 1))}
              showBack={currentStep > 1}
              onContinue={handleContinue}
              continueDisabled={!isCurrentStepValid}
              isSubmitting={createInspector.isPending}
              continueLabel={currentStep === 4 ? "Create Inspector" : "Continue →"}
            />
          </>
        }
      >
        {currentStep === 1 ? (
          <PersonalInfoStep onValidityChange={setStep1Valid} />
        ) : currentStep === 2 ? (
          <ProfessionalDetailsStep onValidityChange={setStep2Valid} />
        ) : currentStep === 3 ? (
          <DocumentsStep onValidityChange={setStep3Valid} />
        ) : (
          <BankPayoutStep onValidityChange={setStep4Valid} />
        )}
      </OnboardingLayout>

      <ConfirmDialog
        open={exitConfirmOpen}
        onOpenChange={setExitConfirmOpen}
        title="Unsaved changes"
        description="Keep this as a draft to resume later on this device, or discard it."
        confirmLabel="Save Draft"
        cancelLabel="Cancel"
        secondaryActionLabel="Discard"
        onSecondaryAction={() => {
          resetOnboarding();
          setExitConfirmOpen(false);
          router.push("/inspectors");
        }}
        onConfirm={() => {
          setExitConfirmOpen(false);
          router.push("/inspectors");
        }}
      />

      <InspectorCreatedModal
        open={createdResult != null}
        result={createdResult}
        onAddAnother={handleAddAnother}
        onBackToList={handleBackToList}
      />
    </>
  );
}
