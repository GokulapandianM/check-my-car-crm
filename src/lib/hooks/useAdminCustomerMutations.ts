"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminUsersApi } from "@/lib/api/adminUsers.api";
import type { ApiError } from "@/types/api.types";

function errorMessage(err: unknown, fallback: string): string {
  return (err as unknown as ApiError)?.message || fallback;
}

export function useUpdateCustomerStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, isActive, reason }: { userId: string; isActive: boolean; reason: string }) =>
      adminUsersApi.updateStatus(userId, isActive, reason),
    onSuccess: (user) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast.success(user.isActive ? `${user.fullName} reactivated` : `${user.fullName} suspended`);
    },
    onError: (err) => toast.error(errorMessage(err, "Couldn't update account status")),
  });
}

export function useUpdateCustomerNotesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, adminNotes }: { userId: string; adminNotes: string }) =>
      adminUsersApi.updateNotes(userId, adminNotes),
    onSuccess: (user) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users", "detail", user._id] });
      toast.success("Note saved");
    },
    onError: (err) => toast.error(errorMessage(err, "Couldn't save note")),
  });
}
