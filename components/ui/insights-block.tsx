"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import FigmaFrame from "./figma-frame";
import { ArrowUpRightIcon } from "./icons";

export interface DailyInsightPoint {
  date: string;
  visitors: number;
  views: number;
}

type SeriesFocus = "all" | "visitors" | "views";

const W = 600;
const H = 190;
const PAD_Y = 16;
const GRID_ROWS = 5;

function formatDayMonthUtc(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

// Monotone cubic interpolation (Fritsch-Carlson): smooth curves without overshooting.
function monotonePath(points: Array<[number, number]>) {
  const n = points.length;
  if (n < 2) return "";
  const dx = points.slice(1).map((p, i) => p[0] - points[i][0]);
  const slope = points.slice(1).map((p, i) => (p[1] - points[i][1]) / dx[i]);
  const m = points.map((_, i) =>
    i === 0
      ? slope[0]
      : i === n - 1
        ? slope[n - 2]
        : slope[i - 1] * slope[i] <= 0
          ? 0
          : (slope[i - 1] + slope[i]) / 2
  );
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / slope[i];
    const b = m[i + 1] / slope[i];
    const h = a * a + b * b;
    if (h > 9) {
      const t = 3 / Math.sqrt(h);
      m[i] = t * a * slope[i];
      m[i + 1] = t * b * slope[i];
    }
  }
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const third = dx[i] / 3;
    d += `C${x0 + third},${y0 + m[i] * third} ${x1 - third},${y1 - m[i + 1] * third} ${x1},${y1}`;
  }
  return d;
}

function buildSampleInsights() {
  const days = 30;
  const half = days / 2;
  let seed = 1234567;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  // Fixed UTC window ending 2026-12-01 for deterministic SSR hydration.
  const endMs = Date.UTC(2026, 11, 1);
  const daily: DailyInsightPoint[] = Array.from({ length: days }, (_, i) => {
    const dt = new Date(endMs - (days - 1 - i) * 86_400_000);
    const iso = dt.toISOString().slice(0, 10);
    const spike =
      i === 11 ? 1.85 : i === 16 ? 3.4 : i === 22 ? 2.4 : i === 26 ? 4.4 : 1;
    const visitors = Math.round((64 + rand() * 28) * spike);
    const views = Math.round(visitors * (2.6 + rand() * 0.75));
    return { date: iso, visitors, views };
  });

  const sum = (list: DailyInsightPoint[], key: "visitors" | "views") =>
    list.reduce((acc, item) => acc + item[key], 0);
  const pctChange = (cur: number, prev: number) =>
    prev > 0 ? ((cur - prev) / prev) * 100 : null;

  const visitorsTotal = Math.round(sum(daily, "visitors") * 0.82);
  const viewsTotal = sum(daily, "views");

  return {
    daily,
    visitors: visitorsTotal,
    views: viewsTotal,
    today: daily[days - 1].visitors,
    visitorsChange: pctChange(
      sum(daily.slice(half), "visitors"),
      sum(daily.slice(0, half), "visitors")
    ),
    viewsChange: pctChange(
      sum(daily.slice(half), "views"),
      sum(daily.slice(0, half), "views")
    ),
    topPage: "/components",
    rangeLabel: `${formatDayMonthUtc(daily[0].date)} – ${formatDayMonthUtc(daily[days - 1].date)}`,
  };
}

function TrendBadge({ value }: { value: number | null }) {
  if (value === null || !Number.isFinite(value)) return null;
  const up = value >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-mono text-[11px] tabular-nums",
        up
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-rose-500 dark:text-rose-400"
      )}
    >
      <ArrowUpRightIcon
        className={cn("h-3 w-3", !up && "rotate-90")}
      />
      <span>
        {Math.abs(value).toFixed(Math.abs(value) < 10 ? 1 : 0)}%
      </span>
    </span>
  );
}

