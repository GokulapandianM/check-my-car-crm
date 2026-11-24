"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { personalInfoSchema, type PersonalInfoFormValues } from "@/lib/validations/inspectorOnboarding";
import { useInspectorOnboardingStore } from "@/lib/store/inspectorOnboardingStore";
import { useVerifyEmail } from "@/lib/hooks/useVerifyEmail";
import { ProfilePhotoUpload } from "./ProfilePhotoUpload";
import { PillGroup } from "./PillGroup";
import { OtpModal } from "./OtpModal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
  "Uttarakhand", "West Bengal", "Delhi", "Jammu and Kashmir", "Ladakh", "Puducherry",
];

export interface PersonalInfoStepProps {
  onValidityChange: (valid: boolean) => void;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-[12.5px] font-medium text-primary">{message}</p>;
}

export function PersonalInfoStep({ onValidityChange }: PersonalInfoStepProps) {
  const {
    profilePhoto, fullName, dateOfBirth, gender, phone, isPhoneVerified, email, isEmailVerified,
    alternatePhone, addressLine1, addressLine2, city, state: stateName, pincode, updateField,
  } = useInspectorOnboardingStore();
  const verifyEmail = useVerifyEmail();
  const [otpOpen, setOtpOpen] = useState(false);

  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PersonalInfoFormValues>({
    resolver: zodResolver(personalInfoSchema),
    mode: "onChange",
    defaultValues: {
      profilePhoto,
      fullName,
      dateOfBirth,
      gender: gender ?? undefined,
      phone,
      isPhoneVerified: (isPhoneVerified as true) || undefined,
      email,
      isEmailVerified: (isEmailVerified as true) || undefined,
      alternatePhone,
      addressLine1,
      addressLine2,
      city,
      state: stateName,
      pincode,
    },
  });

  const values = watch();

  useEffect(() => {
    onValidityChange(personalInfoSchema.safeParse(values).success);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  function handlePhoneChange(raw: string) {
    const digitsOnly = raw.replace(/\D/g, "").slice(0, 10);
    setValue("phone", digitsOnly, { shouldValidate: true });
    updateField("phone", digitsOnly);
    if (values.isPhoneVerified) {
      setValue("isPhoneVerified", undefined as unknown as true, { shouldValidate: true });
      updateField("isPhoneVerified", false);
    }
  }

  function handlePhoneVerified() {
    setValue("isPhoneVerified", true, { shouldValidate: true });
    updateField("isPhoneVerified", true);
  }

  function handleVerifyEmail() {
    if (!values.email) return;
    verifyEmail.mutate(values.email, {
      onSuccess: () => setValue("isEmailVerified", true, { shouldValidate: true }),
    });
  }

  const isPhoneValidFormat = /^[6-9]\d{9}$/.test(values.phone ?? "");

  return (
    <div className="flex flex-col gap-[18px]">
      <h3 className="text-[17px] font-bold text-foreground">Personal Information</h3>

      <ProfilePhotoUpload
        photo={profilePhoto}
        onChange={(file) => {
          setValue("profilePhoto", file, { shouldValidate: true });
          updateField("profilePhoto", file);
        }}
      />
      <FieldError message={errors.profilePhoto?.message} />

      <div>
        <Label className="mb-2 block text-[13px] font-semibold">Full Name</Label>
        <Input
          placeholder="As per Aadhaar"
          className="h-12 rounded-[10px] text-[14.5px]"
          {...register("fullName", { onChange: (e) => updateField("fullName", e.target.value) })}
        />
        <FieldError message={errors.fullName?.message} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label className="mb-2 block text-[13px] font-semibold">Date of Birth</Label>
          <Input
            type="date"
            className="h-12 rounded-[10px] text-[14.5px]"
            {...register("dateOfBirth", { onChange: (e) => updateField("dateOfBirth", e.target.value) })}
          />
          <FieldError message={errors.dateOfBirth?.message} />
        </div>
        <div>
          <Label className="mb-2 block text-[13px] font-semibold">Gender</Label>
          <PillGroup
            options={["Male", "Female", "Other"]}
            value={values.gender ? values.gender[0].toUpperCase() + values.gender.slice(1) : ""}
            onChange={(v) => {
              const mapped = v.toLowerCase() as PersonalInfoFormValues["gender"];
              setValue("gender", mapped, { shouldValidate: true });
              updateField("gender", mapped);
            }}
          />
          <FieldError message={errors.gender?.message} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label className="mb-2 block text-[13px] font-semibold">Phone Number</Label>
          <div className="flex gap-2">
            <div className="flex h-12 shrink-0 items-center rounded-[10px] bg-background px-3.5 font-semibold text-muted-foreground">
              +91
            </div>
            <Input
              value={values.phone ?? ""}
              onChange={(e) => handlePhoneChange(e.target.value)}
              maxLength={10}
              inputMode="numeric"
              placeholder="98765 43210"
              className="h-12 flex-1 rounded-[10px] text-[14.5px]"
            />
            {values.isPhoneVerified ? (
              <div className="flex h-12 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] border-[1.5px] border-success/30 bg-[#DCFCE7] px-3.5 text-sm font-semibold text-success">
                <CheckCircle2 className="h-4 w-4" /> Verified
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setOtpOpen(true)}
                disabled={!isPhoneValidFormat}
                className="h-12 shrink-0 whitespace-nowrap rounded-[10px] border-[1.5px] border-primary px-4 text-[13px] font-semibold text-primary transition-colors disabled:cursor-not-allowed disabled:border-border disabled:text-muted-foreground"
              >
                Verify
              </button>
            )}
          </div>
          <FieldError message={errors.phone?.message} />
          {!errors.phone && errors.isPhoneVerified && !values.isPhoneVerified && (
            <FieldError message={errors.isPhoneVerified.message} />
          )}
        </div>

        <div>
          <Label className="mb-2 block text-[13px] font-semibold">Email Address</Label>
          <div className="flex gap-2">
            <Input
              type="email"
              placeholder="name@email.com"
              className="h-12 flex-1 rounded-[10px] text-[14.5px]"
              {...register("email", {
                onChange: (e) => {
                  updateField("email", e.target.value);
                  if (values.isEmailVerified) {
                    setValue("isEmailVerified", undefined as unknown as true, { shouldValidate: true });
                    updateField("isEmailVerified", false);
                  }
                },
              })}
            />
            {values.isEmailVerified ? (
              <div className="flex h-12 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] border-[1.5px] border-success/30 bg-[#DCFCE7] px-3.5 text-sm font-semibold text-success">
                <CheckCircle2 className="h-4 w-4" /> Verified
              </div>
            ) : (
              <button
                type="button"
                onClick={handleVerifyEmail}
                disabled={!values.email || !/\S+@\S+\.\S+/.test(values.email) || verifyEmail.isPending}
                className="flex h-12 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[10px] border-[1.5px] border-primary px-4 text-[13px] font-semibold text-primary transition-colors disabled:cursor-not-allowed disabled:border-border disabled:text-muted-foreground"
              >
                {verifyEmail.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Verify
              </button>
            )}
          </div>
          <FieldError message={errors.email?.message} />
          {!errors.email && errors.isEmailVerified && !values.isEmailVerified && (
            <FieldError message={errors.isEmailVerified.message} />
          )}
        </div>
      </div>

      <div>
        <Label className="mb-2 block text-[13px] font-semibold">
          Alternate Phone <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          className="h-12 rounded-[10px] text-[14.5px]"
          {...register("alternatePhone", { onChange: (e) => updateField("alternatePhone", e.target.value) })}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label className="mb-2 block text-[13px] font-semibold">Address Line 1</Label>
          <Input
            className="h-12 rounded-[10px] text-[14.5px]"
            {...register("addressLine1", { onChange: (e) => updateField("addressLine1", e.target.value) })}
          />
          <FieldError message={errors.addressLine1?.message} />
        </div>
        <div>
          <Label className="mb-2 block text-[13px] font-semibold">Address Line 2</Label>
          <Input
            className="h-12 rounded-[10px] text-[14.5px]"
            {...register("addressLine2", { onChange: (e) => updateField("addressLine2", e.target.value) })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <Label className="mb-2 block text-[13px] font-semibold">City</Label>
          <Input
            className="h-12 rounded-[10px] text-[14.5px]"
            {...register("city", { onChange: (e) => updateField("city", e.target.value) })}
          />
          <FieldError message={errors.city?.message} />
        </div>
        <div>
          <Label className="mb-2 block text-[13px] font-semibold">State</Label>
          <Select
            value={values.state}
            onValueChange={(v) => {
              setValue("state", v, { shouldValidate: true });
              updateField("state", v);
            }}
          >
            <SelectTrigger className="h-12 rounded-[10px] text-[14.5px]">
              <SelectValue placeholder="Select state" />
            </SelectTrigger>
            <SelectContent>
              {INDIAN_STATES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError message={errors.state?.message} />
        </div>
        <div>
          <Label className="mb-2 block text-[13px] font-semibold">Pincode</Label>
          <Input
            value={values.pincode ?? ""}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
              setValue("pincode", digits, { shouldValidate: true });
              updateField("pincode", digits);
            }}
            maxLength={6}
            inputMode="numeric"
            className="h-12 rounded-[10px] text-[14.5px]"
          />
          <FieldError message={errors.pincode?.message} />
        </div>
      </div>

      <OtpModal open={otpOpen} onOpenChange={setOtpOpen} phone={values.phone ?? ""} onVerified={handlePhoneVerified} />
    </div>
  );
}
