import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  compact?: boolean;
}

/** Shared "query failed" state — every real data fetch in this app can fail (network blip, 401, 500), and until now none of them showed anything but silently-empty/stale content when that happened. */
export function ErrorState({
  title = "Couldn't load this",
  description = "Something went wrong. Please try again.",
  onRetry,
  compact = false,
}: ErrorStateProps) {
  return (
    <div className={compact ? "px-5 py-8 text-center" : "rounded-xl border border-border bg-white px-5 py-16 text-center"}>
      <div
        className={
          compact
            ? "mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEE2E2] text-primary"
            : "mx-auto mb-[18px] flex h-[84px] w-[84px] items-center justify-center rounded-full bg-[#FEE2E2] text-primary"
        }
      >
        <AlertTriangle className={compact ? "h-6 w-6" : "h-9 w-9"} strokeWidth={1.6} />
      </div>
      <div className={compact ? "mb-1 text-[14px] font-bold text-foreground" : "mb-1.5 font-heading text-lg font-bold text-foreground"}>
        {title}
      </div>
      <p className={compact ? "mb-3 text-[12.5px] text-muted-foreground" : "mb-[18px] text-[13.5px] text-muted-foreground"}>
        {description}
      </p>
      {onRetry && (
        <Button type="button" onClick={onRetry} className="h-10 rounded-[10px] text-[13.5px]">
          Try Again
        </Button>
      )}
    </div>
  );
}
