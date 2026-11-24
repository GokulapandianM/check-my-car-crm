"use client";

import { useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type OnChangeFn,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { ChevronDown, ChevronUp, Inbox } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export interface DataTableProps<TData> {
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  getRowId: (row: TData) => string;
  isLoading?: boolean;
  onRowClick?: (row: TData) => void;
  enableRowSelection?: boolean;
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  pageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
}

/**
 * @tanstack/react-table-powered admin table — sortable headers, sticky
 * header, optional checkbox selection column, built-in pagination footer,
 * loading skeleton, and empty state. Desktop-only by design (no built-in
 * mobile card fallback): mobile rendering varies too much page-to-page to
 * generalize, so each page builds its own card list for narrow viewports,
 * same split the customer dashboard's booking/report/vehicle lists use.
 */
export function DataTable<TData>({
  columns,
  data,
  getRowId,
  isLoading = false,
  onRowClick,
  enableRowSelection = false,
  rowSelection,
  onRowSelectionChange,
  pageSize = 20,
  emptyTitle = "No results found",
  emptyDescription = "Try adjusting your filters or search terms.",
  emptyAction,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const allColumns: ColumnDef<TData, unknown>[] = enableRowSelection
    ? [
        {
          id: "__select",
          header: ({ table }) => (
            <Checkbox
              checked={table.getIsAllPageRowsSelected()}
              onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
              aria-label="Select all rows on this page"
            />
          ),
          cell: ({ row }) => (
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
              onClick={(e) => e.stopPropagation()}
              aria-label="Select row"
            />
          ),
          enableSorting: false,
        },
        ...columns,
      ]
    : columns;

  const table = useReactTable({
    data,
    columns: allColumns,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange,
    getRowId,
    enableRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-xl border border-border bg-white">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 border-t border-gray-50 px-4 py-3.5 first:border-t-0">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-white px-5 py-16 text-center">
        <div className="mx-auto mb-[18px] flex h-[84px] w-[84px] items-center justify-center rounded-full bg-gray-100 text-muted-foreground">
          <Inbox className="h-9 w-9" strokeWidth={1.6} />
        </div>
        <div className="mb-1.5 font-heading text-lg font-bold text-foreground">{emptyTitle}</div>
        <p className="mb-[18px] text-[13.5px] text-muted-foreground">{emptyDescription}</p>
        {emptyAction}
      </div>
    );
  }

  const { pageIndex, pageSize: currentPageSize } = table.getState().pagination;
  const total = data.length;
  const start = pageIndex * currentPageSize;
  const end = Math.min(start + currentPageSize, total);
  const pageCount = table.getPageCount();

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1020px] border-collapse">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="sticky top-0 z-[2] bg-[#FAFAFB]">
                {headerGroup.headers.map((header) => {
                  const sortDir = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      onClick={header.column.getToggleSortingHandler()}
                      className={cn(
                        "select-none whitespace-nowrap px-3 py-3 text-left text-[10.5px] font-bold uppercase tracking-wide text-muted-foreground",
                        header.column.getCanSort() && "cursor-pointer"
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                      {sortDir === "asc" && <ChevronUp className="ml-1 inline h-3 w-3 text-primary" />}
                      {sortDir === "desc" && <ChevronDown className="ml-1 inline h-3 w-3 text-primary" />}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => onRowClick?.(row.original)}
                className={cn(
                  "border-t border-gray-50 transition-colors",
                  onRowClick && "cursor-pointer hover:bg-[#FAFAFB]"
                )}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-3 py-[13px] text-[12.5px]">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-gray-100 px-[18px] py-3.5">
        <span className="text-[12.5px] text-muted-foreground">
          Showing {total === 0 ? 0 : start + 1}–{end} of {total}
        </span>
        <div className="flex gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-[34px] rounded-lg text-[13px]"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            ← Prev
          </Button>
          {Array.from({ length: pageCount }).map((_, i) => (
            <Button
              key={i}
              type="button"
              variant={i === pageIndex ? "default" : "outline"}
              size="sm"
              className="h-[34px] min-w-[34px] rounded-lg px-2 text-[13px]"
              onClick={() => table.setPageIndex(i)}
            >
              {i + 1}
            </Button>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-[34px] rounded-lg text-[13px]"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Next →
          </Button>
        </div>
      </div>
    </div>
  );
}
