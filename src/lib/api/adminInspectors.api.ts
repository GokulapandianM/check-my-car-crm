import { apiClient } from "./client";
import type { AdminUser } from "@/types/admin.types";
import type { OnboardingAccountType, OnboardingBackgroundVerificationStatus, OnboardingGender } from "@/types/onboarding";

export interface DocumentUploadResult {
  key: string;
  url: string;
  bucket: string;
  size: number;
  mimetype: string;
  originalName: string;
}

export interface CreateInspectorPayload {
  profilePhotoKey: string;
  fullName: string;
  dateOfBirth: string;
  gender: OnboardingGender;
  phone: string;
  email: string;
  alternatePhone?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  experienceYears: number;
  specializations: string[];
  certifications: {
    name: string;
    issuingAuthority?: string;
    issueDate?: string;
    expiryDate?: string;
    fileKey?: string;
  }[];
  languages: string[];
  assignedCities: string[];
  serviceRadiusKm: number;
  availability: Record<string, boolean>;
  documents: { aadhaar: string; panCard: string; drivingLicense: string; policeVerification?: string };
  backgroundVerificationStatus: OnboardingBackgroundVerificationStatus;
  adminNotes?: string;
  bank: {
    accountHolderName: string;
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    accountType: OnboardingAccountType;
    upiId?: string;
  };
  agreementKey: string;
  consentsConfirmed: true;
}

export interface CreateInspectorResult {
  user: AdminUser;
  // Shown to the admin exactly once — the backend stores only its hash.
  temporaryPassword: string;
}

export const adminInspectorsApi = {
  uploadDocument: (file: File): Promise<DocumentUploadResult> => {
    const formData = new FormData();
    formData.append("file", file);
    // The client defaults to a JSON Content-Type, which would make axios
    // serialise the FormData as JSON — multipart lets the browser set the
    // boundary itself.
    return apiClient.post("/uploads/document", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 120_000,
    });
  },

  getDocumentUrl: (key: string): Promise<{ url: string }> =>
    apiClient.get("/uploads/document-url", { params: { key } }),

  createInspector: (payload: CreateInspectorPayload): Promise<CreateInspectorResult> =>
    apiClient.post("/admin/users/inspectors", payload),
};
