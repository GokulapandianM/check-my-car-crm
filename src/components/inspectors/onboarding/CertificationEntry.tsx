"use client";

import { useState } from "react";
import { Eye, Loader2, UploadCloud, X } from "lucide-react";
import toast from "react-hot-toast";
import { openUploadedDocument, useUploadDocument } from "@/lib/hooks/useUploadDocument";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { OnboardingCertification } from "@/types/onboarding";

// Reuses Inspector Management's own certification vocabulary
// (INSPECTOR_CERTIFICATIONS) for continuity, plus the mega-prompt's two
// additions (Manufacturer Certified, Other — free text).
const PRESET_OPTIONS = ["ASE Level 1", "ASE Level 2", "BIS Certified", "NABL Accredited", "EV Specialist", "Manufacturer Certified"];

// Within 6 months, matching the mega-prompt's expiry-warning window.
const EXPIRY_WARNING_DAYS = 182;

function daysUntil(dateStr: string): number | null {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export interface CertificationEntryProps {
  certification: OnboardingCertification;
  onChange: (patch: Partial<OnboardingCertification>) => void;
  onDelete: () => void;
}

/** One dynamic certification row — name (dropdown + "Other" free text), authority, issue/expiry dates, certificate upload, delete. */
export function CertificationEntry({ certification, onChange, onDelete }: CertificationEntryProps) {
  // Whether "Other" is the active dropdown choice — kept as its own bit
  // of UI state because `certification.name` alone can't tell "nothing
  // selected yet" apart from "Other selected, no custom text typed yet"
  // (both are an empty string).
  const [otherSelected, setOtherSelected] = useState(
    certification.name !== "" && !PRESET_OPTIONS.includes(certification.name)
  );
  const upload = useUploadDocument();
  const expiryDays = daysUntil(certification.expiryDate);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Certificate must be under 10MB");
      return;
    }
    const uploaded = await upload.mutateAsync(file).catch(() => null);
    if (uploaded) onChange({ file: uploaded });
  }
  const expiringSoon = expiryDays != null && expiryDays >= 0 && expiryDays <= EXPIRY_WARNING_DAYS;

  return (
    <div className="relative rounded-xl border border-border p-3.5">
      <button
        type="button"
        aria-label="Remove certification"
        onClick={onDelete}
        className="absolute right-3 top-3 text-muted-foreground hover:text-primary"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="grid grid-cols-1 gap-3 pr-6 sm:grid-cols-2">
        <div>
          <Select
            value={otherSelected ? "Other" : certification.name}
            onValueChange={(value) => {
              setOtherSelected(value === "Other");
              onChange({ name: value === "Other" ? "" : value });
            }}
          >
            <SelectTrigger className="h-[42px] rounded-[9px] text-[13.5px]">
              <SelectValue placeholder="Certification Name" />
            </SelectTrigger>
            <SelectContent>
              {PRESET_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
          {otherSelected && (
            <Input
              value={certification.name}
              onChange={(e) => onChange({ name: e.target.value })}
              placeholder="Enter certification name"
              className="mt-2 h-[42px] rounded-[9px] text-[13.5px]"
            />
          )}
        </div>
        <Input
          value={certification.issuingAuthority}
          onChange={(e) => onChange({ issuingAuthority: e.target.value })}
          placeholder="Issuing Authority"
          className="h-[42px] rounded-[9px] text-[13.5px]"
        />
        <Input
          type="date"
          value={certification.issueDate}
          onChange={(e) => onChange({ issueDate: e.target.value })}
          className="h-[42px] rounded-[9px] text-[13.5px]"
        />
        <Input
          type="date"
          value={certification.expiryDate}
          onChange={(e) => onChange({ expiryDate: e.target.value })}
          className="h-[42px] rounded-[9px] text-[13.5px]"
        />
        <div className="col-span-full flex gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={upload.isPending}
            onClick={() => document.getElementById(`cert-file-${certification.id}`)?.click()}
            className="h-10 min-w-0 flex-1 gap-1.5 rounded-[9px] border-dashed text-[12.5px] text-muted-foreground"
          >
            {upload.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
            <span className="truncate">
              {upload.isPending ? "Uploading…" : certification.file ? certification.file.fileName : "Upload Certificate (PDF or image)"}
            </span>
          </Button>
          {certification.file && !upload.isPending && (
            <Button
              type="button"
              variant="outline"
              onClick={() => certification.file && void openUploadedDocument(certification.file)}
              className="h-10 shrink-0 gap-1 rounded-[9px] text-[12.5px]"
            >
              <Eye className="h-3.5 w-3.5" /> View
            </Button>
          )}
        </div>
        <input
          id={`cert-file-${certification.id}`}
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      {expiringSoon && (
        <div className="mt-2.5 rounded-[8px] bg-[#FEF3C7] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#B45309]">
          Expires in {expiryDays} days
        </div>
      )}
    </div>
  );
}
