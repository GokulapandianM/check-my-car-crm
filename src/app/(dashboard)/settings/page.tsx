"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Building2, Eye, EyeOff, IndianRupee, KeyRound, Loader2, MapPin, UserRound } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { authApi } from "@/lib/api/auth.api";
import { settingsApi } from "@/lib/api/settings.api";
import { useCitiesQuery } from "@/lib/hooks/useCitiesQuery";
import { useAuthStore } from "@/lib/store/authStore";
import { formatINR } from "@/lib/utils/currency";
import {
  changePasswordSchema,
  profileSchema,
  type ChangePasswordFormValues,
  type ProfileFormValues,
} from "@/lib/validations/settings";
import type { ApiError } from "@/types/api.types";

const ROLE_LABELS: Record<string, string> = { admin: "Admin", super_admin: "Super Admin" };

// Mirrors check-my-car-api's bookings/config/pricing.config.ts — the
// server is the source of truth for what's charged; this is a read-only
// reference for the team.
const PRICES = [
  { service: "Used Car Inspection", five: 1999, seven: 2499 },
  { service: "New Car PDI", five: 2499, seven: 2999 },
];

const BUSINESS = [
  { label: "Business name", value: "Check My Car" },
  { label: "Support phone", value: "+91 97901 63505" },
  { label: "Website", value: "www.checkmycar.co.in" },
  { label: "Payments", value: "Razorpay (Live)" },
];

function errorMessage(err: unknown, fallback: string): string {
  return (err as unknown as ApiError)?.message || fallback;
}

function formatDate(iso: string | null | undefined, withTime = false): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  });
}

function Section({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[14px] border border-border bg-white p-5 lg:p-6">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-primary/10 text-primary">
          {icon}
        </div>
        <div>
          <h2 className="font-heading text-[16px] font-bold text-foreground">{title}</h2>
          <p className="text-[12.5px] text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-[12.5px] font-medium text-primary">{message}</p>;
}

function ReadOnlyRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-border py-2.5 last:border-0">
      <span className="text-[13px] text-muted-foreground">{label}</span>
      <span className="text-right text-[13px] font-semibold text-foreground">{value}</span>
    </div>
  );
}

function ProfileSection() {
  const setAdminName = useAuthStore((s) => s.setAdminName);
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => authApi.me().then((r) => r.user),
  });

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: "" },
  });
  useEffect(() => {
    if (data) form.reset({ fullName: data.fullName });
  }, [data, form]);

  const save = useMutation({
    mutationFn: (values: ProfileFormValues) => settingsApi.updateName(values.fullName.trim()),
    onSuccess: (_res, values) => {
      setAdminName(values.fullName.trim());
      refetch();
      toast.success("Profile updated");
    },
    onError: (err) => toast.error(errorMessage(err, "Couldn't update profile")),
  });

  return (
    <Section icon={<UserRound className="h-[18px] w-[18px]" />} title="My profile" subtitle="Your admin account details">
      {isLoading || !data ? (
        <div className="space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <>
          <form onSubmit={form.handleSubmit((v) => save.mutate(v))} className="mb-4">
            <Label htmlFor="fullName" className="text-[12.5px] font-semibold">
              Full name
            </Label>
            <div className="mt-1.5 flex gap-2">
              <Input id="fullName" className="h-10 rounded-[12px]" {...form.register("fullName")} />
              <Button
                type="submit"
                disabled={!form.formState.isDirty || save.isPending}
                className="h-10 rounded-[10px] px-5"
              >
                {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
              </Button>
            </div>
            <FieldError message={form.formState.errors.fullName?.message} />
          </form>
          <ReadOnlyRow label="Email" value={data.email || "—"} />
          <ReadOnlyRow label="Phone" value={data.phone || "—"} />
          <ReadOnlyRow
            label="Role"
            value={
              <span className="rounded bg-primary/10 px-2 py-0.5 text-[11px] font-bold tracking-[0.04em] text-primary">
                {(ROLE_LABELS[data.role] ?? data.role).toUpperCase()}
              </span>
            }
          />
          <ReadOnlyRow label="Last login" value={formatDate(data.lastLoginAt, true)} />
          <ReadOnlyRow label="Member since" value={formatDate(data.createdAt)} />
        </>
      )}
    </Section>
  );
}

