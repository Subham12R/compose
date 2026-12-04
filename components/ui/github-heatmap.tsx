"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import FigmaFrame from "./figma-frame";
import { ArrowUpRightIcon } from "./icons";

export type ContributionLevel =
  | "NONE"
  | "FIRST_QUARTILE"
  | "SECOND_QUARTILE"
  | "THIRD_QUARTILE"
  | "FOURTH_QUARTILE";

export interface ContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
}

export type HeatmapMode = "default" | "city-lights" | "twinkle";

const LEVELS: readonly ContributionLevel[] = [
  "NONE",
  "FIRST_QUARTILE",
  "SECOND_QUARTILE",
  "THIRD_QUARTILE",
  "FOURTH_QUARTILE",
];

function twinkleTiming(w: number, d: number) {
  const n = Math.abs(Math.sin(w * 12.9898 + d * 78.233) * 43758.5453) % 1;
  return {
    animationDelay: `-${(n * 9).toFixed(2)}s`,
    animationDuration: `${(5 + n * 6).toFixed(2)}s`,
  };
}

function formatDateUtc(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function buildSampleContributions(weekCount = 52) {
  let seed = 842197;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  // Fixed reference date ending Dec 1, 2026 UTC for deterministic SSR hydration.
  const endMs = Date.UTC(2026, 11, 1);
  const totalDays = weekCount * 7;
  const startMs = endMs - (totalDays - 1) * 86_400_000;
  const startDate = new Date(startMs);
  const padDays = startDate.getUTCDay();

  const weeks: ContributionDay[][] = [];
  let currentWeek: ContributionDay[] = [];
  let total = 0;

  for (let i = 0; i < padDays; i++) {
    currentWeek.push({
      date: `pad-${i}`,
      count: 0,
      level: "NONE",
    });
  }

  for (let i = 0; i < totalDays; i++) {
    const d = new Date(startMs + i * 86_400_000);
    const iso = d.toISOString().slice(0, 10);
    const dow = d.getUTCDay();
    const weekIdx = Math.floor(i / 7);

    // Simulate realistic sprint bursts and quieter weekends.
    const sprintBoost =
      weekIdx === 8 || weekIdx === 21 || weekIdx === 34 || weekIdx === 46
        ? 1.75
        : weekIdx % 7 === 3
          ? 1.28
          : 1;
    const isWeekend = dow === 0 || dow === 6;
    const activeChance = isWeekend ? 0.56 : 0.84;

    let count = 0;
    let levelIdx = 0;
    if (rand() < activeChance) {
      const r = rand() * sprintBoost;
      if (r > 1.05) {
        levelIdx = 4;
        count = 9 + Math.floor(rand() * 9);
      } else if (r > 0.72) {
        levelIdx = 3;
        count = 6 + Math.floor(rand() * 4);
      } else if (r > 0.4) {
        levelIdx = 2;
        count = 3 + Math.floor(rand() * 3);
      } else {
        levelIdx = 1;
        count = 1 + Math.floor(rand() * 2);
      }
    }

    total += count;
    currentWeek.push({
      date: iso,
      count,
      level: LEVELS[levelIdx],
    });

    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push({
        date: `pad-end-${currentWeek.length}`,
        count: 0,
        level: "NONE",
      });
    }
    weeks.push(currentWeek);
  }

  return { weeks, totalContributions: total };
}

function getLevelStyle(level: ContributionLevel, glowing: boolean) {
  if (level === "NONE") return undefined;

  const mixPct =
    level === "FIRST_QUARTILE"
      ? 28
      : level === "SECOND_QUARTILE"
        ? 52
        : level === "THIRD_QUARTILE"
          ? 76
          : 100;

  const backgroundColor =
    mixPct === 100
      ? "var(--chart-1, #19ba62)"
      : `color-mix(in srgb, var(--chart-1, #19ba62) ${mixPct}%, transparent)`;

  return {
    backgroundColor,
    boxShadow: glowing
      ? `0 0 ${level === "FOURTH_QUARTILE" ? "7px" : "4px"} color-mix(in srgb, var(--chart-1, #19ba62) 65%, transparent)`
      : undefined,
  };
}

interface HoveredCell {
  date: string;
  count: number;
  xPct: number;
  yPx: number;
}

