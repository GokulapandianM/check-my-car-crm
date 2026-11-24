import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api/mockClient";
import { useInspectorOnboardingStore } from "@/lib/store/inspectorOnboardingStore";

interface VerifyOtpResponse {
  success: true;
  verified: true;
}

export function useVerifyOtp() {
  const updateField = useInspectorOnboardingStore((s) => s.updateField);

  return useMutation({
    mutationFn: ({ phone, code }: { phone: string; code: string }) =>
      apiFetch<VerifyOtpResponse>("/api/otp/verify", {
        method: "POST",
        body: JSON.stringify({ phone, code }),
      }),
    onSuccess: () => {
      updateField("isPhoneVerified", true);
      toast.success("Phone number verified");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Invalid code");
    },
  });
}
