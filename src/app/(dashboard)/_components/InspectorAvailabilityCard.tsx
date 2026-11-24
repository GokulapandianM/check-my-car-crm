"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { useAdminInspectorsQuery } from "@/lib/hooks/useAdminInspectorsQuery";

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

// The design calls for an availability dot, city, jobs-today count, and
// an "Assign" button — none of that data exists on the backend yet
// (no scheduling/presence tracking on inspector accounts), so this shows
// real inspector accounts without fabricating any of it.
export function InspectorAvailabilityCard() {
  const { data, isLoading, isError, refetch } = useAdminInspectorsQuery(5);

  return (
    <div className="rounded-xl border border-border bg-white p-[18px]">
      <div className="mb-3 font-heading text-[15px] font-bold text-foreground">Inspectors</div>
      {isError ? (
        <ErrorState compact title="Couldn't load inspectors" onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-11 w-full" />
          ))}
        </div>
      ) : !data || data.data.length === 0 ? (
        <p className="text-[13px] text-muted-foreground">No inspectors onboarded yet.</p>
      ) : (
        <div>
          {data.data.map((i) => (
            <div key={i._id} className="flex items-center gap-3 border-t border-[#F3F4F6] py-2.5 first:border-t-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-xs font-bold text-[#374151]">
                {initials(i.fullName)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold text-foreground">{i.fullName}</div>
                <div className="truncate text-[11.5px] text-muted-foreground">{i.phone}</div>
              </div>
            </div>
          ))}
          <p className="mt-3 text-[11.5px] text-muted-foreground">
            Availability &amp; scheduling aren&apos;t tracked yet.
          </p>
        </div>
      )}
    </div>
  );
}
