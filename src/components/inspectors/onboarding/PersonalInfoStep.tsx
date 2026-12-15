"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { personalInfoSchema, type PersonalInfoFormValues } from "@/lib/validations/inspectorOnboarding";
import { useInspectorOnboardingStore } from "@/lib/store/inspectorOnboardingStore";
import { ProfilePhotoUpload } from "./ProfilePhotoUpload";
import { PillGroup } from "./PillGroup";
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
    profilePhoto, fullName, dateOfBirth, gender, phone, email,
    alternatePhone, addressLine1, addressLine2, city, state: stateName, pincode, updateField,
  } = useInspectorOnboardingStore();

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
      email,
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
  }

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
          </div>
          <FieldError message={errors.phone?.message} />
        </div>

        <div>
          <Label className="mb-2 block text-[13px] font-semibold">Email Address</Label>
          <Input
            type="email"
            placeholder="name@email.com"
            className="h-12 rounded-[10px] text-[14.5px]"
            {...register("email", { onChange: (e) => updateField("email", e.target.value) })}
          />
          <FieldError message={errors.email?.message} />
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
    </div>
  );
}
