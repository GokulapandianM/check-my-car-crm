import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api/mockClient";
import { useInspectorOnboardingStore } from "@/lib/store/inspectorOnboardingStore";

interface SaveDraftResponse {
  success: true;
  draftId: string;
}

export function useSaveDraft() {
  const setDraftId = useInspectorOnboardingStore((s) => s.setDraftId);

  return useMutation({
    mutationFn: ({ draftId, data }: { draftId: string | null; data: unknown }) =>
      apiFetch<SaveDraftResponse>("/api/inspectors/draft", {
        method: "POST",
        body: JSON.stringify({ draftId, data }),
      }),
    onSuccess: (data) => {
      setDraftId(data.draftId);
      toast.success("Draft saved. You can resume later.");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to save draft");
    },
  });
}
