import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api/mockClient";
import { useInspectorOnboardingStore } from "@/lib/store/inspectorOnboardingStore";

interface IfscLookupResponse {
  success: true;
  bankName: string;
  branchName: string;
}

// A mutation, not a query — the lookup fires imperatively on the IFSC
// field's onBlur (BankDetailsForm's `onIfscBlur` prop), not reactively
// off a query key the way a normal GET-backed useQuery would.
export function useIfscLookup() {
  const updateField = useInspectorOnboardingStore((s) => s.updateField);

  return useMutation({
    mutationFn: (ifsc: string) => apiFetch<IfscLookupResponse>(`/api/ifsc/${ifsc}`),
    onSuccess: (data) => {
      updateField("bankName", data.bankName);
      updateField("branchName", data.branchName);
      toast.success(`Branch found: ${data.branchName}`);
    },
    onError: () => {
      toast.error("Couldn't find that IFSC code");
    },
  });
}
