"use client";

import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Loader2,
  Users,
  UserCog,
  UserCheck,
  Wallet,
} from "lucide-react";
import { StatCard } from "@/components/common/StatCard";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminStatsQuery } from "@/lib/hooks/useAdminStatsQuery";
import { formatINR } from "@/lib/utils/currency";

function trend(today: number, yesterday: number): { trend: "up" | "down" | "neutral"; trendValue: string } {
  if (yesterday === 0) return { trend: "neutral", trendValue: "" };
  const pct = Math.round(((today - yesterday) / yesterday) * 100);
  if (pct === 0) return { trend: "neutral", trendValue: "" };
  return { trend: pct > 0 ? "up" : "down", trendValue: `${pct > 0 ? "+" : ""}${pct}%` };
}

export function DashboardStatsGrid() {
  const { data, isLoading, isError, refetch } = useAdminStatsQuery();

  if (isError) {
    return <ErrorState title="Couldn't load stats" onRetry={() => void refetch()} />;
  }

  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-[108px] rounded-2xl" />
        ))}
      </div>
    );
  }

  const revenueTrend = trend(data.revenue.today, data.revenue.yesterday);
  const bookingsTrend = trend(data.bookings.today, data.bookings.yesterday);

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard
        icon={Calendar}
        iconBgColor="#DBEAFE"
        color="#2563EB"
        value={String(data.bookings.today)}
        label="Today's Bookings"
        {...bookingsTrend}
      />
      <StatCard
        icon={AlertTriangle}
        iconBgColor="#FFE4E5"
        color="#E8333A"
        value={String(data.bookings.pendingAssignment)}
        label="Pending Assignment"
      />
      <StatCard
        icon={Loader2}
        iconBgColor="#DCFCE7"
        color="#16A34A"
        value={String(data.bookings.inProgress)}
        label="In Progress Now"
      />
      <StatCard
        icon={CheckCircle2}
        iconBgColor="#F3F4F6"
        color="#6B7280"
        value={String(data.bookings.completedToday)}
        label="Completed Today"
      />
      <StatCard
        icon={Wallet}
        iconBgColor="#FFE4E5"
        color="#E8333A"
        value={formatINR(data.revenue.today)}
        label="Revenue Today"
        {...revenueTrend}
      />
      <StatCard
        icon={Users}
        iconBgColor="#DBEAFE"
        color="#2563EB"
        value={String(data.customers.totalRegistered)}
        label="Total Customers"
      />
      <StatCard
        icon={UserCheck}
        iconBgColor="#DCFCE7"
        color="#16A34A"
        value={String(data.customers.activeCustomers)}
        label="Active Customers (30d)"
      />
      <StatCard
        icon={UserCog}
        iconBgColor="#F3F4F6"
        color="#6B7280"
        value={String(data.inspectors.total)}
        label="Total Inspectors"
      />
    </div>
  );
}
