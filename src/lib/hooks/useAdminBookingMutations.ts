"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminBookingsApi } from "@/lib/api/adminBookings.api";
import type { ApiError } from "@/types/api.types";
import type { BulkActionResult } from "@/types/adminBooking.types";
import { formatINR } from "@/lib/utils/currency";

function errorMessage(err: unknown, fallback: string): string {
  return (err as unknown as ApiError)?.message || fallback;
}

function bulkResultToast(result: BulkActionResult, verb: string) {
  if (result.failed.length === 0) {
    toast.success(`${verb} ${result.succeeded.length} booking${result.succeeded.length === 1 ? "" : "s"}`);
    return;
  }
  if (result.succeeded.length === 0) {
    toast.error(`Couldn't ${verb.toLowerCase()} any bookings — ${result.failed[0].message}`);
    return;
  }
  toast(
    `${verb} ${result.succeeded.length} booking${result.succeeded.length === 1 ? "" : "s"}, ${result.failed.length} failed`,
    { icon: "⚠️" }
  );
}

export function useAssignInspectorMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookingId, inspectorId }: { bookingId: string; inspectorId: string }) =>
      adminBookingsApi.assignInspector(bookingId, inspectorId),
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success(`Inspector assigned to ${booking.bookingId}`);
    },
    onError: (err) => toast.error(errorMessage(err, "Couldn't assign inspector")),
  });
}

export function useUpdateAdminNotesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookingId, adminNotes }: { bookingId: string; adminNotes: string }) =>
      adminBookingsApi.updateNotes(bookingId, adminNotes),
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings", "detail", booking._id] });
      toast.success("Note saved");
    },
    onError: (err) => toast.error(errorMessage(err, "Couldn't save note")),
  });
}

export function useCancelBookingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookingId, reason }: { bookingId: string; reason?: string }) =>
      adminBookingsApi.cancelBooking(bookingId, reason),
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      const refund = booking.refundAmount ?? 0;
      toast.success(
        refund > 0
          ? `${booking.bookingId} cancelled — ${formatINR(refund)} refund`
          : `${booking.bookingId} cancelled`
      );
    },
    onError: (err) => toast.error(errorMessage(err, "Couldn't cancel booking")),
  });
}

export function useUpdateBookingStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      bookingId,
      status,
      adminNotes,
    }: {
      bookingId: string;
      status: Parameters<typeof adminBookingsApi.updateStatus>[1];
      adminNotes?: string;
    }) => adminBookingsApi.updateStatus(bookingId, status, adminNotes),
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success(`${booking.bookingId} marked ${booking.status}`);
    },
    onError: (err) => toast.error(errorMessage(err, "Couldn't update booking status")),
  });
}

export function useBulkAssignInspectorMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookingIds, inspectorId }: { bookingIds: string[]; inspectorId: string }) =>
      adminBookingsApi.bulkAssignInspector(bookingIds, inspectorId),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      bulkResultToast(result, "Assigned inspector to");
    },
    onError: (err) => toast.error(errorMessage(err, "Bulk assignment failed")),
  });
}

export function useBulkCancelMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookingIds, reason }: { bookingIds: string[]; reason?: string }) =>
      adminBookingsApi.bulkCancel(bookingIds, reason),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      bulkResultToast(result, "Cancelled");
    },
    onError: (err) => toast.error(errorMessage(err, "Bulk cancellation failed")),
  });
}
