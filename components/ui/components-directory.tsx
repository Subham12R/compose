"use client";

import Link from "next/link";
import { labelColor } from "@/lib/label-colors";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { COMPONENTS_CATALOG } from "@/lib/components-catalog";
import { LineMap } from "@/components/showcase/motion-text-dev";
import { tactile } from "@/lib/tactile-sound";
import ComponentPreview, { isFullBleed } from "./component-preview";
import { ArrowRightIcon } from "./icons";
import SegmentedTabs from "./segmented-tabs";

type FilterCategory = "all" | "primitives" | "ai-native";

const FILTER_OPTIONS: readonly { id: FilterCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "primitives", label: "Primitives" },
  { id: "ai-native", label: "AI-Native" },
];

/** Blocks live on /blocks instead of /components. */
const BLOCK_SLUGS = new Set([
  "insights-block",
  "github-heatmap",
  "logo-cloud",
  "testimonial",
]);

/** Components shown in /components (excludes charts and blocks, which live on /blocks). */
const COMPONENT_ITEMS = COMPONENTS_CATALOG.filter(
  (item) => item.category !== "charts" && !BLOCK_SLUGS.has(item.slug)
);

/**
 * Curated sections for each category so every view is cleanly divided.
 * Order here is display order in both the grid and the sidebar.
 */
const SECTION_DEFS: readonly {
  category: "primitives" | "ai-native";
  title: string;
  match: readonly string[];
  crafted?: boolean;
}[] = [
  { category: "primitives", title: "Crafted", match: [], crafted: true },
  { category: "primitives", title: "Buttons & controls", match: ["Controls", "Buttons"] },
  { category: "primitives", title: "Inputs & forms", match: ["Inputs", "Forms", "Date", "Inputs & Pickers"] },
  { category: "primitives", title: "Overlays & navigation", match: ["Overlay", "Menus & Overlays", "Navigation", "Disclosure"] },
  { category: "primitives", title: "Feedback & status", match: ["Feedback", "Activity"] },
  { category: "primitives", title: "Text & type", match: ["Text", "Typography"] },
  { category: "primitives", title: "Motion & media", match: ["Motion", "Media", "Media & Motion"] },
  { category: "primitives", title: "Cards & layout", match: ["Cards", "Layout", "Container", "Surface", "Display", "Data", "Analytics", "Marketing"] },
  { category: "primitives", title: "Device mockups", match: ["Mockups"] },
  { category: "ai-native", title: "Traces & reasoning", match: ["Traces", "Review"] },
  { category: "ai-native", title: "Agent workflows", match: ["Workflow"] },
  { category: "ai-native", title: "Chat & voice", match: ["Conversation", "Composer", "Voice"] },
];

