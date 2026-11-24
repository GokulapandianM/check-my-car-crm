import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api/mockClient";
import { useInspectorOnboardingStore } from "@/lib/store/inspectorOnboardingStore";

interface VerifyUpiResponse {
  success: true;
  verified: true;
}

export function useVerifyUpi() {
  const updateField = useInspectorOnboardingStore((s) => s.updateField);

  return useMutation({
    mutationFn: (upiId: string) =>
      apiFetch<VerifyUpiResponse>("/api/upi/verify", {
        method: "POST",
        body: JSON.stringify({ upiId }),
      }),
    onSuccess: () => {
      updateField("isUpiVerified", true);
      toast.success("UPI ID verified");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Couldn't verify that UPI ID");
    },
  });
}
