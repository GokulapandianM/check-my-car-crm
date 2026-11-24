"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MapPin } from "lucide-react";
import {
  professionalDetailsSchema,
  type ProfessionalDetailsFormValues,
} from "@/lib/validations/inspectorOnboarding";
import { useInspectorOnboardingStore, type OnboardingData } from "@/lib/store/inspectorOnboardingStore";
import { useInspectors } from "@/lib/hooks/useInspectors";
import { INSPECTOR_CITIES } from "@/lib/mock/inspectors";
import { PillGroup } from "./PillGroup";
import { CertificationList } from "./CertificationList";
import { AvailabilityScheduleGrid } from "./AvailabilityScheduleGrid";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

const SPECIALIZATION_OPTIONS = ["Sedan", "SUV", "Hatchback", "Luxury", "Commercial", "EV", "Two-wheeler"];
const LANGUAGE_OPTIONS = [
  "English", "Hindi", "Tamil", "Telugu", "Kannada", "Marathi", "Gujarati", "Bengali", "Punjabi", "Malayalam",
];
// Chennai-only launch — see INSPECTOR_CITIES.
const ASSIGNED_CITY_OPTIONS = INSPECTOR_CITIES;

const MIN_EXPERIENCE = 0;
const MAX_EXPERIENCE = 50;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-[12.5px] font-medium text-primary">{message}</p>;
}

export interface ProfessionalDetailsStepProps {
  onValidityChange: (valid: boolean) => void;
}

