"use client";

import { useEffect, useId, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { AutoFit } from "./mockup-kit";

/* -------------------------------------------------------------------------- */
/* Hairline Bar Chart 3D                                                       */
/* Bars are real cuboids projected to SVG (orthographic, painter-sorted), so   */
/* every edge stays a crisp 1px line. Series are told apart by surface         */
/* pattern instead of colour: plain, hatched, dotted.                          */
/* -------------------------------------------------------------------------- */

export interface Bar3DDatum {
  label: string;
  /** One value per series; the first series sits in the back row. */
  values: readonly number[];
}

export type Bar3DSurface = "plain" | "hatch" | "dots" | "solid";

export interface HairlineBarChart3DProps {
  data?: readonly Bar3DDatum[];
  /** Series names, one per row of bars. */
  series?: readonly string[];
  /** Surface per series; cycles when there are more series. */
  surfaces?: readonly Bar3DSurface[];
  width?: number;
  height?: number;
  /** Turn around the vertical axis, degrees. */
  yaw?: number;
  /** Look-down angle, degrees. */
  pitch?: number;
  /** Bar footprint as a fraction of its cell (0.2 – 1). */
  barSize?: number;
  /** Vertical scale of the tallest bar relative to the floor width. */
  depthScale?: number;
  maxValue?: number;
  /** Horizontal guides on the back walls. */
  ticks?: number;
  /** How the edges hidden behind a bar are drawn. */
  hiddenEdges?: "dashed" | "none";
  showWalls?: boolean;
  showValues?: boolean;
  /** Grow bars in on mount (skipped under reduced motion). */
  animate?: boolean;
  /** Drag to orbit the chart. */
  draggable?: boolean;
  /** Outline the tallest bar. */
  highlightMax?: boolean;
  formatValue?: (n: number) => string;
  className?: string;
}

const D2R = Math.PI / 180;
const EASE = (t: number) => 1 - Math.pow(1 - t, 3);

export const BAR3D_SAMPLE: Bar3DDatum[] = [
  { label: "Jan", values: [42, 28, 18] },
  { label: "Feb", values: [58, 34, 22] },
  { label: "Mar", values: [51, 46, 25] },
  { label: "Apr", values: [76, 52, 31] },
  { label: "May", values: [64, 61, 38] },
  { label: "Jun", values: [88, 70, 44] },
];

type Pt = [number, number];

interface Face {
  pts: Pt[];
  kind: "top" | "side";
}

export function HairlineBarChart3D({
  data = BAR3D_SAMPLE,
  series = ["Web", "API", "Edge"],
  surfaces = ["plain", "hatch", "dots"],
  width = 440,
  height = 300,
  yaw = -32,
  pitch = 26,
  barSize = 0.58,
  depthScale = 0.55,
  maxValue,
  ticks = 4,
  hiddenEdges = "dashed",
  showWalls = true,
  showValues = false,
  animate = true,
  draggable = true,
  highlightMax = true,
  formatValue = (n) => String(Math.round(n)),
  className = "",
}: HairlineBarChart3DProps) {
  const uid = `hb${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [view, setView] = useState({ yaw, pitch });
  const [hover, setHover] = useState<number | null>(null);
  const [grow, setGrow] = useState(animate ? 0 : 1);
  const drag = useRef<{ x: number; y: number } | null>(null);

  // Follow yaw / pitch props (drag orbits from there).
  const [propView, setPropView] = useState({ yaw, pitch });
  if (propView.yaw !== yaw || propView.pitch !== pitch) {
    setPropView({ yaw, pitch });
    setView({ yaw, pitch });
  }

  // Grow in. A few dozen renders of a few hundred paths, then idle.
  useEffect(() => {
    let raf = 0;
    if (!animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      raf = requestAnimationFrame(() => setGrow(1));
      return () => cancelAnimationFrame(raf);
    }
    const t0 = performance.now();
    const dur = 1100;
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      setGrow(t);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animate, data]);

  const cols = data.length;
  const rows = Math.max(1, ...data.map((d) => d.values.length));
  const max = maxValue ?? Math.max(1, ...data.flatMap((d) => d.values));
  const H = Math.max(cols, rows) * depthScale; // world height of the max bar
  const bs = Math.max(0.2, Math.min(1, barSize));

  const geo = useMemo(() => {
    const cy = Math.cos(view.yaw * D2R);
    const sy = Math.sin(view.yaw * D2R);
    const cp = Math.cos(view.pitch * D2R);
    const sp = Math.sin(view.pitch * D2R);
    // world: x along categories, z along series (front row z = 0), y up
    const ox = cols / 2;
    const oz = rows / 2;
    const proj = (x: number, y: number, z: number): [number, number, number] => {
      const X = (x - ox) * cy + (z - oz) * sy;
      const Z = -(x - ox) * sy + (z - oz) * cy;
      return [X, -y * cp + Z * sp, Z * cp + y * sp];
    };
    // facing tests for axis normals
    const facing = (nx: number, ny: number, nz: number) => {
      const Z = -nx * sy + nz * cy;
      return Z * cp + ny * sp > 1e-6;
    };

    // fit using full-height bounds so the frame doesn't move while bars grow
    const corners: [number, number, number][] = [];
    for (const x of [0, cols]) for (const z of [0, rows]) for (const y of [0, H]) corners.push(proj(x, y, z));
    const minX = Math.min(...corners.map((c) => c[0]));
    const maxX = Math.max(...corners.map((c) => c[0]));
    const minY = Math.min(...corners.map((c) => c[1]));
    const maxY = Math.max(...corners.map((c) => c[1]));
    const pad = { l: 34, r: 20, t: 26, b: 30 };
    const k = Math.min((width - pad.l - pad.r) / (maxX - minX), (height - pad.t - pad.b) / (maxY - minY));
    const offX = pad.l + ((width - pad.l - pad.r) - (maxX - minX) * k) / 2 - minX * k;
    const offY = pad.t + ((height - pad.t - pad.b) - (maxY - minY) * k) / 2 - minY * k;
    const S = (x: number, y: number, z: number): Pt => {
      const p = proj(x, y, z);
      return [Math.round((offX + p[0] * k) * 10) / 10, Math.round((offY + p[1] * k) * 10) / 10];
    };
    const depth = (x: number, y: number, z: number) => proj(x, y, z)[2];

    // back walls sit on the sides facing away from the viewer
    const wallZ = facing(0, 0, 1) ? 0 : rows; // if +z faces viewer, back wall is at z=0
    const wallX = facing(1, 0, 0) ? 0 : cols;
    const frontZ = rows - wallZ;
    const frontX = cols - wallX;

    return { S, depth, facing, wallZ, wallX, frontZ, frontX };
  }, [view, cols, rows, H, width, height]);

  const { S, depth, facing, wallZ, wallX, frontZ } = geo;

  // bars
  let maxIdx = -1;
  let maxVal = -Infinity;
  const bars = [] as { i: number; c: number; r: number; v: number; h: number; d: number }[];
  data.forEach((d, c) =>
    d.values.forEach((v, r) => {
      const idx = c * rows + r;
      if (v > maxVal) {
        maxVal = v;
        maxIdx = idx;
      }
      const stagger = Math.min(1, Math.max(0, grow * 1.6 - (c / cols) * 0.45 - (r / rows) * 0.15));
      const h = (Math.max(0, v) / max) * H * EASE(stagger);
      bars.push({ i: idx, c, r, v, h, d: depth(c + 0.5, h / 2, r + 0.5) });
    })
  );
  bars.sort((a, b) => a.d - b.d);

  const normals: { n: [number, number, number]; kind: Face["kind"]; quad: (x0: number, x1: number, z0: number, z1: number, h: number) => [number, number, number][] }[] = [
    { n: [0, 1, 0], kind: "top", quad: (x0, x1, z0, z1, h) => [[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]] },
    { n: [0, 0, 1], kind: "side", quad: (x0, x1, _z0, z1, h) => [[x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1]] },
    { n: [0, 0, -1], kind: "side", quad: (x0, x1, z0, _z1, h) => [[x0, 0, z0], [x1, 0, z0], [x1, h, z0], [x0, h, z0]] },
    { n: [1, 0, 0], kind: "side", quad: (_x0, x1, z0, z1, h) => [[x1, 0, z0], [x1, 0, z1], [x1, h, z1], [x1, h, z0]] },
    { n: [-1, 0, 0], kind: "side", quad: (x0, _x1, z0, z1, h) => [[x0, 0, z0], [x0, 0, z1], [x0, h, z1], [x0, h, z0]] },
  ];

  const path = (pts: Pt[]) => `M${pts.map((p) => `${p[0]},${p[1]}`).join("L")}Z`;
  const line = (a: Pt, b: Pt) => `M${a[0]},${a[1]}L${b[0]},${b[1]}`;

  const fmtTick = (i: number) => formatValue((max / ticks) * i);
  const hovered = hover != null ? bars.find((b) => b.i === hover) : undefined;

  const onDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!draggable) return;
    drag.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const g = drag.current;
    if (!g) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    g.x = e.clientX;
    g.y = e.clientY;
    setView((v) => ({
      yaw: Math.max(-85, Math.min(85, v.yaw - dx * 0.4)),
      pitch: Math.max(4, Math.min(70, v.pitch + dy * 0.3)),
    }));
  };
  const onUp = () => {
    drag.current = null;
  };

  const pid = (s: string) => `${uid}-${s}`;
  const surfaceFill = (s: Bar3DSurface, top: boolean) => {
    if (s === "solid") return top ? "var(--hb-ink-2)" : "var(--hb-ink)";
    if (s === "hatch") return `url(#${pid("hatch")})`;
    if (s === "dots") return `url(#${pid("dots")})`;
    return top ? "var(--hb-top)" : "var(--hb-bg)";
  };

  return (
    <div
      className={`relative select-none rounded-[14px] border border-zinc-900/10 bg-[var(--hb-bg)] text-zinc-900 [--hb-bg:#ffffff] [--hb-top:#f4f4f5] [--hb-ink:#18181b] [--hb-ink-2:#3f3f46] [--hb-line:rgba(24,24,27,0.85)] [--hb-faint:rgba(24,24,27,0.16)] [--hb-ghost:rgba(24,24,27,0.07)] dark:border-white/10 dark:text-zinc-100 dark:[--hb-bg:#0c0c0e] dark:[--hb-top:#18181b] dark:[--hb-ink:#f4f4f5] dark:[--hb-ink-2:#d4d4d8] dark:[--hb-line:rgba(244,244,245,0.85)] dark:[--hb-faint:rgba(244,244,245,0.18)] dark:[--hb-ghost:rgba(244,244,245,0.07)] ${className}`}
      style={{ width }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className={`block ${draggable ? "cursor-grab touch-none active:cursor-grabbing" : ""}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label={`3D bar chart: ${data.map((d) => `${d.label} ${d.values.map(formatValue).join("/")}`).join(", ")}`}
      >
        <defs>
          <pattern id={pid("hatch")} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="4" height="4" fill="var(--hb-bg)" />
            <line x1="0" y1="0" x2="0" y2="4" stroke="var(--hb-line)" strokeWidth="0.75" opacity="0.55" />
          </pattern>
          <pattern id={pid("dots")} width="3.5" height="3.5" patternUnits="userSpaceOnUse">
            <rect width="3.5" height="3.5" fill="var(--hb-bg)" />
            <rect x="1.25" y="1.25" width="1" height="1" fill="var(--hb-line)" opacity="0.6" />
          </pattern>
        </defs>

        {/* floor grid */}
        <g stroke="var(--hb-faint)" strokeWidth="1" fill="none" shapeRendering="geometricPrecision">
          {Array.from({ length: cols + 1 }, (_, c) => (
            <path key={`fx${c}`} d={line(S(c, 0, 0), S(c, 0, rows))} />
          ))}
          {Array.from({ length: rows + 1 }, (_, r) => (
            <path key={`fz${r}`} d={line(S(0, 0, r), S(cols, 0, r))} />
          ))}
        </g>

        {/* back walls with value guides */}
        {showWalls && (
          <g fill="none" strokeWidth="1">
            <path d={path([S(0, 0, wallZ), S(cols, 0, wallZ), S(cols, H, wallZ), S(0, H, wallZ)])} fill="var(--hb-ghost)" stroke="var(--hb-faint)" />
            <path d={path([S(wallX, 0, 0), S(wallX, 0, rows), S(wallX, H, rows), S(wallX, H, 0)])} fill="var(--hb-ghost)" stroke="var(--hb-faint)" />
            {Array.from({ length: ticks + 1 }, (_, i) => {
              const y = (H / ticks) * i;
              const a = S(wallX, y, frontZ);
              const b = S(wallX, y, wallZ);
              const c = S(cols - wallX, y, wallZ);
              return (
                <g key={`t${i}`}>
                  <path d={`M${a[0]},${a[1]}L${b[0]},${b[1]}L${c[0]},${c[1]}`} stroke="var(--hb-faint)" strokeDasharray={i === 0 ? undefined : "2 3"} />
                  <text x={a[0] + (a[0] < width / 2 ? -6 : 6)} y={a[1] + 3} textAnchor={a[0] < width / 2 ? "end" : "start"} className="fill-zinc-500 font-mono text-[9px] dark:fill-zinc-400">
                    {fmtTick(i)}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* hover guides: down to the floor and across to both walls */}
        {hovered && (
          <g stroke="var(--hb-line)" strokeWidth="1" strokeDasharray="2 2" fill="none" opacity="0.7">
            <path d={line(S(hovered.c + 0.5, hovered.h, hovered.r + 0.5), S(hovered.c + 0.5, hovered.h, wallZ))} />
            <path d={line(S(hovered.c + 0.5, hovered.h, wallZ), S(wallX, hovered.h, wallZ))} />
          </g>
        )}

        {/* bars, far to near */}
        <g strokeLinejoin="round" shapeRendering="geometricPrecision">
          {bars.map((b) => {
            const pad = (1 - bs) / 2;
            const x0 = b.c + pad;
            const x1 = b.c + 1 - pad;
            const z0 = b.r + pad;
            const z1 = b.r + 1 - pad;
            const h = Math.max(b.h, 0.001);
            const surf = surfaces[b.r % surfaces.length] ?? "plain";
            const dim = hover != null && hover !== b.i;
            const isMax = highlightMax && b.i === maxIdx;
            const faces = normals.filter((f) => facing(...f.n));
            const back = normals.filter((f) => !facing(...f.n) && f.kind === "side");
            // hidden edges: the vertical edge where two back faces meet + the bottom ring behind
            const hiddenPts: [number, number, number][] = [];
            const bx = facing(1, 0, 0) ? x0 : x1;
            const bz = facing(0, 0, 1) ? z0 : z1;
            hiddenPts.push([bx, 0, bz], [bx, h, bz]);
            return (
              <g
                key={b.i}
                onPointerEnter={() => setHover(b.i)}
                style={{ opacity: dim ? 0.35 : 1, transition: "opacity 160ms" }}
              >
                {faces.map((f, fi) => (
                  <path
                    key={fi}
                    d={path(f.quad(x0, x1, z0, z1, h).map(([x, y, z]) => S(x, y, z)))}
                    fill={surfaceFill(surf, f.kind === "top")}
                    stroke={surf === "solid" ? "var(--hb-bg)" : "var(--hb-line)"}
                    strokeWidth={isMax || hover === b.i ? 1.5 : 1}
                  />
                ))}
                {hiddenEdges === "dashed" && back.length > 0 && b.h > 0.05 && (
                  <g stroke={surf === "solid" ? "var(--hb-bg)" : "var(--hb-line)"} strokeDasharray="2 2.5" fill="none" opacity="0.35">
                    <path d={line(S(...hiddenPts[0]), S(...hiddenPts[1]))} />
                    <path d={line(S(bx, 0, bz), S(bx === x0 ? x1 : x0, 0, bz))} />
                    <path d={line(S(bx, 0, bz), S(bx, 0, bz === z0 ? z1 : z0))} />
                  </g>
                )}
                {(showValues || hover === b.i || (isMax && hover == null)) && grow >= 1 && (
                  <ValueTag at={S(b.c + 0.5, b.h, b.r + 0.5)} text={formatValue(b.v)} strong={hover === b.i} />
                )}
              </g>
            );
          })}
        </g>

        {/* category labels along the front edge */}
        <g className="fill-zinc-500 font-mono text-[9.5px] dark:fill-zinc-400">
          {data.map((d, c) => {
            const p = S(c + 0.5, 0, frontZ + (frontZ === 0 ? -0.35 : 0.35));
            return (
              <text key={d.label} x={p[0]} y={p[1] + 10} textAnchor="middle">
                {d.label}
              </text>
            );
          })}
        </g>
      </svg>

      {series.length > 1 && (
        <div className="flex flex-wrap items-center gap-3 border-t border-zinc-900/10 px-3 py-2 dark:border-white/10">
          {series.slice(0, rows).map((s, i) => (
            <span key={s} className="flex items-center gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
              <svg width="12" height="12" aria-hidden="true">
                <rect x="0.5" y="0.5" width="11" height="11" rx="1.5" fill={surfaceFill(surfaces[i % surfaces.length] ?? "plain", true)} stroke="var(--hb-line)" />
              </svg>
              {s}
            </span>
          ))}
          {hovered && (
            <span className="ml-auto font-mono text-[11px] tabular-nums text-zinc-900 dark:text-zinc-100">
              {data[hovered.c].label} · {series[hovered.r] ?? `#${hovered.r + 1}`} · {formatValue(hovered.v)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function ValueTag({ at, text, strong }: { at: Pt; text: string; strong?: boolean }) {
  const w = text.length * 6 + 10;
  const y = at[1] - 18;
  return (
    <g pointerEvents="none">
      <path d={`M${at[0]},${at[1] - 2}L${at[0]},${y + 7}`} stroke="var(--hb-line)" strokeWidth="1" />
      <rect x={at[0] - w / 2} y={y - 7} width={w} height={14} rx={7} fill={strong ? "var(--hb-ink)" : "var(--hb-bg)"} stroke="var(--hb-line)" strokeWidth="1" />
      <text x={at[0]} y={y + 3} textAnchor="middle" className="font-mono text-[9px]" fill={strong ? "var(--hb-bg)" : "var(--hb-ink)"}>
        {text}
      </text>
    </g>
  );
}


/* -------------------------------------------------------------------------- */
/* Demo with a controls panel                                                  */
/* -------------------------------------------------------------------------- */

type Preset = "grouped" | "single" | "solid";
const PRESET_TABS: readonly { id: Preset; label: string }[] = [
  { id: "grouped", label: "3 series" },
  { id: "single", label: "1 series" },
  { id: "solid", label: "Solid" },
];

function Row({ label, value, min, max, step = 1, set, fmt }: { label: string; value: number; min: number; max: number; step?: number; set: (n: number) => void; fmt?: (n: number) => string }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="relative flex h-7 cursor-ew-resize items-center justify-between overflow-hidden rounded-[6px] border border-zinc-900/10 px-2 text-[11px] text-zinc-600 dark:border-white/10 dark:text-zinc-400">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 border-r border-zinc-900/30 bg-zinc-900/[0.04] dark:border-white/30 dark:bg-white/[0.05]" style={{ width: `${pct}%` }} />
      <span className="relative">{label}</span>
      <span className="relative font-mono tabular-nums text-zinc-800 dark:text-zinc-200">{fmt ? fmt(value) : value}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="absolute inset-0 cursor-ew-resize opacity-0" aria-label={label} />
    </label>
  );
}

function Flag({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => set(!on)}
      aria-pressed={on}
      className="flex h-7 items-center justify-between gap-2 rounded-[6px] border border-zinc-900/10 px-2 text-[11px] text-zinc-600 transition-colors hover:border-zinc-900/25 dark:border-white/10 dark:text-zinc-400 dark:hover:border-white/25"
    >
      <span>{label}</span>
      <span className={`relative h-3 w-5 rounded-full border transition-colors ${on ? "border-zinc-900 bg-zinc-900 dark:border-zinc-100 dark:bg-zinc-100" : "border-zinc-900/30 dark:border-white/30"}`}>
        <span className={`absolute top-1/2 size-2 -translate-y-1/2 rounded-full transition-[left] duration-200 ${on ? "left-[9px] bg-white dark:bg-zinc-900" : "left-[1px] bg-zinc-900/40 dark:bg-white/40"}`} />
      </span>
    </button>
  );
}

export function HairlineBarChart3DDemo({ compact = false }: { compact?: boolean }) {
  const [preset, setPreset] = useState<Preset>("grouped");
  const [yaw, setYaw] = useState(-32);
  const [pitch, setPitch] = useState(26);
  const [bar, setBar] = useState(0.58);
  const [scale, setScale] = useState(0.55);
  const [walls, setWalls] = useState(true);
  const [values, setValues] = useState(false);
  const [dashed, setDashed] = useState(true);
  const [seed, setSeed] = useState(0);

  const data = useMemo(() => {
    if (seed === 0) return preset === "single" ? BAR3D_SAMPLE.map((d) => ({ ...d, values: [d.values[0]] })) : BAR3D_SAMPLE;
    let s = seed * 9301;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    return BAR3D_SAMPLE.map((d) => ({ label: d.label, values: (preset === "single" ? [0] : [0, 1, 2]).map(() => Math.round(15 + rnd() * 80)) }));
  }, [preset, seed]);

  if (compact) {
    return <HairlineBarChart3D width={360} height={240} animate={false} />;
  }

  return (
    <div className="@container w-full">
    <div className="flex w-full flex-col items-center gap-3 @[540px]:flex-row @[540px]:items-start @[540px]:justify-center">
      <div className="flex w-full min-w-0 flex-1 flex-col items-center gap-2">
        <SegmentedTabs options={PRESET_TABS} value={preset} onChange={setPreset} ariaLabel="Chart preset" />
        <AutoFit>
        <HairlineBarChart3D
          key={`${preset}-${seed}`}
          data={data}
          surfaces={preset === "solid" ? ["solid", "plain", "hatch"] : ["plain", "hatch", "dots"]}
          series={preset === "single" ? ["Requests"] : ["Web", "API", "Edge"]}
          width={420}
          height={290}
          yaw={yaw}
          pitch={pitch}
          barSize={bar}
          depthScale={scale}
          showWalls={walls}
          showValues={values}
          hiddenEdges={dashed ? "dashed" : "none"}
        />
        </AutoFit>
        <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Drag to orbit · hover a bar for guides</span>
      </div>
      <div className="bevel-frame-outer w-full max-w-[230px] shrink-0 rounded-[12px] p-1 @[540px]:w-[200px]">
        <div className="bevel-frame-inner flex flex-col gap-1.5 rounded-[8px] p-2.5">
          <span className="px-0.5 pb-0.5 text-[11px] font-medium text-zinc-800 dark:text-zinc-200">Controls</span>
          <Row label="Yaw" value={yaw} min={-85} max={85} set={setYaw} fmt={(n) => `${n}°`} />
          <Row label="Pitch" value={pitch} min={4} max={70} set={setPitch} fmt={(n) => `${n}°`} />
          <Row label="Bar size" value={bar} min={0.25} max={1} step={0.01} set={setBar} fmt={(n) => n.toFixed(2)} />
          <Row label="Height" value={scale} min={0.25} max={1} step={0.01} set={setScale} fmt={(n) => n.toFixed(2)} />
          <Flag label="Back walls" on={walls} set={setWalls} />
          <Flag label="Value tags" on={values} set={setValues} />
          <Flag label="Hidden edges" on={dashed} set={setDashed} />
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="mt-0.5 h-7 rounded-[6px] border border-zinc-900/20 text-[11px] font-medium text-zinc-800 transition-colors hover:bg-zinc-900/[0.04] dark:border-white/20 dark:text-zinc-200 dark:hover:bg-white/[0.05]"
          >
            Shuffle data
          </button>
        </div>
      </div>
    </div>
    </div>
  );
}
