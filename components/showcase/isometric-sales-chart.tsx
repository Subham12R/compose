"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "@/lib/use-in-view";

/* -------------------------------------------------------------------------- */
/*  Isometric sales chart: dashed 3D wireframe prisms mark each period's      */
/*  target; hovering or focusing a column springs a royal-blue 3D bar up      */
/*  from the base inside its wireframe, while the hero total blur-rolls to    */
/*  that period's figure and the footer updates Target, Sales and % hit.      */
/* -------------------------------------------------------------------------- */

const CSS = `
@keyframes isc-digit {
  0% { opacity: 0; transform: translateY(-38%) scale(0.92); filter: blur(4px); }
  100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
}
@media (prefers-reduced-motion: reduce) {
  .isc-root, .isc-root * { animation: none !important; transition-duration: 1ms !important; }
}
`;

export interface SalesBarDatum {
  label: string;
  target: number;
  sales: number;
}

export interface SalesRangeSeries {
  id: string;
  label: string;
  data: readonly SalesBarDatum[];
}

export interface IsometricSalesChartProps {
  title?: string;
  series?: readonly SalesRangeSeries[];
  defaultRange?: string;
  currency?: string;
  accent?: string;
  className?: string;
}

export const DEFAULT_SALES_SERIES: readonly SalesRangeSeries[] = [
  {
    id: "day",
    label: "Day",
    data: [
      { label: "Fri", target: 190, sales: 136 },
      { label: "Sat", target: 210, sales: 174 },
      { label: "Sun", target: 175, sales: 118 },
      { label: "Mon", target: 180, sales: 142 },
      { label: "Tue", target: 190, sales: 158 },
      { label: "Wed", target: 200, sales: 181 },
      { label: "Today", target: 190, sales: 64.2 },
    ],
  },
  {
    id: "month",
    label: "Month",
    data: [
      { label: "Jan", target: 2600, sales: 1480 },
      { label: "Feb", target: 4300, sales: 2910 },
      { label: "Mar", target: 3400, sales: 2140 },
      { label: "Apr", target: 3700, sales: 2520 },
      { label: "May", target: 3300, sales: 2460 },
      { label: "Jun", target: 3300, sales: 2536.99 },
    ],
  },
  {
    id: "year",
    label: "Year",
    data: [
      { label: "Dec", target: 3100, sales: 2240 },
      { label: "Jan", target: 2900, sales: 1980 },
      { label: "Feb", target: 3800, sales: 2890 },
      { label: "Mar", target: 3500, sales: 2410 },
      { label: "Apr", target: 3600, sales: 2740 },
      { label: "May", target: 3900, sales: 3120 },
      { label: "Jun", target: 3400, sales: 2580 },
      { label: "Jul", target: 3700, sales: 1426.5 },
    ],
  },
];

function formatMoney(value: number, currency: string, decimals = 2) {
  return (
    currency +
    value.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );
}

