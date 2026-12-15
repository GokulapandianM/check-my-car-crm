"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  documentsSchema,
  type DocumentsFormValues,
} from "@/lib/validations/inspectorOnboarding";
import { useInspectorOnboardingStore } from "@/lib/store/inspectorOnboardingStore";
import { DocumentUploadCard } from "./DocumentUploadCard";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  OnboardingBackgroundVerificationStatus,
  OnboardingDocumentKey,
  UploadedDocument,
} from "@/types/onboarding";

interface DocumentFieldDef {
  key: OnboardingDocumentKey;
  label: string;
  description?: string;
  required: boolean;
}

// One upload per document — a single PDF or a photo/scan holding both
// sides is fine.
const DOCUMENT_FIELDS: DocumentFieldDef[] = [
  { key: "aadhaar", label: "Aadhaar Card", description: "PDF or image (both sides)", required: true },
  { key: "drivingLicense", label: "Driving Licence", description: "PDF or image (both sides)", required: true },
  { key: "panCard", label: "PAN Card", description: "PDF or image", required: true },
  { key: "policeVerification", label: "Police Verification", description: "Optional — can be added later", required: false },
];

const STATUS_OPTIONS: { value: OnboardingBackgroundVerificationStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "verified", label: "Verified" },
  { value: "rejected", label: "Rejected" },
];

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-[12.5px] font-medium text-primary">{message}</p>;
}

export interface DocumentsStepProps {
  onValidityChange: (valid: boolean) => void;
}

export function DocumentsStep({ onValidityChange }: DocumentsStepProps) {
  const { documents, backgroundVerificationStatus, adminNotes, updateDocument, updateField } =
    useInspectorOnboardingStore();

  const {
    setValue,
    watch,
    formState: { errors },
  } = useForm<DocumentsFormValues>({
    resolver: zodResolver(documentsSchema),
    mode: "onChange",
    defaultValues: { documents, backgroundVerificationStatus, adminNotes },
  });

  const values = watch();

  useEffect(() => {
    onValidityChange(documentsSchema.safeParse(values).success);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  function handleDocumentChange(key: OnboardingDocumentKey, file: UploadedDocument | null) {
    setValue(`documents.${key}`, file, { shouldValidate: true });
    updateDocument(key, file);
  }

  return (
    <div className="flex flex-col gap-[18px]">
      <h3 className="text-[17px] font-bold text-foreground">Documents &amp; Verification</h3>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {DOCUMENT_FIELDS.map((field) => (
          <div key={field.key}>
            <DocumentUploadCard
              label={field.label}
              description={field.description}
              required={field.required}
              file={values.documents?.[field.key] ?? null}
              onChange={(file) => handleDocumentChange(field.key, file)}
            />
            <FieldError message={errors.documents?.[field.key]?.message as string | undefined} />
          </div>
        ))}
      </div>

      <div>
        <Label className="mb-2 block text-[13px] font-semibold">Background Verification Status</Label>
        <Select
          value={values.backgroundVerificationStatus}
          onValueChange={(v) => {
            const status = v as OnboardingBackgroundVerificationStatus;
            setValue("backgroundVerificationStatus", status, { shouldValidate: true });
            updateField("backgroundVerificationStatus", status);
          }}
        >
          <SelectTrigger className="h-12 rounded-[10px] text-[14.5px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="mt-1.5 text-[11px] text-muted-foreground">
          Background verification typically takes 3–5 business days via a third-party agency.
        </p>
      </div>

      <div>
        <Label className="mb-2 block text-[13px] font-semibold">Admin Notes</Label>
        <Textarea
          value={values.adminNotes ?? ""}
          onChange={(e) => {
            setValue("adminNotes", e.target.value);
            updateField("adminNotes", e.target.value);
          }}
          placeholder="Any comments on verification…"
          className="min-h-[80px] rounded-[10px] text-[13.5px]"
        />
      </div>
    </div>
  );
}
