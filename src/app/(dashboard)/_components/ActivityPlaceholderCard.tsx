import { Activity } from "lucide-react";

// A real activity feed needs an audit-log / event-history collection
// that doesn't exist on the backend yet — this is an honest placeholder
// rather than fabricated "live" events.
export function ActivityPlaceholderCard() {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-white">
      <div className="border-b border-[#F3F4F6] p-4">
        <span className="font-heading text-[15px] font-bold text-foreground">Live Activity</span>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
        <Activity className="h-8 w-8 text-muted-foreground/50" />
        <p className="text-[13px] text-muted-foreground">
          Live activity tracking isn&apos;t built yet — it needs an event/audit log the backend
          doesn&apos;t have.
        </p>
      </div>
    </div>
  );
}
