"use client";

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { useAdminRevenueTrendQuery } from "@/lib/hooks/useAdminStatsQuery";
import { formatINR } from "@/lib/utils/currency";

function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", { weekday: "short" });
}

export function RevenueChartCard() {
  const { data, isLoading, isError, refetch } = useAdminRevenueTrendQuery(7);

  return (
    <div className="min-w-0 rounded-xl border border-border bg-white p-[18px]">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-heading text-[15px] font-bold text-foreground">Revenue — Last 7 Days</span>
        <div className="flex gap-3 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
            Bookings
          </span>
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-[#E8333A]" />
            Revenue
          </span>
        </div>
      </div>
      {isError ? (
        <ErrorState compact title="Couldn't load revenue data" onRetry={() => void refetch()} />
      ) : isLoading || !data ? (
        <Skeleton className="h-[200px] w-full" />
      ) : (
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.map((d) => ({ ...d, day: formatDay(d.date) }))}>
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: "#9CA3AF" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                yAxisId="revenue"
                tick={{ fontSize: 11, fill: "#9CA3AF" }}
                tickLine={false}
                axisLine={false}
                tickCount={4}
                domain={[0, (max: number) => Math.max(Math.ceil(max / 1000) * 1000, 1000)]}
                tickFormatter={(v: number) => `₹${v >= 1000 ? `${Math.round(v / 1000)}K` : v}`}
              />
              <YAxis
                yAxisId="bookings"
                orientation="right"
                tick={{ fontSize: 11, fill: "#9CA3AF" }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                tickCount={4}
              />
              <Tooltip
                contentStyle={{
                  background: "#111827",
                  border: "none",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                labelStyle={{ color: "#fff" }}
                formatter={(value, name) =>
                  name === "revenue" ? [formatINR(Number(value)), "Revenue"] : [value, "Bookings"]
                }
              />
              <Line
                yAxisId="revenue"
                type="monotone"
                dataKey="revenue"
                stroke="#E8333A"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#E8333A" }}
              />
              <Line
                yAxisId="bookings"
                type="monotone"
                dataKey="bookings"
                stroke="#2563EB"
                strokeWidth={2}
                dot={{ r: 3, fill: "#2563EB" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
