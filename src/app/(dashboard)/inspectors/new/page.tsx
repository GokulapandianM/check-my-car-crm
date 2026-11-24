"use client";

import { useEffect, useState } from "react";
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
import { useSaveDraft } from "@/lib/hooks/useSaveDraft";
import { useLoadDraft } from "@/lib/hooks/useLoadDraft";
import { useCreateInspector } from "@/lib/hooks/useCreateInspector";
import { useUploadDocument } from "@/lib/hooks/useUploadDocument";
import {
  personalInfoSchema,
  professionalDetailsSchema,
  documentsSchema,
  bankDetailsSchema,
} from "@/lib/validations/inspectorOnboarding";
import {
  stripFilesForPersistence,
  useInspectorOnboardingStore,
  type OnboardingData,
} from "@/lib/store/inspectorOnboardingStore";
import type { CreateInspectorInput } from "@/lib/mock/inspectors";
import type { Inspector } from "@/types/inspector";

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

function buildCreateInspectorPayload(state: OnboardingData): CreateInspectorInput {
  return {
    fullName: state.fullName,
    phone: state.phone,
    email: state.email,
    dateOfBirth: state.dateOfBirth,
    gender: state.gender ?? "",
    addressLine1: state.addressLine1,
    addressLine2: state.addressLine2,
    city: state.city,
    state: state.state,
    pincode: state.pincode,
    experienceYears: state.experienceYears,
    certifications: state.certifications.map((c) => ({
      name: c.name,
      issuingAuthority: c.issuingAuthority,
      issueDate: c.issueDate,
      expiryDate: c.expiryDate,
    })),
    languages: state.languages,
    assignedCities: state.assignedCities,
    serviceRadius: state.serviceRadius,
    hourlyRate: state.hourlyRate,
    bankName: state.bankName,
    accountNumberLast4: state.accountNumber.slice(-4),
    ifscCode: state.ifscCode,
    branchName: state.branchName,
    upiId: state.upiId,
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
      branchName: state.branchName,
      accountType: state.accountType,
      upiId: state.upiId,
      commissionPercent: state.commissionPercent,
      payoutFrequency: state.payoutFrequency,
      tdsApplicable: state.tdsApplicable,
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
  const draftId = useInspectorOnboardingStore((s) => s.draftId);
  const resetOnboarding = useInspectorOnboardingStore((s) => s.resetOnboarding);
  const loadDraftData = useInspectorOnboardingStore((s) => s.loadDraftData);
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);
  const [step1Valid, setStep1Valid] = useState(false);
  const [step2Valid, setStep2Valid] = useState(false);
  const [step3Valid, setStep3Valid] = useState(false);
  const [step4Valid, setStep4Valid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdInspector, setCreatedInspector] = useState<Inspector | null>(null);
  const STEP_VALIDITY: Record<number, boolean> = { 1: step1Valid, 2: step2Valid, 3: step3Valid, 4: step4Valid };
  const isCurrentStepValid = STEP_VALIDITY[currentStep] ?? false;
  const saveDraft = useSaveDraft();
  const createInspector = useCreateInspector();
  const uploadDocument = useUploadDocument();

  // A draft link (e.g. shared or bookmarked) looks like
  // /inspectors/new?draftId=draft_xxx — read once on mount via
  // window.location instead of useSearchParams(), since this page is
  // otherwise statically prerendered and useSearchParams() would force a
  // Suspense boundary for a one-time, non-reactive read.
  const [draftIdToLoad, setDraftIdToLoad] = useState<string | undefined>(undefined);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("draftId");
    if (id) setDraftIdToLoad(id);
  }, []);
  const loadDraftQuery = useLoadDraft(draftIdToLoad);
  useEffect(() => {
    if (loadDraftQuery.data?.data && draftIdToLoad) {
      loadDraftData(loadDraftQuery.data.data as Partial<OnboardingData>, draftIdToLoad);
      toast.success("Draft loaded");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadDraftQuery.data]);

  function handleSaveDraft() {
    const state = useInspectorOnboardingStore.getState();
    saveDraft.mutate({ draftId, data: stripFilesForPersistence(state) });
  }

  function handleClose() {
    if (hasUnsavedProgress(useInspectorOnboardingStore.getState())) {
      setExitConfirmOpen(true);
    } else {
      router.push("/inspectors");
    }
  }

  async function handleSubmit() {
    const state = useInspectorOnboardingStore.getState();
    if (!validateAllSteps(state)) {
      toast.error("Please complete all required fields before submitting.");
      return;
    }

    setIsSubmitting(true);

    // Best-effort — the mock Inspector record has no document-URL fields
    // to attach these to, so a failed upload here doesn't block creation;
    // this just exercises the "documents get uploaded" part of the flow
    // honestly rather than skipping it.
    const filesToUpload = [
      state.profilePhoto,
      ...Object.values(state.documents),
      state.agreementFile,
      ...state.certifications.map((c) => c.file),
    ].filter((f): f is File => f !== null);
    await Promise.allSettled(filesToUpload.map((file) => uploadDocument.mutateAsync(file)));

    createInspector.mutate(buildCreateInspectorPayload(state), {
      onSuccess: (data) => {
        setCreatedInspector(data.inspector);
      },
      onSettled: () => {
        setIsSubmitting(false);
      },
    });
  }

  function handleContinue() {
    if (currentStep < 4) {
      setStep(currentStep + 1);
      return;
    }
    void handleSubmit();
  }

  function handleViewProfile() {
    if (!createdInspector) return;
    const id = createdInspector.id;
    resetOnboarding();
    router.push(`/inspectors?view=${id}`);
  }

  function handleAddAnother() {
    setCreatedInspector(null);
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
              disabled={saveDraft.isPending}
              className="h-[46px] rounded-[11px] px-5 text-[14px] font-semibold text-muted-foreground"
            >
              {saveDraft.isPending ? "Saving…" : "Save as Draft"}
            </Button>
            <FormActions
              onBack={() => setStep(Math.max(1, currentStep - 1))}
              showBack={currentStep > 1}
              onContinue={handleContinue}
              continueDisabled={!isCurrentStepValid}
              isSubmitting={isSubmitting}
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
        description="You have unsaved changes. Save a draft to resume later, or discard them."
        confirmLabel="Save Draft"
        cancelLabel="Cancel"
        secondaryActionLabel="Discard"
        isPending={saveDraft.isPending}
        onSecondaryAction={() => {
          resetOnboarding();
          setExitConfirmOpen(false);
          router.push("/inspectors");
        }}
        onConfirm={() => {
          handleSaveDraft();
          setExitConfirmOpen(false);
          router.push("/inspectors");
        }}
      />

      <InspectorCreatedModal
        open={createdInspector != null}
        inspector={createdInspector}
        onViewProfile={handleViewProfile}
        onAddAnother={handleAddAnother}
        onBackToList={handleBackToList}
      />
    </>
  );
}
