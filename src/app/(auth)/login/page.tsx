"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/lib/store/authStore";
import type { ApiError } from "@/types/api.types";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await login({ emailOrPhone, password });
      router.push("/");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : (err as ApiError)?.message || "Something went wrong. Please try again.";
      setError(message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-charcoal px-6">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center justify-center gap-[3px]">
          <span className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-white">
            Check My Car
          </span>
          <span className="mb-1 inline-block h-2 w-2 rounded-full bg-primary" />
          <span className="ml-2 rounded border border-[#374151] px-1.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-muted-foreground">
            ADMIN
          </span>
        </div>

        <div className="rounded-2xl border border-[#1F2937] bg-white p-7 shadow-[0_20px_50px_rgba(0,0,0,0.25)]">
          <h1 className="mb-1 font-heading text-xl font-bold text-foreground">Admin Login</h1>
          <p className="mb-6 text-[13px] text-muted-foreground">
            Sign in to the operations console.
          </p>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <Label htmlFor="emailOrPhone">Email or Phone</Label>
              <Input
                id="emailOrPhone"
                type="text"
                placeholder="admin@carboy.in"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                required
                className="h-11 rounded-[10px]"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-11 rounded-[10px]"
              />
            </div>
            {error && <p className="text-[13px] font-medium text-destructive">{error}</p>}
            <Button type="submit" className="h-11 w-full rounded-[10px]" disabled={isSubmitting}>
              {isSubmitting ? "Signing in…" : "Sign In"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