function PasswordInput({
  id,
  label,
  error,
  registration,
}: {
  id: string;
  label: string;
  error?: string;
  registration: UseFormRegisterReturn;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <Label htmlFor={id} className="text-[12.5px] font-semibold">
        {label}
      </Label>
      <div className="relative mt-1.5">
        <Input
          id={id}
          type={show ? "text" : "password"}
          autoComplete={id === "currentPassword" ? "current-password" : "new-password"}
          className="h-10 rounded-[12px] pr-10"
          {...registration}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      <FieldError message={error} />
    </div>
  );
}

function SecuritySection() {
  const router = useRouter();
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const { errors } = form.formState;

  const change = useMutation({
    mutationFn: (v: ChangePasswordFormValues) => settingsApi.changePassword(v.currentPassword, v.newPassword),
    onSuccess: () => {
      // The server signs out every device on a password change.
      toast.success("Password changed — please log in again");
      clearAuth();
      router.push("/login");
    },
    onError: (err) => toast.error(errorMessage(err, "Couldn't change password")),
  });

  return (
    <Section
      icon={<KeyRound className="h-[18px] w-[18px]" />}
      title="Change password"
      subtitle="You'll be logged out of every device afterwards"
    >
      <form onSubmit={form.handleSubmit((v) => change.mutate(v))} className="space-y-4">
        <PasswordInput
          id="currentPassword"
          label="Current password"
          error={errors.currentPassword?.message}
          registration={form.register("currentPassword")}
        />
        <PasswordInput
          id="newPassword"
          label="New password"
          error={errors.newPassword?.message}
          registration={form.register("newPassword")}
        />
        <PasswordInput
          id="confirmPassword"
          label="Confirm new password"
          error={errors.confirmPassword?.message}
          registration={form.register("confirmPassword")}
        />
        <p className="text-[12px] text-muted-foreground">
          At least 8 characters, with one uppercase letter and one number.
        </p>
        <Button type="submit" disabled={change.isPending} className="h-10 rounded-[10px] px-5">
          {change.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Update password"}
        </Button>
      </form>
    </Section>
  );
}

function PricingSection() {
  return (
    <Section
      icon={<IndianRupee className="h-[18px] w-[18px]" />}
      title="Service pricing"
      subtitle="What customers are charged on the website (all-inclusive)"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-border text-left text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
              <th className="pb-2">Service</th>
              <th className="pb-2 text-right">5 Seater</th>
              <th className="pb-2 text-right">7 Seater</th>
            </tr>
          </thead>
          <tbody>
            {PRICES.map((p) => (
              <tr key={p.service} className="border-b border-border last:border-0">
                <td className="py-3 font-semibold text-foreground">{p.service}</td>
                <td className="py-3 text-right font-semibold">{formatINR(p.five)}</td>
                <td className="py-3 text-right font-semibold">{formatINR(p.seven)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[12px] text-muted-foreground">
        Prices are fixed on the server so the website and payments always match. Ask your developer to change them.
      </p>
    </Section>
  );
}

function BusinessSection() {
  const { data: cities, isLoading } = useCitiesQuery();
  return (
    <Section
      icon={<Building2 className="h-[18px] w-[18px]" />}
      title="Business"
      subtitle="Shown on receipts, reports and the website"
    >
      {BUSINESS.map((b) => (
        <ReadOnlyRow key={b.label} label={b.label} value={b.value} />
      ))}
      <div className="mt-4">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" /> Operating cities
        </div>
        {isLoading ? (
          <Skeleton className="h-7 w-40" />
        ) : (
          <div className="flex flex-wrap gap-2">
            {(cities ?? []).map((c) => (
              <span
                key={c._id}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-[12.5px] font-semibold"
              >
                <span className={`h-1.5 w-1.5 rounded-full ${c.isActive ? "bg-[#16A34A]" : "bg-muted-foreground"}`} />
                {c.name}
              </span>
            ))}
            {cities?.length === 0 && <span className="text-[13px] text-muted-foreground">No active cities</span>}
          </div>
        )}
      </div>
    </Section>
  );
}

export default function SettingsPage() {
  return (
    <div className="space-y-5">
      <PageHeader title="Settings" subtitle="Manage your account and view business configuration" />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ProfileSection />
        <SecuritySection />
        <PricingSection />
        <BusinessSection />
      </div>
    </div>
  );
}
