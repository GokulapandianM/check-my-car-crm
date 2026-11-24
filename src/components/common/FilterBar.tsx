"use client";

import type { ReactNode } from "react";
import { Download, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface FilterSelectField {
  key: string;
  label: string;
  value: string;
  options: { label: string; value: string }[];
  onChange: (value: string) => void;
}

export interface FilterDateRange {
  from: string;
  to: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
}

export interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filters: FilterSelectField[];
  dateRange?: FilterDateRange;
  onApply?: () => void;
  onReset: () => void;
  showExport?: boolean;
  onExport?: () => void;
  // Inspector Management's filter row has no Apply/Reset buttons at all
  // (filters apply live, Reset only lives in the empty state) — set false
  // to hide them rather than forking a second filter-bar layout.
  showActions?: boolean;
  // Rendered at the end of the row, after Reset — e.g. Inspector
  // Management's grid/list ViewToggle, which sits in the same toolbar
  // card in source.
  trailing?: ReactNode;
}

/**
 * Fully controlled and presentational — every filter's value/onChange is
 * owned by the parent, applying live as source's own filters do (all
 * `onChange` handlers there update state immediately; "Apply Filters" has
 * no wired handler in source at all). `onApply` is exposed for whatever
 * the parent finds useful once a real backend exists (e.g. batching
 * facet-filter changes behind one network request) rather than assumed
 * to matter yet against mock data with no real latency to save.
 */
export function FilterBar({
  search,
  onSearchChange,
  searchPlaceholder = "Search…",
  filters,
  dateRange,
  onApply,
  onReset,
  showExport = false,
  onExport,
  showActions = true,
  trailing,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-3.5 rounded-xl border border-border bg-white p-[18px]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-[13px] top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="h-[42px] rounded-[10px] pl-10 text-[13.5px]"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {filters.map((filter) => (
          <Select key={filter.key} value={filter.value} onValueChange={filter.onChange}>
            <SelectTrigger className="h-[38px] w-auto min-w-[130px] rounded-[9px] text-[13px]">
              <SelectValue placeholder={filter.label} />
            </SelectTrigger>
            <SelectContent>
              {filter.options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}

        {dateRange && (
          <>
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) => dateRange.onFromChange(e.target.value)}
              className="h-[38px] rounded-[9px] border border-input bg-transparent px-2.5 font-sans text-[13px] text-foreground outline-none"
            />
            <span className="text-[13px] text-muted-foreground">→</span>
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) => dateRange.onToChange(e.target.value)}
              className="h-[38px] rounded-[9px] border border-input bg-transparent px-2.5 font-sans text-[13px] text-foreground outline-none"
            />
          </>
        )}

        <div className="flex-1" />

        {showExport && (
          <Button
            type="button"
            variant="outline"
            className="h-[38px] rounded-[9px] text-[13px]"
            onClick={onExport}
          >
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
        )}
        {showActions && (
          <>
            <Button type="button" className="h-[38px] rounded-[9px] text-[13px]" onClick={onApply}>
              Apply Filters
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-[38px] rounded-[9px] text-[13px] text-muted-foreground"
              onClick={onReset}
            >
              Reset
            </Button>
          </>
        )}
        {trailing}
      </div>
    </div>
  );
}
