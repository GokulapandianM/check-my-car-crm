import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  AvailabilityGrid,
  OnboardingAccountType,
  OnboardingBackgroundVerificationStatus,
  OnboardingCertification,
  OnboardingDocumentKey,
  OnboardingGender,
  OnboardingPayoutFrequency,
} from "@/types/onboarding";

// Data-fetching (draft save/load, inspector creation, OTP, IFSC lookup)
// deliberately does NOT live in this store as async actions, unlike the
// mega-prompt's own sketch — this app's standing rule is "React Query for
// ALL data fetching" (authStore's async `login` predates that convention
// and is the one grandfathered exception). Phase C's hooks read from this
// store via `useInspectorOnboardingStore.getState()` and call the
// mutation actions below (`setDraftId`, etc.) on success instead.

export type OnboardingDocumentFiles = Record<OnboardingDocumentKey, File | null>;

const EMPTY_DOCUMENTS: OnboardingDocumentFiles = {
  aadhaarFront: null,
  aadhaarBack: null,
  panCard: null,
  drivingLicenseFront: null,
  drivingLicenseBack: null,
  addressProof: null,
  recentPhoto: null,
  policeVerification: null,
};

export interface OnboardingData {
  // Step 1 — Personal Info
  profilePhoto: File | null;
  fullName: string;
  dateOfBirth: string;
  gender: OnboardingGender | null;
  // 10-digit local number, no country code — the API layer composes the
  // "+91 …" form already used by every existing Inspector record.
  phone: string;
  isPhoneVerified: boolean;
  email: string;
  isEmailVerified: boolean;
  alternatePhone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;

  // Step 2 — Professional Details
  experienceYears: number;
  specializations: string[];
  certifications: OnboardingCertification[];
  languages: string[];
  assignedCities: string[];
  serviceRadius: number;
  availability: AvailabilityGrid;
  hourlyRate: number;
  perInspectionRate: number;

  // Step 3 — Documents
  documents: OnboardingDocumentFiles;
  backgroundVerificationStatus: OnboardingBackgroundVerificationStatus;
  adminNotes: string;

  // Step 4 — Bank & Payout Details
  bankAccountHolderName: string;
  bankName: string;
  accountNumber: string;
  confirmAccountNumber: string;
  ifscCode: string;
  branchName: string;
  accountType: OnboardingAccountType;
  upiId: string;
  isUpiVerified: boolean;
  commissionPercent: number;
  payoutFrequency: OnboardingPayoutFrequency;
  tdsApplicable: boolean;
  agreementFile: File | null;
  agreementSignedConsent: boolean;
  bgVerificationConsent: boolean;
  bankDetailsConfirmed: boolean;
}

const initialData: OnboardingData = {
  profilePhoto: null,
  fullName: "",
  dateOfBirth: "",
  gender: null,
  phone: "",
  isPhoneVerified: false,
  email: "",
  isEmailVerified: false,
  alternatePhone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",

  experienceYears: 0,
  specializations: [],
  certifications: [],
  languages: [],
  assignedCities: [],
  serviceRadius: 15,
  availability: {},
  hourlyRate: 0,
  perInspectionRate: 0,

  documents: EMPTY_DOCUMENTS,
  backgroundVerificationStatus: "pending",
  adminNotes: "",

  bankAccountHolderName: "",
  bankName: "",
  accountNumber: "",
  confirmAccountNumber: "",
  ifscCode: "",
  branchName: "",
  accountType: "savings",
  upiId: "",
  isUpiVerified: false,
  commissionPercent: 70,
  payoutFrequency: "monthly",
  tdsApplicable: false,
  agreementFile: null,
  agreementSignedConsent: false,
  bgVerificationConsent: false,
  bankDetailsConfirmed: false,
};

interface OnboardingMeta {
  currentStep: number;
  // Steps beyond this haven't been validated forward into yet — the step
  // rail uses it to block jumping ahead (Phase A's reconciliation).
  furthestStep: number;
  draftId: string | null;
  hasHydrated: boolean;
}

interface OnboardingActions {
  setStep: (step: number) => void;
  updateField: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  updateDocument: (key: OnboardingDocumentKey, file: File | null) => void;
  setDraftId: (id: string | null) => void;
  setHasHydrated: (value: boolean) => void;
  resetOnboarding: () => void;
  // Restores a server-saved draft (Partial since it's an opaque JSON blob
  // the caller has already sanity-checked) — files are never part of it,
  // same reasoning as the persist middleware's own file-stripping.
  loadDraftData: (data: Partial<OnboardingData>, draftId: string) => void;
}

export type InspectorOnboardingState = OnboardingData & OnboardingMeta & OnboardingActions;

const initialMeta: OnboardingMeta = {
  currentStep: 1,
  furthestStep: 1,
  draftId: null,
  hasHydrated: false,
};

const noopStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export const useInspectorOnboardingStore = create<InspectorOnboardingState>()(
  persist(
    (set) => ({
      ...initialData,
      ...initialMeta,

      setStep: (step) =>
        set((s) => ({ currentStep: step, furthestStep: Math.max(s.furthestStep, step) })),

      updateField: (field, value) => set({ [field]: value } as Partial<OnboardingData>),

      updateDocument: (key, file) =>
        set((s) => ({ documents: { ...s.documents, [key]: file } })),

      setDraftId: (id) => set({ draftId: id }),

      setHasHydrated: (value) => set({ hasHydrated: value }),

      resetOnboarding: () => set({ ...initialData, ...initialMeta, hasHydrated: true }),

      loadDraftData: (data, draftId) =>
        set({ ...initialData, ...data, currentStep: 1, furthestStep: 1, draftId, hasHydrated: true }),
    }),
    {
      name: "crm-inspector-onboarding-storage",
      storage: createJSONStorage(() => (typeof window !== "undefined" ? window.localStorage : noopStorage)),
      // File objects can't survive a localStorage round-trip — stripped
      // out on write so a restored draft honestly shows those uploads as
      // empty again, rather than silently pretending they persisted.
      partialize: (state) => stripFilesForPersistence(state),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

// Shared by the persist middleware above and the manual "Save as Draft"
// button (which sends the same non-file snapshot to the mock backend) —
// one place doing the stripping instead of two copies drifting apart.
export function stripFilesForPersistence<T extends OnboardingData>(state: T): T {
  return {
    ...state,
    profilePhoto: null,
    agreementFile: null,
    documents: EMPTY_DOCUMENTS,
    certifications: state.certifications.map((c) => ({ ...c, file: null })),
  };
}
