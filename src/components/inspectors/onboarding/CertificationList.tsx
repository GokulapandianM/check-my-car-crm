import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CertificationEntry } from "./CertificationEntry";
import type { OnboardingCertification } from "@/types/onboarding";

export interface CertificationListProps {
  certifications: OnboardingCertification[];
  onChange: (certifications: OnboardingCertification[]) => void;
}

function newCertification(): OnboardingCertification {
  return {
    id: `cert_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: "",
    issuingAuthority: "",
    issueDate: "",
    expiryDate: "",
    file: null,
  };
}

/** Dynamic certification list — at least 1 required (enforced by the Zod schema, not here), "Add Certification" appends a blank row. */
export function CertificationList({ certifications, onChange }: CertificationListProps) {
  function updateAt(id: string, patch: Partial<OnboardingCertification>) {
    onChange(certifications.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  function removeAt(id: string) {
    onChange(certifications.filter((c) => c.id !== id));
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[13px] font-semibold text-foreground">Certifications</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange([...certifications, newCertification()])}
          className="h-8 gap-1 rounded-lg text-[13px] text-primary hover:text-primary"
        >
          <Plus className="h-3.5 w-3.5" /> Add Certification
        </Button>
      </div>

      {certifications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-[12.5px] text-muted-foreground">
          No certifications added yet.
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {certifications.map((cert) => (
            <CertificationEntry
              key={cert.id}
              certification={cert}
              onChange={(patch) => updateAt(cert.id, patch)}
              onDelete={() => removeAt(cert.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
