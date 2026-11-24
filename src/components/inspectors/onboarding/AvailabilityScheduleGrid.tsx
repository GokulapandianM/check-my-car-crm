import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { AvailabilityGrid } from "@/types/onboarding";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SLOTS = ["Morning", "Afternoon", "Evening"];

function cellKey(slot: string, day: string): string {
  return `${slot}-${day}`;
}

export interface AvailabilityScheduleGridProps {
  value: AvailabilityGrid;
  onChange: (value: AvailabilityGrid) => void;
}

/** Slots-as-rows × days-as-columns grid (source's exact orientation) — click a cell to toggle, plus quick-fill actions the source design doesn't have. */
export function AvailabilityScheduleGrid({ value, onChange }: AvailabilityScheduleGridProps) {
  function toggle(key: string) {
    onChange({ ...value, [key]: !value[key] });
  }

  function selectAll() {
    const next: AvailabilityGrid = {};
    SLOTS.forEach((slot) => WEEKDAYS.forEach((day) => (next[cellKey(slot, day)] = true)));
    onChange(next);
  }

  function clearAll() {
    onChange({});
  }

  function copyMondayToWeekdays() {
    const next = { ...value };
    SLOTS.forEach((slot) => {
      const mondayValue = !!value[cellKey(slot, "Mon")];
      ["Tue", "Wed", "Thu", "Fri"].forEach((day) => {
        next[cellKey(slot, day)] = mondayValue;
      });
    });
    onChange(next);
  }

  return (
    <div>
      <div className="mb-2.5 flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg text-[11.5px]" onClick={selectAll}>
          Select All
        </Button>
        <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg text-[11.5px]" onClick={clearAll}>
          Clear All
        </Button>
        <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg text-[11.5px]" onClick={copyMondayToWeekdays}>
          Copy Monday to All Weekdays
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <div className="grid grid-cols-[70px_repeat(7,1fr)] bg-background text-[11px] font-bold text-muted-foreground">
          <div className="p-2" />
          {WEEKDAYS.map((day) => (
            <div key={day} className="p-2 text-center">
              {day}
            </div>
          ))}
        </div>
        {SLOTS.map((slot) => (
          <div key={slot} className="grid grid-cols-[70px_repeat(7,1fr)] border-t border-border">
            <div className="flex items-center p-2 text-[12px] font-semibold text-foreground">{slot}</div>
            {WEEKDAYS.map((day) => {
              const key = cellKey(slot, day);
              const active = !!value[key];
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${slot} on ${day}`}
                  onClick={() => toggle(key)}
                  className={cn(
                    "flex items-center justify-center border-l border-border py-2.5 text-primary transition-colors",
                    active ? "bg-primary/[0.09]" : "bg-white hover:bg-gray-50"
                  )}
                >
                  {active && <Check className="h-3.5 w-3.5" />}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
