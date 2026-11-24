import { z } from "zod";

export const indianPhoneRegex = /^[6-9]\d{9}$/;
const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;

function calculateAge(dob: string): number {
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

// --- Step 1: Personal Info ---
export const personalInfoSchema = z.object({
  profilePhoto: z
    .instanceof(File)
    .nullable()
    .refine((f) => f !== null, { error: "Profile photo is required" }),
  fullName: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  dateOfBirth: z
    .string()
    .min(1, "Date of birth is required")
    .refine((date) => !Number.isNaN(new Date(date).getTime()), "Enter a valid date")
    .refine((date) => {
      const age = calculateAge(date);
      return age >= 21 && age <= 65;
    }, "Inspector must be between 21 and 65 years old"),
  gender: z.enum(["male", "female", "other"], { error: "Select a gender" }),
  phone: z.string().regex(indianPhoneRegex, "Enter a valid 10-digit Indian mobile number"),
  isPhoneVerified: z.literal(true, { error: "Phone number must be verified" }),
  email: z.string().trim().email("Enter a valid email address"),
  isEmailVerified: z.literal(true, { error: "Email must be verified" }),
  alternatePhone: z.string().optional(),
  addressLine1: z.string().trim().min(5, "Address is required"),
  addressLine2: z.string().optional(),
  city: z.string().trim().min(1, "City is required"),
  state: z.string().trim().min(1, "State is required"),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
});
// `z.input` (pre-refine shape), not `z.infer` — react-hook-form's
// defaultValues/watch() need to represent values *before* validation
// passes (e.g. profilePhoto genuinely is null until the user uploads
// one), while the refine narrows the parsed *output* to non-null.
export type PersonalInfoFormValues = z.input<typeof personalInfoSchema>;

// --- Step 2: Professional Details ---
const certificationSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1, "Certification name is required"),
  issuingAuthority: z.string().trim().min(1, "Issuing authority is required"),
  issueDate: z.string().min(1, "Issue date is required"),
  expiryDate: z.string().min(1, "Expiry date is required"),
  file: z.instanceof(File).nullable(),
});

export const professionalDetailsSchema = z.object({
  experienceYears: z.number().int().min(0).max(50),
  specializations: z.array(z.string()).min(1, "Select at least one specialization"),
  certifications: z.array(certificationSchema).min(1, "Add at least one certification"),
  languages: z.array(z.string()).min(1, "Select at least one language"),
  assignedCities: z.array(z.string()).min(1, "Select at least one city"),
  serviceRadius: z.number().min(5).max(50),
  availability: z
    .record(z.string(), z.boolean())
    .refine((slots) => Object.values(slots).some(Boolean), { error: "Select at least one availability slot" }),
  hourlyRate: z.number().min(0, "Hourly rate must be 0 or more"),
  perInspectionRate: z.number().min(0, "Per-inspection rate must be 0 or more"),
});
// z.input for the same reason as PersonalInfoFormValues above.
export type ProfessionalDetailsFormValues = z.input<typeof professionalDetailsSchema>;

// --- Step 3: Documents ---
const requiredFile = z.instanceof(File).nullable().refine((f) => f !== null, { error: "This document is required" });
const optionalFile = z.instanceof(File).nullable();

export const documentsSchema = z.object({
  documents: z.object({
    aadhaarFront: requiredFile,
    aadhaarBack: requiredFile,
    panCard: requiredFile,
    drivingLicenseFront: requiredFile,
    drivingLicenseBack: requiredFile,
    recentPhoto: requiredFile,
    addressProof: optionalFile,
    policeVerification: optionalFile,
  }),
  backgroundVerificationStatus: z.enum(["pending", "in_progress", "verified", "rejected"]),
  adminNotes: z.string().optional(),
});
// z.input — same reasoning as PersonalInfoFormValues (required-file
// fields narrow to non-null in the parsed output, but the live form
// state legitimately holds null before a document is uploaded).
export type DocumentsFormValues = z.input<typeof documentsSchema>;

// --- Step 4: Bank & Payout Details ---
export const bankDetailsSchema = z
  .object({
    bankAccountHolderName: z.string().trim().min(2, "Account holder name is required"),
    bankName: z.string().trim().min(1, "Select a bank"),
    accountNumber: z.string().regex(/^\d{9,18}$/, "Account number must be 9–18 digits"),
    confirmAccountNumber: z.string().min(1, "Confirm the account number"),
    ifscCode: z.string().regex(ifscRegex, "Enter a valid IFSC code"),
    branchName: z.string().trim().min(1, "Branch is required"),
    accountType: z.enum(["savings", "current"]),
    upiId: z.string().optional(),
    commissionPercent: z.number().min(40).max(90),
    payoutFrequency: z.enum(["weekly", "biweekly", "monthly"], { error: "Select a payout frequency" }),
    tdsApplicable: z.boolean(),
    agreementFile: z.instanceof(File).nullable().refine((f) => f !== null, { error: "Upload the signed service agreement" }),
    agreementSignedConsent: z.literal(true, { error: "Confirm the service agreement has been signed" }),
    bgVerificationConsent: z.literal(true, { error: "Confirm background verification consent was obtained" }),
    bankDetailsConfirmed: z.literal(true, { error: "Confirm the bank details are correct" }),
  })
  .refine((data) => data.accountNumber === data.confirmAccountNumber, {
    error: "Account numbers don't match",
    path: ["confirmAccountNumber"],
  });
// z.input — same reasoning as PersonalInfoFormValues (agreementFile is
// null before the user uploads the signed PDF).
export type BankDetailsFormValues = z.input<typeof bankDetailsSchema>;
