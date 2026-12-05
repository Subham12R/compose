"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  COMPONENTS_CATALOG,
  type ComponentCategory,
} from "@/lib/components-catalog";
import ComponentPreview from "./component-preview";
import FigmaFrame from "./figma-frame";
import { ArrowRightIcon } from "./icons";
import SegmentedTabs from "./segmented-tabs";

type FilterCategory = "all" | ComponentCategory;
type ViewMode = "grid" | "index";

const FILTER_OPTIONS: readonly { id: FilterCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "primitives", label: "Primitives" },
  { id: "ai-native", label: "AI-Native" },
  { id: "charts", label: "Charts" },
];

const VIEW_OPTIONS: readonly { id: ViewMode; label: string }[] = [
  { id: "grid", label: "Grid" },
  { id: "index", label: "Index" },
];

const INITIAL_GRID_COUNT = 18;

const LARGE_PREVIEW_SLUGS = new Set([
  "event-calendar",
  "liquid-glass",
  "logo-cloud",
  "gooey-hover",
  "github-heatmap",
  "insights-block",
  "signature",
  "prompt-bar",
  "thinking",
  "inline-citations",
  "streaming-text",
  "genie-viewer",
  "genie-menu",
  "reviewer-select",
  "approval-card",
  "tool-chips",
  "task-rows",
  "visitor-traffic",
  "daily-sessions",
  "visitors-donut",
  "sales-goal-gauge",
  "hatched-revenue",
  "segmented-metrics",
  "contributions-skyline",
  "hairline-bar-chart-3d",
  "hairline-globe",
  "code-block",
  "data-table",
  "message-scroller",
  "command",
  "trace",
]);

