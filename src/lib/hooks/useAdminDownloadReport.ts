"use client";

import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminReportsApi } from "@/lib/api/adminReports.api";
import type { ApiError } from "@/types/api.types";

export function useAdminDownloadReport(reportId: string | null) {
  return useMutation({
    mutationFn: () => adminReportsApi.getDownloadUrl(reportId as string),
    onSuccess: ({ url }) => window.open(url, "_blank", "noopener,noreferrer"),
    onError: (err) => toast.error((err as unknown as ApiError)?.message ?? "Couldn't download report"),
  });
}