export function GithubHeatmap({
  username = "subham12r",
  bare = false,
  compact = false,
  href,
  className,
}: {
  username?: string;
  bare?: boolean;
  compact?: boolean;
  href?: string;
  className?: string;
}) {
  const rawId = useId().replace(/:/g, "");
  const filterId = `cal-gooey-${rawId}`;
  const gridRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [mode, setMode] = useState<HeatmapMode>("default");
  const [hovered, setHovered] = useState<HoveredCell | null>(null);
  const [gooey, setGooey] = useState(false);

  const { weeks, totalContributions } = useMemo(
    () => buildSampleContributions(compact ? 36 : 52),
    [compact]
  );

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  function handleCellEnter(
    day: ContributionDay,
    e: React.MouseEvent<HTMLDivElement>
  ) {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    const grid = gridRef.current;
    if (!grid) return;
    const gridRect = grid.getBoundingClientRect();
    const cellRect = e.currentTarget.getBoundingClientRect();
    const rawPct =
      ((cellRect.left + cellRect.width / 2 - gridRect.left) /
        Math.max(1, gridRect.width)) *
      100;
    const xPct = Math.min(Math.max(rawPct, 16), 84);
    const yPx = cellRect.top - gridRect.top;

    setHovered({
      date: day.date,
      count: day.count,
      xPct,
      yPx,
    });
    setGooey(true);
  }

  function handleGridLeave() {
    setHovered(null);
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => setGooey(false), 420);
  }

  const open = hovered !== null;
  const content = (
    <div className={cn("flex w-full flex-col gap-3.5", className)}>
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <svg
            height="15"
            width="15"
            viewBox="0 0 16 16"
            aria-hidden="true"
            className="fill-current text-zinc-700 dark:text-zinc-300"
          >
            <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
          </svg>
          <span className="text-xs font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            @{username}
          </span>
          <span className="font-mono text-[11px] text-zinc-500 tabular-nums dark:text-zinc-400">
            {totalContributions.toLocaleString()} contributions
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!compact && (
            <div className="bevel-well inline-flex items-center gap-0.5 rounded-full p-0.5">
              {(
                [
                  { id: "default", label: "Default" },
                  { id: "city-lights", label: "Glow" },
                  { id: "twinkle", label: "Twinkle" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={cn(
                    "cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors",
                    mode === opt.id
                      ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {href && (
            <Link
              href={href}
              className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500 underline decoration-zinc-400/70 decoration-dotted underline-offset-[4px] transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <span>Inspect</span>
              <ArrowUpRightIcon className="h-3 w-3" />
            </Link>
          )}
        </div>
      </div>

      {/* Contribution Matrix */}
      <div
        ref={gridRef}
        onMouseLeave={handleGridLeave}
        className="relative flex w-full gap-[3px] overflow-visible py-1"
      >
        {/* Gooey Liquid Hover Tooltip */}
        {(open || gooey) && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-30 -translate-x-1/2 overflow-visible"
            style={{
              left: `${hovered?.xPct ?? 50}%`,
              top: (hovered?.yPx ?? 0) - 52,
              width: 244,
              height: 46,
            }}
          >
            <svg className="sr-only h-0 w-0" focusable="false">
              <defs>
                <filter
                  id={filterId}
                  x="-60%"
                  y="-60%"
                  width="220%"
                  height="220%"
                  colorInterpolationFilters="sRGB"
                >
                  <feGaussianBlur
                    in="SourceGraphic"
                    stdDeviation="6"
                    result="blur"
                  />
                  <feColorMatrix
                    in="blur"
                    mode="matrix"
                    values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
                    result="goo"
                  />
                </filter>
              </defs>
            </svg>

            <div
              className="relative flex h-full w-full items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.34,1.38,0.64,1)]"
              style={{
                opacity: open ? 1 : 0,
                transform: open
                  ? "translateY(0) scale(1)"
                  : "translateY(8px) scale(0.45)",
              }}
            >
              <div
                className="rounded-lg border border-black/[0.08] bg-zinc-950 px-2.5 py-1.5 text-[11px] whitespace-nowrap text-white shadow-lg dark:border-white/[0.12] dark:bg-zinc-100 dark:text-zinc-950"
                style={gooey ? undefined : { filter: `url(#${filterId})` }}
              >
                <span className="font-semibold tabular-nums">
                  {hovered?.count ?? 0}
                </span>{" "}
                <span className="opacity-75">
                  contribution{(hovered?.count ?? 0) === 1 ? "" : "s"} on{" "}
                  {hovered ? formatDateUtc(hovered.date) : ""}
                </span>
              </div>
            </div>
          </div>
        )}

        {weeks.map((week, weekIndex) => (
          <div
            key={weekIndex}
            className="flex min-w-0 flex-1 flex-col gap-[3px]"
          >
            {week.map((day, dayIndex) => {
              if (day.date.startsWith("pad-")) {
                return (
                  <div key={day.date} className="aspect-square w-full" />
                );
              }

              const isGlowing =
                mode === "city-lights" && day.count > 0;
              const isTwinkle = mode === "twinkle" && day.count > 0;
              const isFocused = hovered?.date === day.date;

              return (
                <div
                  key={day.date}
                  onMouseEnter={(e) => handleCellEnter(day, e)}
                  className={cn(
                    "aspect-square w-full rounded-[2.5px] transition-transform duration-150",
                    day.level === "NONE" &&
                      "bg-zinc-200/75 dark:bg-zinc-800/80",
                    isTwinkle && "cal-twinkle",
                    isFocused && "z-20 scale-125"
                  )}
                  style={{
                    ...getLevelStyle(day.level, isGlowing),
                    ...(isTwinkle
                      ? twinkleTiming(weekIndex, dayIndex)
                      : undefined),
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
        <span className="font-mono text-[10px]">
          {hovered
            ? `${hovered.count} contributions · ${formatDateUtc(hovered.date)}`
            : "Hover squares to inspect daily commits"}
        </span>

        <div className="flex items-center gap-1 font-mono text-[10px]">
          <span>Less</span>
          {LEVELS.map((lvl) => (
            <span
              key={lvl}
              className={cn(
                "h-2.5 w-2.5 rounded-[2px]",
                lvl === "NONE" && "bg-zinc-200/75 dark:bg-zinc-800/80"
              )}
              style={getLevelStyle(lvl, false)}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );

  if (bare) {
    return content;
  }

  return (
    <article className="group relative flex flex-col justify-between rounded-[16px] border border-black/[0.06] bg-white/95 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-black/[0.11] hover:shadow-[0_10px_28px_-14px_rgba(0,0,0,0.1)] dark:border-white/[0.08] dark:bg-zinc-900/80 dark:hover:border-white/[0.14]">
      <FigmaFrame radiusLabel="R 16" showDimensions />
      {content}
    </article>
  );
}

export default GithubHeatmap;