export function InsightsBlock({
  bare = false,
  compact = false,
  href,
  className,
}: {
  bare?: boolean;
  compact?: boolean;
  href?: string;
  className?: string;
}) {
  const rawId = useId().replace(/:/g, "");
  const fadeId = `insights-fade-${rawId}`;
  const maskId = `insights-mask-${rawId}`;
  const areaId = `insights-area-${rawId}`;

  const data = useMemo(() => buildSampleInsights(), []);
  const [focus, setFocus] = useState<SeriesFocus>("all");
  const [index, setIndex] = useState(data.daily.length - 1);
  const [visible, setVisible] = useState(false);

  const n = data.daily.length;

  const { visitorPts, viewPts, visitorPath, viewPath, visitorAreaPath } =
    useMemo(() => {
      const scalePts = (key: "visitors" | "views") => {
        const max = Math.max(1, ...data.daily.map((d) => d[key]));
        return data.daily.map((d, i): [number, number] => [
          (i / Math.max(1, n - 1)) * W,
          H - PAD_Y - (d[key] / max) * (H - PAD_Y * 2),
        ]);
      };

      const vPts = scalePts("visitors");
      const wPts = scalePts("views");
      const vCurve = monotonePath(vPts);
      const wCurve = monotonePath(wPts);
      const bottomY = H - PAD_Y;
      const area = vCurve
        ? `${vCurve} L${W},${bottomY} L0,${bottomY} Z`
        : "";

      return {
        visitorPts: vPts,
        viewPts: wPts,
        visitorPath: vCurve,
        viewPath: wCurve,
        visitorAreaPath: area,
      };
    }, [data.daily, n]);

  function handlePointer(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(
      1,
      Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width))
    );
    setIndex(Math.round(ratio * (n - 1)));
    setVisible(true);
  }

  const point = data.daily[index];
  const left = (index / Math.max(1, n - 1)) * 100;
  const activeY =
    focus === "views"
      ? (viewPts[index]?.[1] ?? H / 2)
      : (visitorPts[index]?.[1] ?? H / 2);

  const visitorsOpacity = focus === "views" ? 0.22 : 1;
  const viewsOpacity = focus === "visitors" ? 0.2 : 0.85;

  const glide =
    "transition-[left,top,transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none";

  const body = (
    <div className={cn("flex w-full flex-col gap-4", className)}>
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              Insights
            </h3>
            <span className="bevel-pill rounded-full px-2 py-0.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
              {data.rangeLabel}
            </span>
          </div>
          {!compact && (
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Cookie-free telemetry with monotonic spline scrubbing.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!compact && (
            <div className="bevel-well inline-flex items-center gap-0.5 rounded-full p-0.5">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "visitors", label: "Visitors" },
                  { id: "views", label: "Views" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFocus(opt.id)}
                  className={cn(
                    "cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-colors",
                    focus === opt.id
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

      {/* 4 KPI Stat Cells */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="bevel-well rounded-[10px] px-3 py-2.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Visitors
            </span>
            <TrendBadge value={data.visitorsChange} />
          </div>
          <p className="mt-1 text-base font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50">
            {data.visitors.toLocaleString("en-US")}
          </p>
        </div>

        <div className="bevel-well rounded-[10px] px-3 py-2.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Views
            </span>
            <TrendBadge value={data.viewsChange} />
          </div>
          <p className="mt-1 text-base font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50">
            {data.views.toLocaleString("en-US")}
          </p>
        </div>

        <div className="bevel-well rounded-[10px] px-3 py-2.5">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Today
          </span>
          <p className="mt-1 text-base font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50">
            {data.today.toLocaleString("en-US")}
          </p>
        </div>

        <div className="bevel-well rounded-[10px] px-3 py-2.5">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Top page
          </span>
          <p className="mt-1 truncate font-mono text-xs font-semibold text-zinc-950 dark:text-zinc-50">
            {data.topPage}
          </p>
        </div>
      </div>

      {/* Monotone Spline Chart + Interactive Scrubber */}
      <div
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
        onPointerLeave={() => setVisible(false)}
        role="img"
        aria-label={`Daily visitors and views over ${n} days`}
        className={cn(
          "relative w-full touch-pan-y select-none",
          compact ? "h-36" : "h-48"
        )}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            <linearGradient id={fadeId} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.06" stopColor="#fff" stopOpacity="1" />
              <stop offset="0.94" stopColor="#fff" stopOpacity="1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask
              id={maskId}
              maskUnits="userSpaceOnUse"
              x="0"
              y="-20"
              width={W}
              height={H + 40}
            >
              <rect
                x="0"
                y="-20"
                width={W}
                height={H + 40}
                fill={`url(#${fadeId})`}
              />
            </mask>
            <linearGradient id={areaId} x1="0" x2="0" y1="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--chart-1, #19ba62)"
                stopOpacity="0.24"
              />
              <stop
                offset="100%"
                stopColor="var(--chart-1, #19ba62)"
                stopOpacity="0"
              />
            </linearGradient>
          </defs>

          {Array.from({ length: GRID_ROWS }, (_, i) => {
            const y = PAD_Y + (i / (GRID_ROWS - 1)) * (H - PAD_Y * 2);
            return (
              <line
                key={i}
                x1="0"
                x2={W}
                y1={y}
                y2={y}
                className="stroke-zinc-200 dark:stroke-zinc-800"
                strokeDasharray="3 5"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}

          <g
            mask={`url(#${maskId})`}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {visitorAreaPath && (
              <path
                d={visitorAreaPath}
                fill={`url(#${areaId})`}
                stroke="none"
                style={{
                  opacity: visitorsOpacity,
                  transition: "opacity 220ms ease",
                }}
              />
            )}
            <path
              d={viewPath}
              className="stroke-zinc-300 dark:stroke-zinc-600"
              strokeWidth={3.25}
              vectorEffect="non-scaling-stroke"
              style={{
                opacity: viewsOpacity,
                transition: "opacity 220ms ease",
              }}
            />
            <path
              d={visitorPath}
              stroke="var(--chart-1, #19ba62)"
              strokeWidth={2.25}
              vectorEffect="non-scaling-stroke"
              style={{
                opacity: visitorsOpacity,
                transition: "opacity 220ms ease",
              }}
            />
          </g>
        </svg>

        {point && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none",
              glide,
              visible ? "opacity-100" : "opacity-0"
            )}
          >
            <div
              className={cn(
                "absolute inset-y-0 w-px bg-zinc-300 dark:bg-zinc-600",
                glide
              )}
              style={{ left: `${left}%` }}
            />
            <div
              className={cn(
                "absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm dark:border-zinc-900",
                glide
              )}
              style={{
                left: `${left}%`,
                top: `${(activeY / H) * 100}%`,
                backgroundColor: "var(--chart-1, #19ba62)",
              }}
            />
            <div
              className={cn(
                "absolute top-1 z-10 rounded-lg border border-black/[0.08] bg-zinc-950 px-2.5 py-1.5 text-[11px] whitespace-nowrap text-white tabular-nums shadow-md dark:border-white/[0.12] dark:bg-zinc-100 dark:text-zinc-950",
                glide
              )}
              style={{
                left: `${left}%`,
                transform: `translateX(-${left}%)`,
              }}
            >
              <p className="font-medium">{formatDayMonthUtc(point.date)}</p>
              <p className="opacity-80">
                {point.visitors.toLocaleString()} visitors ·{" "}
                {point.views.toLocaleString()} views
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (bare) {
    return body;
  }

  return (
    <article className="group relative flex flex-col justify-between rounded-[16px] border border-black/[0.06] bg-white/95 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-black/[0.11] hover:shadow-[0_10px_28px_-14px_rgba(0,0,0,0.1)] dark:border-white/[0.08] dark:bg-zinc-900/80 dark:hover:border-white/[0.14]">
      <FigmaFrame radiusLabel="R 16" showDimensions />
      {body}
    </article>
  );
}

export default InsightsBlock;