export function ProfessionalDetailsStep({ onValidityChange }: ProfessionalDetailsStepProps) {
  const {
    experienceYears, specializations, certifications, languages, assignedCities,
    serviceRadius, availability, hourlyRate, perInspectionRate, updateField,
  } = useInspectorOnboardingStore();

  // Preview only — the real id is assigned by the backend at creation
  // (Phase A's reconciliation: no "regenerate" button, since ids are
  // fully sequential/automatic in this mock, nothing to regenerate).
  const { data: allInspectorsData } = useInspectors({});
  const previewId = `insp_${(allInspectorsData?.total ?? 0) + 1}`;

  const {
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProfessionalDetailsFormValues>({
    resolver: zodResolver(professionalDetailsSchema),
    mode: "onChange",
    defaultValues: {
      experienceYears, specializations, certifications, languages, assignedCities,
      serviceRadius, availability, hourlyRate, perInspectionRate,
    },
  });

  const values = watch();

  useEffect(() => {
    onValidityChange(professionalDetailsSchema.safeParse(values).success);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  // Step 2's field names are a direct subset of the store's OnboardingData
  // (same names, same types) — this keeps every field's RHF state and
  // Zustand state in sync with one call instead of two per field. The
  // `as never` bridges react-hook-form's own conditional Path/PathValue
  // generics, which don't unify cleanly through a wrapper's generic K —
  // every call site below still gets full type-checking against the real
  // field types, only this one internal RHF handoff is loosened.
  function setBoth<K extends keyof ProfessionalDetailsFormValues & keyof OnboardingData>(
    field: K,
    value: ProfessionalDetailsFormValues[K] & OnboardingData[K]
  ) {
    setValue(field as never, value as never, { shouldValidate: true });
    updateField(field, value);
  }

  function adjustExperience(delta: number) {
    const next = Math.min(MAX_EXPERIENCE, Math.max(MIN_EXPERIENCE, (values.experienceYears ?? 0) + delta));
    setBoth("experienceYears", next);
  }

  return (
    <div className="flex flex-col gap-[18px]">
      <h3 className="text-[17px] font-bold text-foreground">Professional Details</h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label className="mb-2 block text-[13px] font-semibold">Inspector ID</Label>
          <div className="flex h-12 items-center rounded-[10px] bg-background px-[15px] font-mono text-[13.5px] text-muted-foreground">
            {previewId} <span className="ml-2 text-[11px]">(auto-assigned on creation)</span>
          </div>
        </div>
        <div>
          <Label className="mb-2 block text-[13px] font-semibold">Experience (Years)</Label>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => adjustExperience(-1)}
              className="h-12 w-12 shrink-0 rounded-[10px] text-lg font-bold"
            >
              −
            </Button>
            <Input readOnly value={values.experienceYears ?? 0} className="h-12 rounded-[10px] text-center text-[14.5px]" />
            <Button
              type="button"
              variant="outline"
              onClick={() => adjustExperience(1)}
              className="h-12 w-12 shrink-0 rounded-[10px] text-lg font-bold"
            >
              +
            </Button>
          </div>
        </div>
      </div>

      <div>
        <Label className="mb-2 block text-[13px] font-semibold">Specialization</Label>
        <PillGroup
          multi
          options={SPECIALIZATION_OPTIONS}
          value={values.specializations ?? []}
          onChange={(v) => setBoth("specializations", v)}
        />
        <FieldError message={errors.specializations?.message} />
      </div>

      <div>
        <Label className="mb-2 block text-[13px] font-semibold">Languages Spoken</Label>
        <PillGroup multi options={LANGUAGE_OPTIONS} value={values.languages ?? []} onChange={(v) => setBoth("languages", v)} />
        <FieldError message={errors.languages?.message} />
      </div>

      <div>
        <CertificationList
          certifications={values.certifications ?? []}
          onChange={(v) => setBoth("certifications", v)}
        />
        {/* Array-level min-length errors put a plain string on the field's
            own .message, but RHF's inferred type for array fields is
            broader — this narrow cast reflects that known-safe case. */}
        <FieldError message={errors.certifications?.message as string | undefined} />
      </div>

      <div>
        <Label className="mb-2 block text-[13px] font-semibold">Assigned Cities</Label>
        <PillGroup
          multi
          options={ASSIGNED_CITY_OPTIONS}
          value={values.assignedCities ?? []}
          onChange={(v) => setBoth("assignedCities", v)}
        />
        <FieldError message={errors.assignedCities?.message} />
      </div>

      <div>
        <Label className="mb-2 block text-[13px] font-semibold">
          Service Radius — <span className="text-primary">{values.serviceRadius ?? 5} km</span>
        </Label>
        <input
          type="range"
          min={5}
          max={50}
          value={values.serviceRadius ?? 5}
          onChange={(e) => setBoth("serviceRadius", Number(e.target.value))}
          className="w-full accent-primary"
        />
        <p className="mt-1.5 text-[12px] text-muted-foreground">
          Inspector can serve within {values.serviceRadius ?? 5}km radius
        </p>
        <div className="mt-2.5 flex h-[110px] items-center justify-center gap-1.5 rounded-[10px] border border-border bg-gradient-to-br from-[#EEF2F7] to-[#E5E7EB] text-[12px] text-muted-foreground">
          <MapPin className="h-[18px] w-[18px]" strokeWidth={1.8} /> Map preview
        </div>
      </div>

      <div>
        <Label className="mb-2 block text-[13px] font-semibold">Availability Schedule</Label>
        <AvailabilityScheduleGrid value={values.availability ?? {}} onChange={(v) => setBoth("availability", v)} />
        {/* Same known-safe case as certifications above — the record
            field's refine puts a plain string on the top-level .message. */}
        <FieldError message={errors.availability?.message as string | undefined} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label className="mb-2 block text-[13px] font-semibold">Hourly Rate</Label>
          <div className="flex items-center gap-2">
            <span className="flex h-12 shrink-0 items-center rounded-[10px] bg-background px-3 font-semibold text-muted-foreground">
              ₹
            </span>
            <Input
              type="number"
              min={0}
              value={values.hourlyRate ?? 0}
              onChange={(e) => setBoth("hourlyRate", Number(e.target.value))}
              className="h-12 rounded-[10px] text-[14.5px]"
            />
          </div>
          <FieldError message={errors.hourlyRate?.message} />
        </div>
        <div>
          <Label className="mb-2 block text-[13px] font-semibold">Per Inspection Rate</Label>
          <div className="flex items-center gap-2">
            <span className="flex h-12 shrink-0 items-center rounded-[10px] bg-background px-3 font-semibold text-muted-foreground">
              ₹
            </span>
            <Input
              type="number"
              min={0}
              value={values.perInspectionRate ?? 0}
              onChange={(e) => setBoth("perInspectionRate", Number(e.target.value))}
              className="h-12 rounded-[10px] text-[14.5px]"
            />
          </div>
          <FieldError message={errors.perInspectionRate?.message} />
        </div>
      </div>
      <p className="-mt-2 text-[11.5px] text-muted-foreground">
        Inspectors receive commission per completed booking (set in Step 4).
      </p>
    </div>
  );
}
