"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Checkbox } from "@/components/compose/checkbox";
import { Empty, EmptyDescription, EmptyTitle } from "@/components/compose/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/compose/table";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Data Table: sortable, filterable, selectable table built on Table, Checkbox and Empty.
 */

export interface DataTableColumn<T> {
  key: keyof T & string;
  header: string;
  sortable?: boolean;
  align?: "left" | "right";
  render?: (row: T) => ReactNode;
}

export interface DataTableProps<T extends { id: string }> {
  data: readonly T[];
  columns: readonly DataTableColumn<T>[];
  selectable?: boolean;
  filterPlaceholder?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  defaultSortKey?: keyof T & string;
  defaultSortDir?: "asc" | "desc";
  onSelectionChange?: (selectedIds: string[]) => void;
  className?: string;
}

function DataTable<T extends { id: string }>({
  data,
  columns,
  selectable = false,
  filterPlaceholder,
  emptyTitle = "No matching rows",
  emptyDescription = "Try a different filter query.",
  defaultSortKey,
  defaultSortDir = "desc",
  onSelectionChange,
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<(keyof T & string) | null>(defaultSortKey ?? null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">(defaultSortDir);
  const [selected, setSelected] = useState<string[]>([]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? data.filter((row) =>
          columns.some((col) => String(row[col.key] ?? "").toLowerCase().includes(q))
        )
      : [...data];

    if (!sortKey) return filtered;
    return filtered.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "number" && typeof bv === "number") {
        return sortDir === "asc" ? av - bv : bv - av;
      }
      return sortDir === "asc"
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [data, columns, query, sortKey, sortDir]);

  function toggleSort(key: keyof T & string) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function updateSelected(next: string[]) {
    setSelected(next);
    onSelectionChange?.(next);
  }

  function toggleRow(id: string) {
    updateSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  }

  const allSelected = rows.length > 0 && rows.every((r) => selected.includes(r.id));
  const someSelected = rows.some((r) => selected.includes(r.id)) && !allSelected;

  function toggleAll() {
    if (allSelected) {
      updateSelected([]);
    } else {
      updateSelected(rows.map((r) => r.id));
    }
  }

  return (
    <div data-slot="data-table" className={cn("w-full space-y-2", className)}>
      {(filterPlaceholder || sortKey) && (
        <div className="flex items-center gap-2">
          {filterPlaceholder && (
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={filterPlaceholder}
              className="bevel-surface flex-1 rounded-[8px] px-2.5 py-1 text-[11px] text-zinc-900 placeholder:text-zinc-400 focus:ring-2 focus:ring-zinc-900/15 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:ring-white/20"
            />
          )}
          {sortKey && (
            <button
              type="button"
              onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
              className="bevel-btn inline-flex cursor-pointer items-center gap-1 rounded-[8px] px-2 py-1 font-mono text-[10px]"
            >
              <span>{sortDir === "desc" ? "Desc" : "Asc"}</span>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className={cn(
                  "h-2.5 w-2.5 transition-transform duration-200 motion-reduce:transition-none",
                  sortDir === "asc" && "rotate-180"
                )}
              >
                <path
                  d="m4 6 4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
        </div>
      )}

      {rows.length === 0 ? (
        <Empty className="py-4">
          <EmptyTitle className="mt-0">{emptyTitle}</EmptyTitle>
          <EmptyDescription>{emptyDescription}</EmptyDescription>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {selectable && (
                <TableHead className="w-8 pr-0">
                  <span className="inline-flex items-center">
                    <Checkbox
                      aria-label="Select all rows"
                      checked={someSelected ? "indeterminate" : allSelected}
                      onCheckedChange={toggleAll}
                    />
                  </span>
                </TableHead>
              )}
              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                const ariaSort = col.sortable
                  ? isSorted
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                  : undefined;
                return (
                  <TableHead
                    key={col.key}
                    aria-sort={ariaSort}
                    className={col.align === "right" ? "text-right" : "text-left"}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100",
                          col.align === "right" && "ml-auto"
                        )}
                      >
                        <span>{col.header}</span>
                        {isSorted && (
                          <span aria-hidden="true" className="font-mono text-[9px]">
                            {sortDir === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const isSelected = selected.includes(row.id);
              return (
                <TableRow key={row.id} selected={isSelected}>
                  {selectable && (
                    <TableCell className="w-8 pr-0">
                      <span className="inline-flex items-center">
                        <Checkbox
                          aria-label={`Select row ${row.id}`}
                          checked={isSelected}
                          onCheckedChange={() => toggleRow(row.id)}
                        />
                      </span>
                    </TableCell>
                  )}
                  {columns.map((col) => (
                    <TableCell
                      key={col.key}
                      className={col.align === "right" ? "text-right" : "text-left"}
                    >
                      {col.render ? col.render(row) : String(row[col.key] ?? "")}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

export { DataTable };
