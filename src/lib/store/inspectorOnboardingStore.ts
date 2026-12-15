import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  AvailabilityGrid,
  OnboardingAccountType,
  OnboardingBackgroundVerificationStatus,
  OnboardingCertification,
  OnboardingDocumentKey,
  OnboardingGender,
  UploadedDocument,
} from "@/types/onboarding";

// Data fetching (uploads, inspector creation) lives in React Query hooks,
// not here — this store only holds the form's state. Files are uploaded as
// soon as they're picked, so the store holds UploadedDocument references
// (plain JSON), which means the whole form — documents included — survives
// a reload via the persist middleware below.

export type OnboardingDocuments = Record<OnboardingDocumentKey, UploadedDocument | null>;

const EMPTY_DOCUMENTS: OnboardingDocuments = {
  aadhaar: null,
  panCard: null,
  drivingLicense: null,
  policeVerification: null,
};

export interface OnboardingData {
  // Step 1 — Personal Info
  profilePhoto: UploadedDocument | null;
  fullName: string;
  dateOfBirth: string;
  gender: OnboardingGender | null;
  // 10-digit local number, no country code — "+91" is added on submit.
  phone: string;
  email: string;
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

  // Step 3 — Documents
  documents: OnboardingDocuments;
  backgroundVerificationStatus: OnboardingBackgroundVerificationStatus;
  adminNotes: string;

  // Step 4 — Bank & Payout Details
  bankAccountHolderName: string;
  bankName: string;
  accountNumber: string;
  confirmAccountNumber: string;
  ifscCode: string;
  accountType: OnboardingAccountType;
  upiId: string;
  agreementFile: UploadedDocument | null;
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
  email: "",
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

  documents: EMPTY_DOCUMENTS,
  backgroundVerificationStatus: "pending",
  adminNotes: "",

  bankAccountHolderName: "",
  bankName: "",
  accountNumber: "",
  confirmAccountNumber: "",
  ifscCode: "",
  accountType: "savings",
  upiId: "",
  agreementFile: null,
  agreementSignedConsent: false,
  bgVerificationConsent: false,
  bankDetailsConfirmed: false,
};

interface OnboardingMeta {
  currentStep: number;
  // Steps beyond this haven't been validated forward into yet — the step
  // rail uses it to block jumping ahead.
  furthestStep: number;
  hasHydrated: boolean;
}

interface OnboardingActions {
  setStep: (step: number) => void;
  updateField: <K extends keyof OnboardingData>(field: K, value: OnboardingData[K]) => void;
  updateDocument: (key: OnboardingDocumentKey, file: UploadedDocument | null) => void;
  setHasHydrated: (value: boolean) => void;
  resetOnboarding: () => void;
}

export type InspectorOnboardingState = OnboardingData & OnboardingMeta & OnboardingActions;

const initialMeta: OnboardingMeta = {
  currentStep: 1,
  furthestStep: 1,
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

      setHasHydrated: (value) => set({ hasHydrated: value }),

      resetOnboarding: () => set({ ...initialData, ...initialMeta, hasHydrated: true }),
    }),
    {
      name: "crm-inspector-onboarding-storage",
      // v2: documents became uploaded-file references and several fields
      // were removed — an older saved draft has an incompatible shape, so
      // it's discarded rather than half-loaded.
      version: 2,
      migrate: () => ({ ...initialData, ...initialMeta }) as InspectorOnboardingState,
      storage: createJSONStorage(() => (typeof window !== "undefined" ? window.localStorage : noopStorage)),
      partialize: (state) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { hasHydrated, ...rest } = state;
        return rest;
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
