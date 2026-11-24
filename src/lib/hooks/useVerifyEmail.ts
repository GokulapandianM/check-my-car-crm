import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api/mockClient";
import { useInspectorOnboardingStore } from "@/lib/store/inspectorOnboardingStore";

interface VerifyEmailResponse {
  success: true;
  verified: true;
  message: string;
}

export function useVerifyEmail() {
  const updateField = useInspectorOnboardingStore((s) => s.updateField);

  return useMutation({
    mutationFn: (email: string) =>
      apiFetch<VerifyEmailResponse>("/api/email/verify", {
        method: "POST",
        body: JSON.stringify({ email }),
      }),
    onSuccess: (data) => {
      updateField("isEmailVerified", true);
      toast.success(data.message);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to verify email");
    },
  });
}
