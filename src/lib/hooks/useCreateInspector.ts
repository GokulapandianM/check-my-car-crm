import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminInspectorsApi, type CreateInspectorPayload } from "@/lib/api/adminInspectors.api";
import type { ApiError } from "@/types/api.types";

export function useCreateInspector() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateInspectorPayload) => adminInspectorsApi.createInspector(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["inspectors"] });
    },
    onError: (error: ApiError) => {
      toast.error(error.message || "Failed to create inspector");
    },
  });
}
