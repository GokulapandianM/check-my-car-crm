"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/lib/store/authStore";
import { DashboardStatsGrid } from "./_components/DashboardStatsGrid";
import { RecentBookingsCard } from "./_components/RecentBookingsCard";
import { ActivityPlaceholderCard } from "./_components/ActivityPlaceholderCard";
import { InspectorAvailabilityCard } from "./_components/InspectorAvailabilityCard";
import { RevenueChartCard } from "./_components/RevenueChartCard";
import { TopCitiesCard } from "./_components/TopCitiesCard";

function greeting(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardHomePage() {
  const admin = useAuthStore((state) => state.admin);
  // Computed on mount, not render, so a server-rendered vs. client-hydrated
  // mismatch never happens (there's no server-rendered date here anyway
  // since this whole tree is client-only, but same discipline either way).
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);

  const firstName = admin?.name.split(" ")[0] ?? "Admin";

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-heading text-[22px] font-bold tracking-[-0.02em] text-foreground">
          {now ? greeting(now.getHours()) : "Welcome"}, {firstName} 👋
        </h1>
        <div className="mt-1 text-[13.5px] text-muted-foreground">
          {now?.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "short",
            year: "numeric",
          }) ?? ""}
        </div>
      </div>

      <DashboardStatsGrid />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[3fr_2fr]">
        <RecentBookingsCard />
        <ActivityPlaceholderCard />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <InspectorAvailabilityCard />
        <RevenueChartCard />
        <TopCitiesCard />
      </div>
    </div>
  );
}
