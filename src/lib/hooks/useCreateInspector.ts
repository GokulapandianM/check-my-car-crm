import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api/mockClient";
import type { CreateInspectorInput } from "@/lib/mock/inspectors";
import type { Inspector } from "@/types/inspector";

interface CreateInspectorResponse {
  success: true;
  inspector: Inspector;
}

export function useCreateInspector() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateInspectorInput) =>
      apiFetch<CreateInspectorResponse>("/api/inspectors", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["inspectors"] });
      toast.success(`Inspector ${data.inspector.id} created successfully`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create inspector");
    },
  });
}
