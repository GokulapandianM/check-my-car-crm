"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/ErrorState";
import { useAdminTopCitiesQuery } from "@/lib/hooks/useAdminStatsQuery";
import { formatINR } from "@/lib/utils/currency";

export function TopCitiesCard() {
  const { data, isLoading, isError, refetch } = useAdminTopCitiesQuery();

  const maxBookings = data && data.length > 0 ? data[0].bookings : 0;

  return (
    <div className="rounded-xl border border-border bg-white p-[18px]">
      <div className="mb-3.5 font-heading text-[15px] font-bold text-foreground">Top Cities</div>
      {isError ? (
        <ErrorState compact title="Couldn't load cities" onRetry={() => void refetch()} />
      ) : isLoading || !data ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <p className="text-[13px] text-muted-foreground">No bookings yet.</p>
      ) : (
        <div>
          {data.map((city) => (
            <div key={city.cityId} className="mb-3.5 last:mb-0">
              <div className="mb-1 flex items-baseline justify-between">
                <span className="text-[13px] font-semibold text-foreground">{city.name}</span>
                <span className="text-[12px] text-muted-foreground">
                  {city.bookings} bookings · {formatINR(city.revenue)}
                </span>
              </div>
              <div className="h-[7px] overflow-hidden rounded-[4px] bg-[#F3F4F6]">
                <div
                  className="h-full rounded-[4px]"
                  style={{
                    width: `${maxBookings > 0 ? Math.round((city.bookings / maxBookings) * 100) : 0}%`,
                    background: "linear-gradient(90deg,#E8333A,#f26166)",
                  }}
                />
              </div>
            </div>
          ))}
          {data.length === 1 && (
            <p className="mt-1 text-[11.5px] text-muted-foreground">
              Only one city, since the launch is currently Chennai-only.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
