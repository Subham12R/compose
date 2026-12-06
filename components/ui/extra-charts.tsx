"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { tactile } from "@/lib/tactile-sound";
import { ArrowUpIcon, ArrowUpRightIcon } from "./icons";

function useRevealOnce<T extends HTMLElement>(initiallyRevealed = false) {
  const ref = useRef<T | null>(null);
  const [revealed, setRevealed] = useState(initiallyRevealed);

  useEffect(() => {
    if (initiallyRevealed) return;
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [initiallyRevealed]);

  return { ref, revealed };
}

const FLAT_CARD_CLASS =
  "group relative flex h-full flex-col justify-between flat-card rounded-[16px] p-5";

/* -------------------------------------------------------------------------- */
/* 1. SalesGoalGauge (Flat Modern 14-Wedge Segmented Semi-Circular Gauge)     */
/* -------------------------------------------------------------------------- */

function polarPoint(cx: number, cy: number, r: number, a: number) {
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function buildRoundedWedgePath(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  a1: number,
  a2: number,
  cornerR = 3.5
) {
  const padAngle = 0.048;
  const start = a1 + padAngle;
  const end = a2 - padAngle;
  const cr = Math.min(cornerR, (rOuter - rInner) * 0.35);
  const daOuter = cr / rOuter;
  const daInner = cr / rInner;

  // 4 corners clockwise: outer-start -> outer-end -> inner-end -> inner-start
  const pOuterStartArc = polarPoint(cx, cy, rOuter, start + daOuter);
  const pOuterEndArc = polarPoint(cx, cy, rOuter, end - daOuter);
  const pOuterEndCorner = polarPoint(cx, cy, rOuter, end);
  const pOuterEndRad = polarPoint(cx, cy, rOuter - cr, end);

  const pInnerEndRad = polarPoint(cx, cy, rInner + cr, end);
  const pInnerEndCorner = polarPoint(cx, cy, rInner, end);
  const pInnerEndArc = polarPoint(cx, cy, rInner, end - daInner);

  const pInnerStartArc = polarPoint(cx, cy, rInner, start + daInner);
  const pInnerStartCorner = polarPoint(cx, cy, rInner, start);
  const pInnerStartRad = polarPoint(cx, cy, rInner + cr, start);

  const pOuterStartRad = polarPoint(cx, cy, rOuter - cr, start);
  const pOuterStartCorner = polarPoint(cx, cy, rOuter, start);

  return [
    `M ${pOuterStartArc.x.toFixed(2)} ${pOuterStartArc.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 1 ${pOuterEndArc.x.toFixed(2)} ${pOuterEndArc.y.toFixed(2)}`,
    `Q ${pOuterEndCorner.x.toFixed(2)} ${pOuterEndCorner.y.toFixed(2)} ${pOuterEndRad.x.toFixed(2)} ${pOuterEndRad.y.toFixed(2)}`,
    `L ${pInnerEndRad.x.toFixed(2)} ${pInnerEndRad.y.toFixed(2)}`,
    `Q ${pInnerEndCorner.x.toFixed(2)} ${pInnerEndCorner.y.toFixed(2)} ${pInnerEndArc.x.toFixed(2)} ${pInnerEndArc.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 0 ${pInnerStartArc.x.toFixed(2)} ${pInnerStartArc.y.toFixed(2)}`,
    `Q ${pInnerStartCorner.x.toFixed(2)} ${pInnerStartCorner.y.toFixed(2)} ${pInnerStartRad.x.toFixed(2)} ${pInnerStartRad.y.toFixed(2)}`,
    `L ${pOuterStartRad.x.toFixed(2)} ${pOuterStartRad.y.toFixed(2)}`,
    `Q ${pOuterStartCorner.x.toFixed(2)} ${pOuterStartCorner.y.toFixed(2)} ${pOuterStartArc.x.toFixed(2)} ${pOuterStartArc.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

const WEDGE_COUNT = 14;
const DEFAULT_ACTIVE_WEDGES = 10; // ~72.5%

export function SalesGoalGauge({
  href,
  bare = false,
}: {
  href?: string;
  bare?: boolean;
}) {
  const gaugeId = useId();
  const { ref, revealed } = useRevealOnce<HTMLElement>(bare);
  const [activeCount, setActiveCount] = useState(DEFAULT_ACTIVE_WEDGES);
  const [hoveredWedge, setHoveredWedge] = useState<number | null>(null);

  const displayPercent =
    activeCount === DEFAULT_ACTIVE_WEDGES
      ? "72.5"
      : ((activeCount / WEDGE_COUNT) * 100).toFixed(1);

  const wedges = Array.from({ length: WEDGE_COUNT }, (_, i) => {
    const startAngle = Math.PI + (i / WEDGE_COUNT) * Math.PI;
    const endAngle = Math.PI + ((i + 1) / WEDGE_COUNT) * Math.PI;
    return {
      index: i,
      path: buildRoundedWedgePath(128, 122, 56, 94, startAngle, endAngle, 3.6),
    };
  });

  const innerContent = (
    <>
      <header className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
          Quarterly goal
        </h3>
        {href ? (
          <Link
            href={href}
            className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500 underline decoration-zinc-400/70 decoration-dotted underline-offset-[4px] transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <span>Gauge</span>
            <ArrowUpRightIcon className="h-3 w-3" />
          </Link>
        ) : (
          <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
            Gauge
          </span>
        )}
      </header>

      <div
        onMouseLeave={() => {
          setActiveCount(DEFAULT_ACTIVE_WEDGES);
          setHoveredWedge(null);
        }}
        className="relative my-3 flex flex-col items-center justify-center pt-3 pb-1"
      >
        {/* Flat floating badge */}
        <div className="pointer-events-none absolute top-1 left-2 z-10 inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-white px-2.5 py-0.5 text-[10px] font-medium text-zinc-900 shadow-[0_4px_12px_-4px_rgba(0,0,0,0.08)] tabular-nums dark:border-white/[0.1] dark:bg-zinc-800 dark:text-zinc-100">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: "var(--chart-4)" }}
          />
          <span>{displayPercent}%</span>
        </div>

        <svg
          viewBox="0 0 256 144"
          className="block w-full max-w-[244px] overflow-hidden"
          role="img"
          aria-label={`Sales goals at ${displayPercent}%`}
        >
          <defs>
            <linearGradient
              id={`${gaugeId}-lit`}
              x1="0"
              y1="0"
              x2="1"
              y2="0.4"
            >
              <stop offset="0%" stopColor="color-mix(in srgb, var(--chart-1) 70%, #d9f99d)" />
              <stop offset="100%" stopColor="var(--chart-1)" />
            </linearGradient>
          </defs>

          {wedges.map((w) => {
            const isLit = w.index < activeCount;
            const isFocused = hoveredWedge === w.index;
            const hasHover = hoveredWedge !== null;
            const scale = isFocused ? 1.065 : hasHover ? 0.985 : 1;
            const baseOpacity = isLit ? 1 : 0.14;
            const targetOpacity = hasHover
              ? isFocused
                ? 1
                : isLit
                  ? 0.42
                  : 0.08
              : baseOpacity;

            return (
              <g
                key={w.index}
                onMouseEnter={() => {
                  if (hoveredWedge !== w.index) {
                    tactile.tick(w.index / (WEDGE_COUNT - 1), 28);
                  }
                  setHoveredWedge(w.index);
                  setActiveCount(w.index + 1);
                }}
                onClick={() => {
                  tactile.tick(w.index / (WEDGE_COUNT - 1), 28);
                  setActiveCount(w.index + 1);
                }}
                style={{
                  transform: `scale(${scale})`,
                  transformOrigin: "128px 122px",
                  transition: "transform 280ms cubic-bezier(0.34, 1.45, 0.64, 1)",
                }}
                className="cursor-pointer"
              >
                <path
                  d={w.path}
                  fill={isLit ? `url(#${gaugeId}-lit)` : "var(--chart-1)"}
                  fillOpacity={targetOpacity}
                  style={{
                    animationDelay: `${w.index * 32}ms`,
                    transition: "fill-opacity 200ms ease",
                  }}
                  className={revealed ? "chart-wedge-pop" : "opacity-0"}
                />
              </g>
            );
          })}

          <text
            x="128"
            y="108"
            textAnchor="middle"
            key={displayPercent}
            className="micro-pop fill-zinc-950 text-[26px] font-semibold tracking-tight tabular-nums dark:fill-zinc-50"
          >
            {displayPercent}%
          </text>
          <text
            x="128"
            y="128"
            textAnchor="middle"
            className="fill-zinc-500 text-[11px] font-medium dark:fill-zinc-400"
          >
            sales goals
          </text>
        </svg>
      </div>

      {/* Compact flat stat cards matching screenshot */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <div className="rounded-[10px] bg-zinc-50 px-3 py-2 dark:bg-zinc-800/50">
          <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
            Milestones
          </p>
          <div className="mt-1 flex items-center justify-between gap-1">
            <span className="text-xs font-semibold text-zinc-950 tabular-nums dark:text-zinc-50">
              {activeCount} / {WEDGE_COUNT}
            </span>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-700 dark:text-emerald-400">
              <ArrowUpIcon className="h-2 w-2" />
              <span>4.2%</span>
            </span>
          </div>
        </div>

        <div className="rounded-[10px] bg-zinc-50 px-3 py-2 dark:bg-zinc-800/50">
          <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
            Revenue
          </p>
          <div className="mt-1 flex items-center justify-between gap-1">
            <span className="text-xs font-semibold text-zinc-950 tabular-nums dark:text-zinc-50">
              $31.4k
            </span>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-orange-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-orange-700 dark:text-orange-400">
              <ArrowUpIcon className="h-2 w-2" />
              <span>5.1%</span>
            </span>
          </div>
        </div>
      </div>
    </>
  );

  if (bare) {
    return <div className="w-full max-w-[340px]">{innerContent}</div>;
  }

  return (
    <article ref={ref} className={FLAT_CARD_CLASS}>
      {innerContent}
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. HatchedRevenueChart (Flat Diagonal-Hatched Bars + Floating Tooltip)     */
/* -------------------------------------------------------------------------- */

const REVENUE_MONTHS = [
  { month: "Jul", full: "July 2026", base: 28, cap: 15, count: "41,280", rev: "$38,410.20" },
  { month: "Aug", full: "August 2026", base: 24, cap: 13, count: "34,120", rev: "$31,940.55" },
  { month: "Sep", full: "September 2026", base: 48, cap: 17, count: "73,940", rev: "$63,773.83" },
  { month: "Oct", full: "October 2026", base: 70, cap: 20, count: "91,400", rev: "$84,190.00" },
  { month: "Nov", full: "November 2026", base: 38, cap: 13, count: "52,810", rev: "$46,205.10" },
  { month: "Dec", full: "December 2026", base: 58, cap: 18, count: "80,150", rev: "$71,320.45" },
] as const;

export function HatchedRevenueChart({
  href,
  bare = false,
}: {
  href?: string;
  bare?: boolean;
}) {
  const id = useId();
  const { ref, revealed } = useRevealOnce<HTMLElement>(bare);
  const [activeIdx, setActiveIdx] = useState(2); // Sep

  const active = REVENUE_MONTHS[activeIdx];
  const barCenters = REVENUE_MONTHS.map((_, i) => 22 + i * 42);
  const activeCenter = barCenters[activeIdx];
  const tooltipLeftPct = Math.min(72, Math.max(24, (activeCenter / 256) * 100));

  const innerContent = (
    <>
      <div>
        <header className="flex items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            Monthly revenue
          </h3>
          {href ? (
            <Link
              href={href}
              className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500 underline decoration-zinc-400/70 decoration-dotted underline-offset-[4px] transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <span>Hatched</span>
              <ArrowUpRightIcon className="h-3 w-3" />
            </Link>
          ) : (
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              Hatched
            </span>
          )}
        </header>

        {/* Clean flat legend */}
        <div className="mt-2 flex items-center gap-3 text-[10px] text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-zinc-200 dark:bg-zinc-700" />
            <span>Total Sales</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: "var(--chart-4)" }}
            />
            <span>Total Revenue</span>
          </span>
        </div>
      </div>

      <div className="relative my-2 pt-16 pb-1">
        {/* Flat gliding floating tooltip */}
        <div
          className="pointer-events-none absolute top-1 z-20 -translate-x-1/2 rounded-[10px] border border-black/[0.07] bg-white px-2.5 py-1.5 shadow-[0_6px_18px_-6px_rgba(0,0,0,0.12)] transition-[left] duration-300 ease-[cubic-bezier(0.34,1.32,0.64,1)] dark:border-white/[0.1] dark:bg-zinc-800"
          style={{ left: `${tooltipLeftPct}%` }}
        >
          <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
            {active.full}
          </p>
          <div className="mt-1 flex items-center gap-1.5 font-mono text-[10px] text-zinc-600 tabular-nums dark:text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
            <span>{active.count}</span>
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold text-zinc-950 tabular-nums dark:text-zinc-50">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: "var(--chart-4)" }}
            />
            <span>{active.rev}</span>
          </div>
        </div>

        <svg
          viewBox="0 0 256 148"
          className="block w-full overflow-hidden"
          role="img"
          aria-label="Monthly revenue hatched bar chart"
        >
          <defs>
            <pattern
              id={`${id}-hatch-muted`}
              width="6"
              height="6"
              patternTransform="rotate(42 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="6" height="6" fill="currentColor" fillOpacity="0.06" />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                stroke="currentColor"
                strokeOpacity="0.11"
                strokeWidth="2"
              />
            </pattern>
            <pattern
              id={`${id}-hatch-orange`}
              width="6"
              height="6"
              patternTransform="rotate(42 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <rect width="6" height="6" fill="var(--chart-4)" />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                stroke="#ffffff"
                strokeOpacity="0.22"
                strokeWidth="2"
              />
            </pattern>
          </defs>

          {[24, 60, 96, 134].map((yPos) => (
            <line
              key={yPos}
              x1="6"
              y1={yPos}
              x2="250"
              y2={yPos}
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeDasharray="3 4"
            />
          ))}

          {REVENUE_MONTHS.map((m, i) => {
            const isSelected = i === activeIdx;
            const cx = barCenters[i];
            const barW = 30;
            const x = cx - barW / 2;
            const baseline = 134;
            const baseY = baseline - m.base;
            const capY = baseY - 4 - m.cap;
            const fill = isSelected
              ? `url(#${id}-hatch-orange)`
              : `url(#${id}-hatch-muted)`;

            return (
              <g
                key={m.month}
                onMouseEnter={() => {
                  if (activeIdx !== i) {
                    tactile.tick((m.base + m.cap) / 90, 32);
                    setActiveIdx(i);
                  }
                }}
                onClick={() => {
                  tactile.tick((m.base + m.cap) / 90, 32);
                  setActiveIdx(i);
                }}
                className={`cursor-pointer ${
                  revealed ? "chart-bar-rise" : "opacity-0"
                }`}
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <g
                  className="transition-[transform,opacity] duration-280 ease-[cubic-bezier(0.34,1.4,0.64,1)]"
                  style={{
                    transform: isSelected ? "scale(1.04)" : "scale(0.985)",
                    transformOrigin: `${cx}px ${baseline}px`,
                    opacity: isSelected ? 1 : 0.5,
                  }}
                >
                  <rect
                    x={x}
                    y={baseY}
                    width={barW}
                    height={m.base}
                    rx="7"
                    fill={fill}
                  />
                  <rect
                    x={x}
                    y={capY}
                    width={barW}
                    height={m.cap}
                    rx="7"
                    fill={fill}
                  />
                  {isSelected && (
                    <circle
                      cx={cx}
                      cy={capY - 6}
                      r="3"
                      fill="var(--chart-4)"
                      stroke="var(--background)"
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="grid grid-cols-6 justify-items-center">
        {REVENUE_MONTHS.map((m, i) => (
          <button
            key={m.month}
            type="button"
            onClick={() => setActiveIdx(i)}
            onMouseEnter={() => setActiveIdx(i)}
            className={`cursor-pointer rounded-full px-2 py-0.5 font-mono text-[11px] transition-all ${
              i === activeIdx
                ? "micro-pop bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {m.month}
          </button>
        ))}
      </div>
    </>
  );

  if (bare) {
    return <div className="w-full max-w-[340px]">{innerContent}</div>;
  }

  return (
    <article ref={ref} className={FLAT_CARD_CLASS}>
      {innerContent}
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. SegmentedMetricsChart (Clean Flat Ticks & Velocity Meters)              */
/* -------------------------------------------------------------------------- */

const ALLOCATION_GROUPS = [
  {
    id: "compute",
    label: "Compute",
    amount: "$201",
    bars: 10,
    color: "var(--chart-3)",
    share: "40.78%",
  },
  {
    id: "inference",
    label: "Inference",
    amount: "$303",
    bars: 8,
    color: "var(--chart-4)",
    share: "28.24%",
  },
  {
    id: "storage",
    label: "Storage",
    amount: "$101",
    bars: 6,
    color: "var(--chart-2)",
    share: "21.16%",
  },
  {
    id: "edge",
    label: "Edge",
    amount: "$34",
    bars: 4,
    color: "var(--chart-1)",
    share: "9.82%",
  },
] as const;

const METER_ROWS = [
  {
    label: "Adoption Rate",
    delta: "4.8%",
    percent: "84%",
    filled: 28,
    total: 34,
    color: "var(--chart-1)",
  },
  {
    label: "Target Sales",
    delta: "2.2%",
    percent: "67%",
    filled: 22,
    total: 34,
    color: "var(--chart-2)",
  },
] as const;

export function SegmentedMetricsChart({
  href,
  bare = false,
}: {
  href?: string;
  bare?: boolean;
}) {
  const { ref, revealed } = useRevealOnce<HTMLElement>(bare);
  const [hoveredGroup, setHoveredGroup] = useState<string | null>(null);

  const spotlight = ALLOCATION_GROUPS.find((g) => g.id === hoveredGroup);

  const innerContent = (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            Resource allocation &amp; velocity
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {spotlight
              ? `${spotlight.label}: ${spotlight.amount} (${spotlight.share})`
              : "Hover any allocation segment to inspect spend distribution."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
            $639 total
          </span>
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

      {/* Top flat metric columns (matching Image 1 Sales Overview) */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ALLOCATION_GROUPS.map((grp) => {
          const isActive = hoveredGroup === grp.id;
          const isDimmed = hoveredGroup !== null && !isActive;
          return (
            <button
              key={grp.id}
              type="button"
              onMouseEnter={() => {
                if (hoveredGroup !== grp.id) {
                  tactile.tick(grp.bars / 10, 32);
                }
                setHoveredGroup(grp.id);
              }}
              onMouseLeave={() => setHoveredGroup(null)}
              onClick={() => {
                tactile.tick(grp.bars / 10, 32);
                setHoveredGroup((prev) => (prev === grp.id ? null : grp.id));
              }}
              className={`cursor-pointer text-left transition-[opacity,transform] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] ${
                isDimmed ? "opacity-40" : "opacity-100"
              }`}
            >
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-[3px]"
                  style={{ background: grp.color }}
                />
                <span>{grp.label}</span>
              </div>
              <p className="mt-1 text-lg font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50">
                {grp.share}
              </p>
            </button>
          );
        })}
      </div>

      {/* Clean flat vertical pill ticks */}
      <div className="mt-3.5 flex h-11 items-stretch gap-1 overflow-hidden py-0.5">
        {ALLOCATION_GROUPS.map((grp) => {
          const isActive = hoveredGroup === grp.id;
          const isDimmed = hoveredGroup !== null && !isActive;
          return (
            <div
              key={grp.id}
              onMouseEnter={() => {
                if (hoveredGroup !== grp.id) {
                  tactile.tick(grp.bars / 10, 32);
                }
                setHoveredGroup(grp.id);
              }}
              onMouseLeave={() => setHoveredGroup(null)}
              style={{ flex: grp.bars }}
              className={`flex cursor-pointer items-stretch gap-[3px] transition-opacity duration-200 ${
                isDimmed ? "opacity-25" : "opacity-100"
              }`}
            >
              {Array.from({ length: grp.bars }, (_, bIdx) => (
                <span
                  key={bIdx}
                  style={{
                    animationDelay: `${bIdx * 18}ms`,
                    background: grp.color,
                  }}
                  className={`flex-1 rounded-full transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-y-115 hover:opacity-100 ${
                    isActive ? "scale-y-110 opacity-100" : "opacity-75"
                  } ${revealed ? "chart-tick-in" : "opacity-0"}`}
                />
              ))}
            </div>
          );
        })}
      </div>

      {/* Dual Flat Pill Velocity Meters */}
      <div className="mt-5 space-y-3 border-t border-black/[0.05] pt-4 dark:border-white/[0.06]">
        {METER_ROWS.map((row, rowIdx) => (
          <div key={row.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                {row.label}
              </span>
              <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                  <ArrowUpIcon className="h-2.5 w-2.5" />
                  <span>{row.delta}</span>
                </span>
                <span className="font-semibold text-zinc-950 dark:text-zinc-50">
                  {row.percent}
                </span>
              </div>
            </div>

            <div className="flex h-7 items-stretch gap-[3px] overflow-hidden py-0.5">
              {Array.from({ length: row.total }, (_, i) => {
                const filled = i < row.filled;
                return (
                  <span
                    key={i}
                    style={{
                      animationDelay: `${rowIdx * 120 + i * 16}ms`,
                      background: filled ? row.color : undefined,
                    }}
                    className={`flex-1 rounded-full transition-transform duration-150 hover:scale-y-110 ${
                      revealed ? "chart-tick-in" : "opacity-0"
                    } ${
                      filled
                        ? "opacity-80"
                        : "bg-zinc-200/75 dark:bg-zinc-800/80"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );

  if (bare) {
    return <div className="w-full max-w-[440px]">{innerContent}</div>;
  }

  return (
    <article ref={ref} className={`${FLAT_CARD_CLASS} sm:col-span-2`}>
      {innerContent}
    </article>
  );
}
