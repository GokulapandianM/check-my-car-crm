import type { LucideIcon } from "lucide-react";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  color?: string;
  iconBgColor?: string;
}

const TREND_ICON = { up: ArrowUp, down: ArrowDown, neutral: Minus };

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  trendValue,
  color = "#E8333A",
  iconBgColor,
}: StatCardProps) {
  const TrendIcon = trend ? TREND_ICON[trend] : null;

  return (
    <div className="rounded-2xl border border-border bg-white p-[18px] shadow-sm transition-shadow hover:shadow-md">
      <div
        className="mb-3 flex h-10 w-10 items-center justify-center rounded-[10px]"
        style={{ background: iconBgColor ?? `${color}1A`, color }}
      >
        <Icon className="h-[18px] w-[18px]" />
      </div>
      <div className="font-heading text-2xl font-bold text-foreground">{value}</div>
      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12.5px] text-muted-foreground">
        {label}
        {TrendIcon && trendValue && (
          <span
            className={cn(
              "flex items-center gap-0.5 font-semibold",
              trend === "up" && "text-success",
              trend === "down" && "text-destructive",
              trend === "neutral" && "text-muted-foreground"
            )}
          >
            <TrendIcon className="h-3 w-3" />
            {trendValue}
          </span>
        )}
      </div>
    </div>
  );
}
