import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api/mockClient";

interface UploadDocumentResponse {
  success: true;
  url: string;
  fileName: string;
  sizeBytes: number;
  contentType: string;
}

export function useUploadDocument() {
  return useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      return apiFetch<UploadDocumentResponse>("/api/inspectors/upload", {
        method: "POST",
        body: formData,
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Upload failed");
    },
  });
}
