"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Inbox, Plus, Search, Users } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { ErrorState } from "@/components/common/ErrorState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminStatsQuery } from "@/lib/hooks/useAdminStatsQuery";
import { useAdminInspectorsQuery } from "@/lib/hooks/useAdminInspectorsQuery";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import type { AdminUser } from "@/types/admin.types";

const LIST_LIMIT = 100;

function initials(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?"
  );
}

function csvCell(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function downloadInspectorsCsv(inspectors: AdminUser[]) {
  const header = ["Name", "Email", "Phone", "Email Verified", "Phone Verified", "Status", "Member Since"];
  const rows = inspectors.map((i) => [
    i.fullName,
    i.email,
    i.phone,
    i.isEmailVerified ? "Yes" : "No",
    i.isPhoneVerified ? "Yes" : "No",
    i.isActive ? "Active" : "Inactive",
    new Date(i.createdAt).toLocaleDateString("en-IN"),
  ]);
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `inspectors-export-${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function InspectorCard({ inspector }: { inspector: AdminUser }) {
  return (
    <div className="rounded-xl border border-border bg-white p-5">
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-[#b91c25] text-[13px] font-bold text-white">
            {initials(inspector.fullName)}
          </div>
          <div>
            <div className="text-[14.5px] font-bold text-foreground">{inspector.fullName}</div>
            <div className="text-[11.5px] text-muted-foreground">
              Member since {new Date(inspector.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
            </div>
          </div>
        </div>
        <StatusBadge variant="accountStatus" status={inspector.isActive ? "active" : "inactive"} />
      </div>
      <div className="space-y-1.5 text-[12.5px] text-muted-foreground">
        <div className="flex items-center justify-between">
          <span>{inspector.email}</span>
          {inspector.isEmailVerified && <span className="text-[11px] font-semibold text-success">Verified</span>}
        </div>
        <div className="flex items-center justify-between">
          <span>{inspector.phone}</span>
          {inspector.isPhoneVerified && <span className="text-[11px] font-semibold text-success">Verified</span>}
        </div>
      </div>
    </div>
  );
}

// Explicitly scoped to "basic" per the brief — availability, ratings,
// jobs-today, certifications, and city assignment all have zero backing
// data on the backend (User accounts with role=inspector carry none of
// that), so this shows only what's real: account info and verification
// status. A full inspector management module (onboarding review,
// scheduling, earnings) would need its own backend build first.
export default function InspectorsPage() {
  const [searchInput, setSearchInput] = useState("");
  const search = useDebouncedValue(searchInput, 300);
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");

  const { data: dashboardStats } = useAdminStatsQuery();
  const inspectorsQuery = useAdminInspectorsQuery(LIST_LIMIT, {
    search: search || undefined,
    status: status === "all" ? undefined : status,
  });
  const inspectors = inspectorsQuery.data?.data ?? [];
  const verifiedCount = inspectors.filter((i) => i.isEmailVerified && i.isPhoneVerified).length;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Inspector Management"
        subtitle="Basic inspector accounts — scheduling, ratings, and job history aren't tracked yet"
        badge={
          <span className="rounded-full bg-[#DCFCE7] px-[11px] py-1 text-[12.5px] font-bold text-[#16A34A]">
            {dashboardStats?.inspectors.total ?? inspectorsQuery.data?.total ?? 0} Total
          </span>
        }
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              className="h-10 gap-1.5 rounded-[10px] text-[13.5px]"
              onClick={() => downloadInspectorsCsv(inspectors)}
              disabled={inspectors.length === 0}
            >
              <Download className="h-[15px] w-[15px]" /> Export CSV
            </Button>
            <Button asChild type="button" className="h-10 rounded-[10px] text-[13.5px]">
              <Link href="/inspectors/new">
                <Plus className="h-4 w-4" /> Add Inspector
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard label="Total Inspectors" value={String(dashboardStats?.inspectors.total ?? "—")} icon={Users} color="#2563EB" />
        <StatCard label="Fully Verified" value={String(verifiedCount)} icon={Users} color="#16A34A" />
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-[18px] sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-[13px] top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, email, or phone…"
            className="h-[42px] rounded-[10px] pl-10 text-[13.5px]"
          />
        </div>
        <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
          <SelectTrigger className="h-[42px] w-full rounded-[10px] text-[13px] sm:w-[160px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {inspectorsQuery.isError ? (
        <ErrorState title="Couldn't load inspectors" onRetry={() => void inspectorsQuery.refetch()} />
      ) : inspectorsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[150px] rounded-xl" />
          ))}
        </div>
      ) : inspectors.length === 0 ? (
        <div className="rounded-xl border border-border bg-white px-5 py-16 text-center">
          <div className="mx-auto mb-[18px] flex h-[84px] w-[84px] items-center justify-center rounded-full bg-gray-100 text-muted-foreground">
            <Inbox className="h-9 w-9" strokeWidth={1.6} />
          </div>
          <div className="mb-1.5 font-heading text-lg font-bold text-foreground">No inspectors found</div>
          <p className="text-[13.5px] text-muted-foreground">Try adjusting your search or filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {inspectors.map((inspector) => (
            <InspectorCard key={inspector._id} inspector={inspector} />
          ))}
        </div>
      )}
    </div>
  );
}
