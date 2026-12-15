// Structural types shared between the onboarding components, the Zustand
// store and the Zod schemas, so all three build against the same shapes.

export type OnboardingGender = "male" | "female" | "other";
export type OnboardingAccountType = "savings" | "current";
export type OnboardingBackgroundVerificationStatus = "pending" | "in_progress" | "verified" | "rejected";

// A file that has already been uploaded to the backend's object storage.
// Only `key` is sent when the inspector is created; `url` is a presigned
// link that expires after ~1 hour, so viewing re-fetches a fresh one.
export interface UploadedDocument {
  key: string;
  url: string;
  fileName: string;
  sizeBytes: number;
  contentType: string;
}

export interface OnboardingCertification {
  id: string;
  name: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate: string;
  file: UploadedDocument | null;
}

// Grid cell key is `${slot}-${day}`, e.g. "Morning-Mon".
export type AvailabilityGrid = Record<string, boolean>;

export type OnboardingDocumentKey = "aadhaar" | "panCard" | "drivingLicense" | "policeVerification";
