import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api/mockClient";

interface SendOtpResponse {
  success: true;
  message: string;
}

export function useSendOtp() {
  return useMutation({
    mutationFn: (phone: string) =>
      apiFetch<SendOtpResponse>("/api/otp/send", {
        method: "POST",
        body: JSON.stringify({ phone }),
      }),
    onSuccess: (data) => {
      toast.success(data.message);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to send OTP");
    },
  });
}
