import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminInspectorsApi } from "@/lib/api/adminInspectors.api";
import type { ApiError } from "@/types/api.types";
import type { UploadedDocument } from "@/types/onboarding";

// Uploads a file to the backend the moment it's picked, so the form only
// ever holds already-stored documents (keys survive a page reload; File
// objects don't).
export function useUploadDocument() {
  return useMutation({
    mutationFn: async (file: File): Promise<UploadedDocument> => {
      const result = await adminInspectorsApi.uploadDocument(file);
      return {
        key: result.key,
        url: result.url,
        fileName: file.name,
        sizeBytes: file.size,
        contentType: file.type,
      };
    },
    onError: (error: ApiError) => {
      toast.error(error.message || "Upload failed. Please try again.");
    },
  });
}

// Opens a stored document in a new tab with a freshly minted link (the
// stored presigned URL may have expired). The tab is opened synchronously
// so popup blockers allow it, then pointed at the real URL.
export async function openUploadedDocument(doc: UploadedDocument): Promise<void> {
  const tab = window.open("", "_blank");
  try {
    const { url } = await adminInspectorsApi.getDocumentUrl(doc.key);
    if (tab) tab.location.href = url;
    else window.location.href = url;
  } catch {
    tab?.close();
    toast.error("Couldn't open the document. Please try again.");
  }
}