export default function ComponentsDirectory() {
  const [category, setCategory] = useState<FilterCategory>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [query, setQuery] = useState("");
  const [showAllGrid, setShowAllGrid] = useState(false);

  // Deep links from the home page, e.g. /components?category=ai-native
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("category");
    const match = FILTER_OPTIONS.find((option) => option.id === requested);
    if (match) setCategory(match.id); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  const featuredItem =
    COMPONENTS_CATALOG.find((item) => item.featured) ?? COMPONENTS_CATALOG[0];

  const trimmed = query.trim().toLowerCase();
  const filteredItems = COMPONENTS_CATALOG.filter((item) => {
    // Signature ("composed") pieces live under Primitives now; there is no separate filter.
    const itemCat = item.category === "composed" ? "primitives" : item.category;
    const matchesCat = category === "all" || itemCat === category;
    if (!matchesCat) return false;
    if (!trimmed) return true;
    return (
      item.name.toLowerCase().includes(trimmed) ||
      item.description.toLowerCase().includes(trimmed) ||
      item.subCategory.toLowerCase().includes(trimmed) ||
      item.category.toLowerCase().includes(trimmed)
    );
  });

  const alphabeticalItems = [...filteredItems].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  const showFeaturedSpotlight =
    viewMode === "grid" && category === "all" && trimmed.length === 0;
  const gridItems = showFeaturedSpotlight
    ? filteredItems.filter((item) => item.slug !== featuredItem.slug)
    : filteredItems;

  const isFiltered = category !== "all" || trimmed.length > 0;
  const visibleGridItems =
    isFiltered || showAllGrid
      ? gridItems
      : gridItems.slice(0, INITIAL_GRID_COUNT);

  return (
    <div className="mx-auto max-w-4xl px-4 pt-12 pb-20 sm:pt-16">
      <header className="max-w-xl">
        <div className="mb-3 inline-flex items-center gap-2">
          <span className="bevel-pill rounded-full px-2.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
            {COMPONENTS_CATALOG.length} components
          </span>
          <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
            react + tailwind v4
          </span>
        </div>

        <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[36px] dark:text-zinc-50">
          Animated React components
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Interactive primitives, AI-native traces, and sculpted charts —
          inspect live in the workbench and copy-paste into your codebase.
        </p>
        <Link
          href="/components/showcase"
          className="bevel-btn group relative mt-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
        >
          <span>Device mockups</span>
          <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">15</span>
          <ArrowRightIcon className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </header>

      {/* Controls: Category Filter, View Switcher, Search */}
      <div className="mt-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <SegmentedTabs
            options={FILTER_OPTIONS}
            value={category}
            onChange={setCategory}
            ariaLabel="Filter components by category"
          />

          <SegmentedTabs
            options={VIEW_OPTIONS}
            value={viewMode}
            onChange={setViewMode}
            ariaLabel="Switch directory layout"
          />
        </div>

        <div className="bevel-surface flex w-full items-center gap-2 rounded-[10px] px-3 py-2">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500"
          >
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.35" />
            <path
              d="m10.5 10.5 3 3"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${COMPONENTS_CATALOG.length} components (Accordion, Range Picker, Trace, Prompt Bar...)`}
            aria-label="Search components"
            className="w-full bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="cursor-pointer font-mono text-[10px] text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              clear
            </button>
          )}
        </div>
      </div>

      {/* NEW Featured Spotlight Card */}
      {showFeaturedSpotlight && (
        <section className="mt-8" aria-labelledby="featured-heading">
          <h2
            id="featured-heading"
            className="mb-2.5 font-mono text-[10px] font-medium tracking-[0.12em] text-zinc-500 uppercase dark:text-zinc-400"
          >
            New
          </h2>

          <Link
            href={`/components/${featuredItem.slug}`}
            className="bevel-frame-outer bevel-frame-interactive group relative block cursor-pointer rounded-[14px] p-1"
          >
            <FigmaFrame radiusLabel="R 14" showDimensions />
            <div className="bevel-frame-inner rounded-[10px] p-4 sm:p-5">
              <div className="bevel-well flex h-[340px] items-center justify-center overflow-hidden rounded-[10px] px-4 py-4 sm:h-[380px]">
                <div className="flex w-full items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015]">
                  <ComponentPreview slug={featuredItem.slug} spotlight />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                      {featuredItem.name}
                    </h3>
                    <span className="bevel-pill rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-zinc-700 uppercase dark:text-zinc-200">
                      New
                    </span>
                    <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                      {featuredItem.subCategory}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {featuredItem.description}
                  </p>
                </div>

                <span className="bevel-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-zinc-800 dark:text-zinc-100">
                  <span>Open studio</span>
                  <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                    <ArrowRightIcon className="h-3 w-3" />
                  </span>
                </span>
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* Components Content: Empty / A-Z Index / 2-Column Visual Grid */}
      <section className="mt-10" aria-labelledby="all-components-heading">
        <div className="mb-3 flex items-baseline justify-between">
          <h2
            id="all-components-heading"
            className="font-mono text-[10px] font-medium tracking-[0.12em] text-zinc-500 uppercase dark:text-zinc-400"
          >
            {viewMode === "index"
              ? `A–Z Index (${alphabeticalItems.length})`
              : category === "all"
                ? `All components (${gridItems.length})`
                : `${category.replace("-", " ")} components (${gridItems.length})`}
          </h2>
        </div>

        {filteredItems.length === 0 ? (
          <div className="bevel-frame-outer rounded-[12px] p-1">
            <div className="bevel-frame-inner flex flex-col items-center justify-center rounded-[8px] px-6 py-14 text-center">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                No matching components
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Try clearing your search or switching back to All categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory("all");
                  setQuery("");
                }}
                className="bevel-btn mt-4 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium"
              >
                Reset filters
              </button>
            </div>
          </div>
        ) : viewMode === "index" ? (
          /* Clean 3-column Alphabetical Directory matching Screenshot Reference */
          <div className="bevel-frame-outer rounded-[14px] p-1">
            <div className="bevel-frame-inner rounded-[10px] p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                {alphabeticalItems.map((item, idx) => (
                  <Link
                    key={`idx-${item.slug}`}
                    href={`/components/${item.slug}`}
                    style={{ animationDelay: `${Math.min(idx * 10, 160)}ms` }}
                    className="ai-fade-up group flex items-center gap-2 rounded-md py-0.5 text-[13px] font-medium text-zinc-800 transition-colors hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white"
                  >
                    <span className="truncate underline-offset-[4px] group-hover:underline">
                      {item.name}
                    </span>
                    {item.isNew && (
                      <span
                        aria-label="New component"
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ background: "var(--chart-2)" }}
                      />
                    )}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visibleGridItems.map((item, idx) => {
                const isLarge = LARGE_PREVIEW_SLUGS.has(item.slug);
                return (
                  <Link
                    key={`${category}-${item.slug}`}
                    href={`/components/${item.slug}`}
                    style={{ animationDelay: `${Math.min(idx * 25, 180)}ms` }}
                    className={`ai-fade-up bevel-frame-outer bevel-frame-interactive group relative block cursor-pointer rounded-[12px] p-1 ${
                      isLarge ? "sm:col-span-2" : ""
                    }`}
                  >
                    <FigmaFrame radiusLabel="R 12" showDimensions />
                    <div className="bevel-frame-inner flex h-full flex-col justify-between rounded-[8px] p-3.5 sm:p-4">
                      <div
                        className={`bevel-well flex items-center justify-center overflow-hidden rounded-[8px] p-4 ${
                          isLarge ? "h-[270px] sm:h-[310px]" : "h-44"
                        }`}
                      >
                        <div className="pointer-events-none flex w-full items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]">
                          <ComponentPreview slug={item.slug} compact />
                        </div>
                      </div>

                    <div className="mt-3.5 flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-[13px] font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
                            {item.name}
                          </h3>
                          {item.isNew && (
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ background: "var(--chart-2)" }}
                            />
                          )}
                          <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                            {item.subCategory}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                          {item.description}
                        </p>
                      </div>

                      <span className="shrink-0 text-zinc-400 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:text-zinc-500 dark:group-hover:text-zinc-100">
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
                );
              })}
            </div>

            {!isFiltered && !showAllGrid && gridItems.length > INITIAL_GRID_COUNT && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllGrid(true)}
                  className="bevel-btn inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-zinc-800 dark:text-zinc-100"
                >
                  <span>Show all {gridItems.length} components</span>
                  <ArrowRightIcon className="h-3 w-3" />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