/** Per-character blur-roll counter: only digits that actually changed animate. */
function BlurRollAmount({ value, className = "" }: { value: string; className?: string }) {
  const [roll, setRoll] = useState<{ prev: string; gens: number[] }>(() => ({
    prev: value,
    gens: value.split("").map(() => 0),
  }));

  if (roll.prev !== value) {
    const chars = value.split("");
    const prevChars = roll.prev.split("");
    const nextGens = chars.map((ch, i) => {
      const prevIdx = prevChars.length - (chars.length - i);
      const prevChar = prevChars[prevIdx];
      const prevGen = roll.gens[prevIdx] ?? 0;
      return ch !== prevChar ? prevGen + 1 : prevGen;
    });
    setRoll({ prev: value, gens: nextGens });
  }

  const chars = value.split("");
  return (
    <span className={`inline-flex items-baseline tabular-nums tracking-[-0.03em] ${className}`}>
      {chars.map((ch, i) => {
        const gen = roll.gens[i] ?? 0;
        const key = `${chars.length - i}-${gen}`;
        return (
          <span
            key={key}
            className="inline-block will-change-transform"
            style={
              gen > 0
                ? { animation: `isc-digit 340ms cubic-bezier(0.22, 1, 0.36, 1) both` }
                : undefined
            }
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
}

/** Isometric 3D prism geometry helpers. */
const DX = 10; // depth x offset for side/top face
const DY = 7; // depth y lift for side/top face

function PrismWireframe({ x, bottomY, w, h }: { x: number; bottomY: number; w: number; h: number }) {
  const y = bottomY - h;
  return (
    <g
      fill="none"
      className="stroke-zinc-300 dark:stroke-zinc-700"
      strokeWidth={1.15}
      strokeDasharray="2.5 2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {/* Front rectangle */}
      <rect x={x} y={y} width={w} height={h} />
      {/* Top parallelogram */}
      <path d={`M${x} ${y} L${x + DX} ${y - DY} L${x + w + DX} ${y - DY} L${x + w} ${y}`} />
      {/* Right side face */}
      <path d={`M${x + w + DX} ${y - DY} L${x + w + DX} ${bottomY - DY} L${x + w} ${bottomY}`} />
    </g>
  );
}

function PrismSolid({
  x,
  bottomY,
  w,
  h,
  active,
}: {
  x: number;
  bottomY: number;
  w: number;
  h: number;
  active: boolean;
}) {
  const safeH = Math.max(0, h);
  const y = bottomY - safeH;
  if (!active && safeH < 0.5) return null;

  return (
    <g style={{ opacity: safeH < 1 ? safeH : 1 }}>
      {/* Front face */}
      <rect x={x} y={y} width={w} height={safeH} fill="#3574f6" />
      {/* Top face (lighter specular highlight) */}
      <polygon
        points={`${x},${y} ${x + DX},${y - DY} ${x + w + DX},${y - DY} ${x + w},${y}`}
        fill="#6aa0ff"
      />
      {/* Right face (deeper shadow tone) */}
      <polygon
        points={`${x + w},${y} ${x + w + DX},${y - DY} ${x + w + DX},${bottomY - DY} ${x + w},${bottomY}`}
        fill="#1e55d4"
      />
    </g>
  );
}

export function IsometricSalesChart({
  title = "Average sales",
  series = DEFAULT_SALES_SERIES,
  defaultRange = "month",
  currency = "$",
  className = "",
}: IsometricSalesChartProps) {
  const [rangeId, setRangeId] = useState(
    series.some((s) => s.id === defaultRange) ? defaultRange : series[0]?.id ?? "month",
  );
  const currentSeries = series.find((s) => s.id === rangeId) ?? series[0];
  const data = currentSeries?.data ?? [];

  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, data.length - 1));
  const safeIndex = Math.min(activeIndex, Math.max(0, data.length - 1));
  const activeDatum = data[safeIndex] ?? { label: "", target: 1, sales: 0 };

  // Spring-animated bar heights (one per column, plus wireframe targets on range switch).
  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.target, d.sales)));
  const CHART_TOP = 16;
  const CHART_BOTTOM = 166;
  const PLOT_H = CHART_BOTTOM - CHART_TOP;

  const targetHeights = data.map((d) => (d.target / maxVal) * PLOT_H);
  const activeBarHeight = (activeDatum.sales / maxVal) * PLOT_H;

  // Driven by rAF spring so each bar springs up from 0 with a crisp overshoot when selected.
  const [animHeights, setAnimHeights] = useState<number[]>(() =>
    data.map((d, i) => (i === safeIndex ? (d.sales / maxVal) * PLOT_H : 0)),
  );
  const [animWire, setAnimWire] = useState<number[]>(() => targetHeights);

  const springRef = useRef<{
    bars: { y: number; v: number }[];
    wires: { y: number; v: number }[];
    last: number;
    raf: number;
  }>({
    bars: data.map((d, i) => ({ y: i === safeIndex ? (d.sales / maxVal) * PLOT_H : 0, v: 0 })),
    wires: targetHeights.map((h) => ({ y: h, v: 0 })),
    last: 0,
    raf: 0,
  });

  const goalsRef = useRef({
    bars: data.map((_, i) => (i === safeIndex ? activeBarHeight : 0)),
    wires: targetHeights,
  });

  useEffect(() => {
    goalsRef.current = {
      bars: data.map((_, i) => (i === safeIndex ? activeBarHeight : 0)),
      wires: targetHeights,
    };
    const s = springRef.current;
    // Resize spring arrays when switching range (e.g. 6 cols -> 7 cols).
    if (s.bars.length !== data.length) {
      s.bars = data.map(() => ({ y: 0, v: 0 }));
      s.wires = targetHeights.map(() => ({ y: 12, v: 0 }));
    }

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      setAnimHeights(goalsRef.current.bars);
      setAnimWire(goalsRef.current.wires);
      return;
    }

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - (s.last || now)) / 1000) || 1 / 60;
      s.last = now;

      let moving = false;
      const nextBars: number[] = [];
      const nextWires: number[] = [];

      for (let i = 0; i < goalsRef.current.bars.length; i++) {
        const b = s.bars[i] ?? (s.bars[i] = { y: 0, v: 0 });
        const gb = goalsRef.current.bars[i];
        // Active bar springs up with slight overshoot (damping ~0.68); inactive drops briskly.
        const k = gb > 0 ? 290 : 380;
        const c = gb > 0 ? 22 : 34;
        b.v += (k * (gb - b.y) - c * b.v) * dt;
        b.y = Math.max(0, b.y + b.v * dt);
        if (Math.abs(gb - b.y) > 0.15 || Math.abs(b.v) > 0.4) moving = true;
        else {
          b.y = gb;
          b.v = 0;
        }
        nextBars.push(b.y);

        const w = s.wires[i] ?? (s.wires[i] = { y: 12, v: 0 });
        const gw = goalsRef.current.wires[i];
        w.v += (240 * (gw - w.y) - 26 * w.v) * dt;
        w.y = Math.max(6, w.y + w.v * dt);
        if (Math.abs(gw - w.y) > 0.15 || Math.abs(w.v) > 0.4) moving = true;
        else {
          w.y = gw;
          w.v = 0;
        }
        nextWires.push(w.y);
      }

      setAnimHeights(nextBars);
      setAnimWire(nextWires);

      if (moving) {
        s.raf = requestAnimationFrame(step);
      } else {
        s.raf = 0;
        s.last = 0;
      }
    };

    cancelAnimationFrame(s.raf);
    s.last = 0;
    s.raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(s.raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangeId, safeIndex, data.length]);

  const handleRangeChange = (id: string) => {
    setRangeId(id);
    const next = series.find((s) => s.id === id);
    if (next) setActiveIndex(Math.max(0, next.data.length - 1));
  };

  // Layout geometry inside SVG viewBox
  const VIEW_W = 360;
  const VIEW_H = 196;
  const n = data.length;
  const colW = n <= 6 ? 34 : n === 7 ? 28 : 24;
  const totalSlotsW = VIEW_W - 24;
  const slotStep = totalSlotsW / Math.max(1, n);
  const pct = activeDatum.target > 0 ? Math.round((activeDatum.sales / activeDatum.target) * 100) : 0;

  return (
    <div
      className={`isc-root w-full max-w-[390px] rounded-[24px] bg-white p-6 shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_8px_30px_-12px_rgba(0,0,0,0.08)] dark:bg-zinc-900 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_12px_32px_-12px_rgba(0,0,0,0.65)] ${className}`}
    >
      <style href="compose-isometric-sales-chart" precedence="default">
        {CSS}
      </style>

      {/* Header row: title + Day/Month/Year pill */}
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[15.5px] font-medium tracking-[-0.015em] text-zinc-900 dark:text-zinc-100">
          {title}
        </h3>
        <div
          role="tablist"
          aria-label="Timeframe"
          className="inline-flex items-center rounded-full bg-zinc-100 p-0.5 dark:bg-zinc-800"
        >
          {series.map((s) => {
            const selected = s.id === rangeId;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleRangeChange(s.id)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
                  selected
                    ? "bg-white text-zinc-900 shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:bg-zinc-700 dark:text-zinc-50"
                    : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hero rolling currency figure */}
      <div className="mt-2 text-[32px] font-medium leading-none text-zinc-950 dark:text-zinc-50">
        <BlurRollAmount value={formatMoney(activeDatum.sales, currency, 2)} />
      </div>

      {/* Isometric 3D bar stage */}
      <div className="mt-5">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="h-auto w-full select-none overflow-visible"
          role="group"
          aria-label={`${title} by ${currentSeries?.label ?? "period"}`}
        >
          {data.map((d, i) => {
            const slotLeft = 10 + i * slotStep;
            const barX = slotLeft + (slotStep - colW - DX) / 2;
            const wireH = animWire[i] ?? targetHeights[i] ?? 12;
            const solidH = animHeights[i] ?? 0;
            const isActive = i === safeIndex;

            return (
              <g
                key={`${rangeId}-${d.label}`}
                tabIndex={0}
                role="button"
                aria-label={`${d.label}: ${formatMoney(d.sales, currency, 0)} of ${formatMoney(d.target, currency, 0)} target`}
                aria-pressed={isActive}
                className="cursor-pointer outline-none focus-visible:opacity-90"
                onPointerEnter={() => setActiveIndex(i)}
                onFocus={() => setActiveIndex(i)}
                onClick={() => setActiveIndex(i)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") setActiveIndex((i + 1) % n);
                  if (e.key === "ArrowLeft") setActiveIndex((i - 1 + n) % n);
                }}
              >
                {/* Invisible generous hit column */}
                <rect x={slotLeft} y={0} width={slotStep} height={VIEW_H} fill="transparent" />

                {/* Dashed wireframe prism for target */}
                <PrismWireframe x={barX} bottomY={CHART_BOTTOM} w={colW} h={wireH} />

                {/* Solid royal-blue 3D prism rising from floor */}
                <PrismSolid x={barX} bottomY={CHART_BOTTOM} w={colW} h={solidH} active={isActive} />

                {/* X-axis label */}
                <text
                  x={barX + colW / 2 + 2}
                  y={CHART_BOTTOM + 22}
                  textAnchor="middle"
                  className={`text-[12px] transition-colors duration-200 ${
                    isActive
                      ? "fill-zinc-900 font-medium dark:fill-zinc-50"
                      : "fill-zinc-400 font-normal dark:fill-zinc-500"
                  }`}
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Footer legend: Target, Sales, and % badge */}
      <div className="mt-3 flex items-center justify-between gap-2 text-[12.5px]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block size-2.5 rounded-full border border-dashed border-zinc-400 dark:border-zinc-500"
            />
            <span className="text-zinc-500 dark:text-zinc-400">Target</span>
            <span className="font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
              {formatMoney(activeDatum.target, currency, 0)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block size-2.5 rounded-full border-[2.5px] border-[#3574f6] bg-white dark:bg-zinc-900"
            />
            <span className="text-zinc-500 dark:text-zinc-400">Sales</span>
            <span className="font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
              {formatMoney(Math.round(activeDatum.sales), currency, 0)}
            </span>
          </div>
        </div>
        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[12px] font-medium tabular-nums text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
          {pct}%
        </span>
      </div>
    </div>
  );
}

/* ---------------------------------- demo --------------------------------- */

export function IsometricSalesChartDemo({ compact = false }: { compact?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef);
  const [touched, setTouched] = useState(false);

  // Subtle mount wrapper; user interaction takes over immediately.
  return (
    <div
      ref={rootRef}
      data-in-view={inView ? "true" : "false"}
      data-touched={touched ? "true" : "false"}
      onPointerDown={() => setTouched(true)}
      className={`flex w-full justify-center ${compact ? "py-2" : "py-6"}`}
    >
      <IsometricSalesChart />
    </div>
  );
}
