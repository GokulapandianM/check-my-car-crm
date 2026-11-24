// Structural types shared between Phase B's presentational components and
// Phase C's Zustand store + Zod schemas, so both build against the same
// shapes instead of redefining them.

export type OnboardingGender = "male" | "female" | "other";
export type OnboardingAccountType = "savings" | "current";
export type OnboardingPayoutFrequency = "weekly" | "biweekly" | "monthly";
export type OnboardingBackgroundVerificationStatus = "pending" | "in_progress" | "verified" | "rejected";

export interface OnboardingCertification {
  id: string;
  name: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate: string;
  file: File | null;
}

// Grid cell key is `${slot}-${day}`, e.g. "Morning-Mon".
export type AvailabilityGrid = Record<string, boolean>;

export type OnboardingDocumentKey =
  | "aadhaarFront"
  | "aadhaarBack"
  | "panCard"
  | "drivingLicenseFront"
  | "drivingLicenseBack"
  | "addressProof"
  | "recentPhoto"
  | "policeVerification";

export interface OnboardingDocumentMeta {
  key: OnboardingDocumentKey;
  label: string;
  required: boolean;
  accept: string;
  maxSizeMb: number;
}
