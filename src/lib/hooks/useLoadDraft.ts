import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/mockClient";

interface LoadDraftResponse {
  success: true;
  draftId: string;
  data: unknown;
}

export function useLoadDraft(draftId: string | undefined) {
  return useQuery({
    queryKey: ["onboarding-draft", draftId],
    queryFn: () => apiFetch<LoadDraftResponse>(`/api/inspectors/draft/${draftId}`),
    enabled: Boolean(draftId),
  });
}
