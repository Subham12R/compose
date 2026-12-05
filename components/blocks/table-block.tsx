"use client";

import { useMemo, useState } from "react";
import { ArrowUpIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type DeployStatus = "Ready" | "Building" | "Failed";
type StatusFilter = "All" | DeployStatus;

interface DeploymentRow {
  id: string;
  project: string;
  sha: string;
  branch: string;
  status: DeployStatus;
  durationSec: number;
  updated: string;
}

const DEPLOYMENTS: readonly DeploymentRow[] = [
  {
    id: "dep-1",
    project: "compose-web",
    sha: "9f4b2c1",
    branch: "main",
    status: "Ready",
    durationSec: 42,
    updated: "2m ago",
  },
  {
    id: "dep-2",
    project: "design-tokens",
    sha: "3a8d10e",
    branch: "feat/liquid-optics",
    status: "Ready",
    durationSec: 28,
    updated: "14m ago",
  },
  {
    id: "dep-3",
    project: "docs-edge",
    sha: "c71e9a4",
    branch: "chore/registry-v4",
    status: "Building",
    durationSec: 65,
    updated: "29m ago",
  },
  {
    id: "dep-4",
    project: "cli-bundler",
    sha: "44b01f2",
    branch: "fix/safari-mask",
    status: "Failed",
    durationSec: 19,
    updated: "1h ago",
  },
  {
    id: "dep-5",
    project: "mcp-gateway",
    sha: "8d2c6f0",
    branch: "main",
    status: "Ready",
    durationSec: 51,
    updated: "3h ago",
  },
  {
    id: "dep-6",
    project: "chart-kit",
    sha: "19e3c88",
    branch: "perf/recharts-flat",
    status: "Ready",
    durationSec: 36,
    updated: "5h ago",
  },
  {
    id: "dep-7",
    project: "auth-portal",
    sha: "70a1b54",
    branch: "feat/otp-group",
    status: "Ready",
    durationSec: 47,
    updated: "1d ago",
  },
];

const STATUS_DOT: Record<DeployStatus, string> = {
  Ready: "bg-emerald-500",
  Building: "bg-amber-500",
  Failed: "bg-rose-500",
};

const PAGE_SIZE = 5;
const STATUS_FILTERS = ["All", "Ready", "Building", "Failed"] as const;

export function TableBlock() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [sortAsc, setSortAsc] = useState<boolean | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(0);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = DEPLOYMENTS.filter((row) => {
      if (statusFilter !== "All" && row.status !== statusFilter) return false;
      if (!q) return true;
      return (
        row.project.toLowerCase().includes(q) ||
        row.branch.toLowerCase().includes(q) ||
        row.sha.toLowerCase().includes(q)
      );
    });
    if (sortAsc === null) return list;
    return [...list].sort((a, b) =>
      sortAsc ? a.durationSec - b.durationSec : b.durationSec - a.durationSec
    );
  }, [query, statusFilter, sortAsc]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const visibleRows = filteredRows.slice(
    safePage * PAGE_SIZE,
    safePage * PAGE_SIZE + PAGE_SIZE
  );

  const allVisibleSelected =
    visibleRows.length > 0 &&
    visibleRows.every((row) => selectedIds.includes(row.id));

  function toggleAllVisible() {
    if (allVisibleSelected) {
      const visibleSet = new Set(visibleRows.map((r) => r.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setSelectedIds((prev) =>
        Array.from(new Set([...prev, ...visibleRows.map((r) => r.id)]))
      );
    }
  }

  function toggleRow(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <div className="flex min-h-[440px] w-full flex-col justify-between overflow-hidden rounded-[12px] border border-black/[0.08] bg-white shadow-sm dark:border-white/[0.08] dark:bg-[#111111]">
      <div>
        {/* Table Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] px-4 py-3 dark:border-white/[0.08]">
          <div className="bevel-well flex min-w-[200px] flex-1 items-center gap-2 rounded-[8px] px-2.5 py-1.5 sm:max-w-xs">
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-3.5 w-3.5 shrink-0 text-zinc-400"
            >
              <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.3" />
              <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder="Filter deployments or branch..."
              aria-label="Filter deployments"
              className="w-full bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="bevel-pill cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] text-zinc-700 dark:text-zinc-200"
              >
                {selectedIds.length} selected · Clear
              </button>
            )}

            <div role="group" aria-label="Deployment status" className="bevel-well relative grid w-52 max-w-full grid-cols-4 items-center rounded-full p-0.5">
              <span
                aria-hidden="true"
                className="bevel-tab-thumb pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc((100%_-_4px)/4)] rounded-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `translateX(${STATUS_FILTERS.indexOf(statusFilter) * 100}%)` }}
              />
              {STATUS_FILTERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  aria-pressed={statusFilter === st}
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(0);
                  }}
                  className={cn(
                    "relative cursor-pointer rounded-full py-0.5 text-[10px] font-medium transition-colors",
                    statusFilter === st
                      ? "text-zinc-950 dark:text-zinc-50"
                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  )}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-black/[0.06] text-[11px] font-medium text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400">
                <th className="w-10 px-4 py-2.5">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleAllVisible}
                    aria-label="Select all visible deployments"
                    className="h-3.5 w-3.5 cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                  />
                </th>
                <th className="px-3 py-2.5">Deployment</th>
                <th className="px-3 py-2.5">Branch</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSortAsc((prev) =>
                        prev === null ? true : prev ? false : null
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1 hover:text-zinc-950 dark:hover:text-zinc-100"
                  >
                    <span>Duration</span>
                    {sortAsc !== null && (
                      <ArrowUpIcon
                        className={cn(
                          "h-3 w-3 transition-transform",
                          !sortAsc && "rotate-180"
                        )}
                      />
                    )}
                  </button>
                </th>
                <th className="px-4 py-2.5 text-right">Updated</th>
              </tr>
            </thead>
            <tbody key={visibleRows.map((row) => row.id).join(",")} className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
              {visibleRows.length === 0 ? (
                <tr className="ai-fade-up">
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-xs text-zinc-500 dark:text-zinc-400"
                  >
                    No matching deployments found.
                  </td>
                </tr>
              ) : (
                visibleRows.map((row, index) => {
                  const checked = selectedIds.includes(row.id);
                  return (
                    <tr
                      key={row.id}
                      style={{ animationDelay: `${index * 26}ms` }}
                      className={cn(
                        "ai-fade-up transition-colors duration-200 hover:bg-black/[0.02] focus-within:bg-black/[0.025] dark:hover:bg-white/[0.03] dark:focus-within:bg-white/[0.035]",
                        checked && "bg-black/[0.03] dark:bg-white/[0.04]"
                      )}
                    >
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRow(row.id)}
                          aria-label={`Select ${row.project}`}
                          className="h-3.5 w-3.5 cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-zinc-950 dark:text-zinc-50">
                            {row.project}
                          </span>
                          <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                            {row.sha}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="bevel-pill rounded-md px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
                          {row.branch}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-200">
                          <span
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              STATUS_DOT[row.status]
                            )}
                          />
                          <span>{row.status}</span>
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono text-[11px] text-zinc-600 tabular-nums dark:text-zinc-300">
                        {row.durationSec}s
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                        {row.updated}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Footer */}
      <footer className="flex items-center justify-between border-t border-black/[0.06] px-4 py-2.5 text-[11px] text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400">
        <span className="font-mono tabular-nums">
          Page {safePage + 1} of {pageCount} ({filteredRows.length} total)
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="bevel-btn cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium text-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-200"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={safePage + 1 >= pageCount}
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            className="bevel-btn cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium text-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-200"
          >
            Next
          </button>
        </div>
      </footer>
    </div>
  );
}

export default TableBlock;
