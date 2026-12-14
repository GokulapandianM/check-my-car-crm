"use client";

import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminReportsApi } from "@/lib/api/adminReports.api";
import type { ApiError } from "@/types/api.types";

export function useAdminDownloadReport(reportId: string | null) {
  return useMutation({
    mutationFn: async () => {
      // Open the tab synchronously (inside the click's call stack), then
      // redirect it once the URL resolves — mobile browsers block
      // window.open() called after an awaited fetch since the user
      // gesture has already "expired" by then; desktop browsers don't
      // enforce this as strictly, which is why it only broke on mobile.
      const tab = window.open("", "_blank", "noopener,noreferrer");
      try {
        const { url } = await adminReportsApi.getDownloadUrl(reportId as string);
        if (tab) {
          tab.location.href = url;
        } else {
          window.location.href = url;
        }
        return { url };
      } catch (err) {
        tab?.close();
        throw err;
      }
    },
    onError: (err) => toast.error((err as unknown as ApiError)?.message ?? "Couldn't download report"),
  });
}