const sectionId = (title: string) => `section-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

const SUGGESTED_QUERIES = [
  "Credit Card",
  "Tick Slider",
  "Emoji Reactor",
  "Scroll Word Reveal",
  "Liquid Glass",
] as const;

const normalizeSearch = (raw: string) =>
  raw
    .toLowerCase()
    .replace(/[-_]+/g, " ")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();

function scoreMatch(
  item: (typeof COMPONENTS_CATALOG)[number],
  normQuery: string,
  tokens: string[]
): number {
  const name = normalizeSearch(item.name);
  const slug = normalizeSearch(item.slug);
  const sub = normalizeSearch(item.subCategory);
  const cat = normalizeSearch(item.category);
  const desc = normalizeSearch(item.description);
  const haystack = `${name} ${slug} ${sub} ${cat} ${desc}`;

  if (!tokens.every((t) => haystack.includes(t))) return -1;
  if (name === normQuery || slug === normQuery) return 100;
  if (name.startsWith(normQuery)) return 85;
  if (name.split(" ").some((w) => w.startsWith(normQuery))) return 70;
  if (name.includes(normQuery) || slug.includes(normQuery)) return 55;
  if (sub.includes(normQuery) || cat.includes(normQuery)) return 35;
  return 15;
}

const KEYCAP_CLASS =
  "bevel-btn inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] px-1 font-sans text-[10.5px] leading-none font-medium text-zinc-500 dark:text-zinc-400";

const noopSubscribe = () => () => {};
const isMac = () => /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent);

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
  const [activeSection, setActiveSection] = useState(0);
  const [highlightedSlug, setHighlightedSlug] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const desktopSearchRef = useRef<HTMLInputElement | null>(null);
  const mobileSearchRef = useRef<HTMLInputElement | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const modKey = useSyncExternalStore(
    noopSubscribe,
    () => (isMac() ? "⌘" : "Ctrl"),
    () => "⌘"
  );

  // Deep links from the home page, e.g. /components?category=ai-native
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("category");
    const match = FILTER_OPTIONS.find((option) => option.id === requested);
    if (match) setCategory(match.id); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  // Keyboard shortcut: Cmd/Ctrl+K or "/" focuses the visible search input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const input =
          window.innerWidth >= 1024
            ? desktopSearchRef.current
            : mobileSearchRef.current;
        input?.focus();
        input?.select();
      } else if (e.key === "/" && !isTyping) {
        e.preventDefault();
        const input =
          window.innerWidth >= 1024
            ? desktopSearchRef.current
            : mobileSearchRef.current;
        input?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const trimmed = query.trim();
  const normQuery = normalizeSearch(trimmed);
  const searchTokens = useMemo(
    () => (normQuery ? normQuery.split(" ") : []),
    [normQuery]
  );
  const isInvalidQuery = trimmed.length > 0 && normQuery.length === 0;

  const filteredItems = useMemo(() => {
    const base = COMPONENT_ITEMS.filter((item) => {
      const itemCat = item.category === "composed" ? "primitives" : item.category;
      return category === "all" || itemCat === category;
    });
    if (isInvalidQuery) return [];
    if (searchTokens.length === 0) return base;
    return base
      .map((item) => ({ item, score: scoreMatch(item, normQuery, searchTokens) }))
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }, [category, isInvalidQuery, normQuery, searchTokens]);

  // Fold items into properly divided sections for every view (with Crafted first).
  const sections = useMemo(() => {
    const defs =
      category === "all"
        ? SECTION_DEFS
        : SECTION_DEFS.filter((d) => d.category === category);
    const buckets = defs.map((d) => ({
      title: d.title,
      category: d.category,
      items: [] as typeof filteredItems,
    }));
    const more: typeof filteredItems = [];

    for (const item of filteredItems) {
      const itemCat = item.category === "composed" ? "primitives" : item.category;
      const i = defs.findIndex((d) =>
        d.crafted
          ? item.category === "composed"
          : d.category === itemCat && d.match.includes(item.subCategory)
      );
      (i === -1 ? more : buckets[i].items).push(item);
    }
    if (more.length) {
      buckets.push({
        title: "More",
        category: "primitives",
        items: more,
      });
    }
    return buckets.filter((b) => b.items.length > 0);
  }, [category, filteredItems]);

  // Scroll-spy: highlight the section currently in view in the sidebar.
  useEffect(() => {
    if (sections.length === 0) return;
    const els = sections
      .map((sec) => document.getElementById(sectionId(sec.title)))
      .filter((el): el is HTMLElement => Boolean(el));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (!visible.length) return;
        const top = visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        const idx = els.indexOf(top.target as HTMLElement);
        if (idx !== -1) setActiveSection(idx);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  const selectCategory = (next: FilterCategory) => {
    setCategory(next);
    setActiveSection(0);
    setHighlightedSlug(null);
  };

  const scrollToSection = (i: number) => {
    setActiveSection(i);
    document
      .getElementById(sectionId(sections[i].title))
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollToComponent = (slug: string, sectionIdx: number) => {
    setActiveSection(sectionIdx);
    setHighlightedSlug(slug);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedSlug((curr) => (curr === slug ? null : curr));
    }, 2600);

    const cardEl = document.getElementById(`card-${slug}`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      document
        .getElementById(sectionId(sections[sectionIdx].title))
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const renderCard = (item: (typeof COMPONENTS_CATALOG)[number], idx: number) => {
    const isLarge = LARGE_PREVIEW_SLUGS.has(item.slug);
    const isHighlighted = highlightedSlug === item.slug;
    return (
      <Link
        key={`${category}-${item.slug}`}
        id={`card-${item.slug}`}
        href={`/components/${item.slug}`}
        style={{ animationDelay: `${Math.min(idx * 40, 200)}ms` }}
        className={`ai-fade-up flat-card group relative block scroll-mt-28 cursor-pointer rounded-[16px] transition-[transform,box-shadow] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.988] motion-reduce:active:scale-100 ${
          isLarge ? "sm:col-span-2" : ""
        } ${
          isHighlighted
            ? "ring-2 ring-zinc-950 ring-offset-2 ring-offset-background dark:ring-zinc-100"
            : ""
        }`}
      >
        <div className="flex h-full flex-col justify-between p-3.5 sm:p-4">
          <div
            className={`flat-well flex items-center justify-center overflow-hidden rounded-[8px] ${
              isFullBleed(item.slug) ? "" : "p-4"
            } ${isLarge ? "h-[270px] sm:h-[310px]" : "h-44"}`}
          >
            <div className={`pointer-events-none flex w-full items-center justify-center ${isFullBleed(item.slug) ? "h-full" : ""}`}>
              <ComponentPreview slug={item.slug} compact bleed={isFullBleed(item.slug)} />
            </div>
          </div>

        <div className="mt-3.5 flex items-end justify-between gap-3">
          <div className="min-w-0 flex-1">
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
            </div>
            <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
              {item.description}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-2">
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${labelColor(item.subCategory)}`}>
              {item.subCategory}
            </span>
            <span className="text-zinc-400 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:text-zinc-500 dark:group-hover:text-zinc-100">
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
      </Link>
    );
  };

  return (
    <div className="mx-auto max-w-[1220px] px-4 pt-12 pb-24 sm:px-6 sm:pt-16 lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:items-start lg:gap-10">
      {/* Sticky left sidebar: fixed search + category LineMap on top, scrollable LineMap sections below */}
      <aside className="hidden lg:sticky lg:top-24 lg:block">
        <div className="flex h-[calc(100vh-6rem)] flex-col overflow-x-hidden">
          {/* Upper sticky part: Search with kbd + Category LineMap */}
          <div className="shrink-0 space-y-5 pr-2">
            <div className="space-y-1.5">
              <div
                className={`bevel-surface flex w-full items-center gap-2 rounded-[10px] px-2.5 py-2 transition-shadow ${
                  trimmed && filteredItems.length === 0
                    ? "ring-1 ring-amber-500/50 dark:ring-amber-400/40"
                    : ""
                }`}
              >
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
                  ref={desktopSearchRef}
                  type="search"
                  maxLength={64}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      if (query) setQuery("");
                      else e.currentTarget.blur();
                    } else if (e.key === "Enter" && trimmed) {
                      e.preventDefault();
                      const firstSecIdx = sections.findIndex((s) => s.items.length > 0);
                      if (firstSecIdx !== -1) {
                        tactile.pop();
                        scrollToComponent(sections[firstSecIdx].items[0].slug, firstSecIdx);
                      } else {
                        tactile.deny();
                      }
                    }
                  }}
                  placeholder={`Search ${COMPONENT_ITEMS.length}...`}
                  aria-label="Search components"
                  aria-invalid={trimmed.length > 0 && filteredItems.length === 0}
                  className="min-w-0 flex-1 bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500 [&::-webkit-search-cancel-button]:hidden"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      tactile.off();
                      setQuery("");
                    }}
                    className="shrink-0 cursor-pointer text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  >
                    Clear
                  </button>
                ) : (
                  <span aria-hidden="true" className="inline-flex shrink-0 items-center gap-1">
                    <kbd className={KEYCAP_CLASS}>{modKey}</kbd>
                    <kbd className={KEYCAP_CLASS}>K</kbd>
                  </span>
                )}
              </div>
              {trimmed && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`px-1 text-[11px] ${
                    filteredItems.length === 0
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-zinc-500 dark:text-zinc-400"
                  }`}
                >
                  {isInvalidQuery
                    ? "Use letters or numbers to search."
                    : filteredItems.length === 0
                      ? "No matching components"
                      : `${filteredItems.length} ${filteredItems.length === 1 ? "match" : "matches"} · Enter to jump`}
                </p>
              )}
            </div>

            <LineMap
              label="Component categories"
              items={FILTER_OPTIONS.map((o) => o.label)}
              active={Math.max(0, FILTER_OPTIONS.findIndex((o) => o.id === category))}
              onSelect={(i) => selectCategory(FILTER_OPTIONS[i].id)}
            />
          </div>

          {/* Scrollable lower part: sections with LineMap for every sub-category */}
          {sections.length > 0 && (
            <div className="relative mt-5 flex min-h-0 flex-1 flex-col border-t border-zinc-200 dark:border-zinc-800">
              <nav
                aria-label="Component sections"
                className="min-h-0 flex-1 space-y-5 overflow-x-hidden overflow-y-auto pt-4 pr-2 pb-28"
              >
                {sections.map((sec, idx) => {
                  const isActive = idx === activeSection;
                  const activeItemIdx = sec.items.findIndex(
                    (item) => item.slug === highlightedSlug
                  );
                  return (
                    <div key={sec.title} className="min-w-0">
                      <button
                        type="button"
                        onClick={() => scrollToSection(idx)}
                        className={`mb-1.5 flex w-full cursor-pointer items-center justify-between gap-2 text-left text-[12.5px] font-medium transition-colors ${
                          isActive
                            ? "text-zinc-950 dark:text-zinc-50"
                            : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
                        }`}
                      >
                        <span className="truncate">{sec.title}</span>
                        <span className="shrink-0 text-[11px] text-zinc-400 dark:text-zinc-500">
                          {sec.items.length}
                        </span>
                      </button>
                      <LineMap
                        compact
                        label={sec.title}
                        items={sec.items.map((item) => item.name)}
                        active={activeItemIdx === -1 ? null : activeItemIdx}
                        onSelect={(itemIdx) =>
                          scrollToComponent(sec.items[itemIdx].slug, idx)
                        }
                      />
                    </div>
                  );
                })}
              </nav>
            </div>
          )}
        </div>
      </aside>
      <div className="mx-auto w-full max-w-4xl min-w-0">
      <header className="max-w-xl">
        <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[36px] dark:text-zinc-50">
          Animated React components
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Interactive primitives and AI-native interfaces — inspect live in the
          workbench and copy-paste into your codebase.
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

      {/* Narrow screens have no sidebar, so keep category tabs + search inline */}
      <div className="mt-8 space-y-3 lg:hidden">
        <SegmentedTabs
          options={FILTER_OPTIONS}
          value={category}
          onChange={selectCategory}
          ariaLabel="Filter components by category"
        />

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
            ref={mobileSearchRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                if (query) setQuery("");
                else e.currentTarget.blur();
              }
            }}
            placeholder={`Search ${COMPONENT_ITEMS.length} components (Accordion, Range Picker, Trace, Prompt Bar...)`}
            aria-label="Search components"
            className="w-full bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="shrink-0 cursor-pointer text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Clear
            </button>
          ) : (
            <span aria-hidden="true" className="hidden shrink-0 items-center gap-1 sm:inline-flex">
              <kbd className={KEYCAP_CLASS}>{modKey}</kbd>
              <kbd className={KEYCAP_CLASS}>K</kbd>
            </span>
          )}
        </div>
      </div>

      {/* Components: empty state or properly divided sections (Crafted first) */}
      <section className="mt-10" aria-labelledby="all-components-heading">
        <h2 id="all-components-heading" className="sr-only">
          {`Components (${filteredItems.length})`}
        </h2>

        {filteredItems.length === 0 ? (
          <div className="flat-card rounded-[16px]">
            <div className="flex flex-col items-center justify-center rounded-[8px] px-6 py-14 text-center">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {isInvalidQuery
                  ? "Enter letters or numbers to search"
                  : `No components match "${trimmed}"`}
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Try one of these or reset your filters.
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {SUGGESTED_QUERIES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      tactile.pop();
                      setCategory("all");
                      setQuery(s);
                    }}
                    className="bevel-pill cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium text-zinc-700 transition-transform active:scale-95 dark:text-zinc-200"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  tactile.off();
                  selectCategory("all");
                  setQuery("");
                }}
                className="bevel-btn mt-4 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium"
              >
                Reset filters
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            {sections.map((sec) => (
              <section key={sec.title} id={sectionId(sec.title)} className="scroll-mt-28">
                <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-zinc-200 pb-3 dark:border-zinc-800">
                  <h3 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {sec.title}
                  </h3>
                  <span className="text-sm text-zinc-500 dark:text-zinc-400">
                    {sec.items.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {sec.items.map((item, idx) => renderCard(item, idx))}
                </div>
              </section>
            ))}
          </div>
        )}
      </section>
      </div>

      {/* Seamless full-width noisy progressive blur along the bottom of the viewport */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-28"
      >
        <div
          className="absolute inset-0 backdrop-blur-[10px]"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.18) 32%, rgba(0,0,0,0.72) 70%, black 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.18) 32%, rgba(0,0,0,0.72) 70%, black 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.18] dark:opacity-[0.22]"
          style={{
            backgroundImage: "var(--bevel-noise)",
            backgroundRepeat: "repeat",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 55%, black 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 55%, black 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, transparent 0%, color-mix(in srgb, var(--background) 38%, transparent) 45%, color-mix(in srgb, var(--background) 82%, transparent) 78%, var(--background) 100%)",
          }}
        />
      </div>
    </div>
  );
}
