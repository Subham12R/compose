"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import FigmaFrame from "./figma-frame";
import { ArrowUpRightIcon } from "./icons";

/* -------------------------------------------------------------------------- */
/* ContributionsSkyline                                                       */
/* A year of daily counts as a rotatable 3D city. Drawn on one <canvas> with  */
/* an orthographic camera: drag (or arrow keys) to orbit, release for a short */
/* glide. Frames are only drawn while something moves, so it idles at zero    */
/* cost; bars grow out of their floor tiles the first time it scrolls in.     */
/* -------------------------------------------------------------------------- */

export interface ContributionCount {
  /** ISO day, e.g. "2026-12-05". */
  date: string;
  count: number;
}

const DAY_MS = 86_400_000;
const ROWS = 7;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/* ------------------------------- Sample data ------------------------------ */

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const parseDay = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

/** Deterministic year of activity ending Sat Dec 5, 2026 (SSR-safe). */
function buildSampleYear(): ContributionCount[] {
  let seed = 20261205;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  const end = Date.UTC(2026, 11, 5);
  const start = end - (53 * 7 - 1) * DAY_MS; // Sun Nov 30, 2025
  const total = 53 * 7;
  const out: ContributionCount[] = [];
  for (let i = 0; i < total; i++) {
    const ms = start + i * DAY_MS;
    const dow = new Date(ms).getUTCDay();
    const t = i / total;
    // Busy winter, quiet spring, a June sprint, then a long autumn push.
    const season =
      0.55 * Math.exp(-((t - 0.04) ** 2) / 0.006) +
      0.15 +
      0.45 * Math.exp(-((t - 0.52) ** 2) / 0.002) +
      0.6 * Math.exp(-((t - 0.8) ** 2) / 0.02);
    const weekend = dow === 0 || dow === 6 ? 0.55 : 1;
    const p = Math.min(0.95, season * weekend);
    let count = rand() < p ? Math.max(1, Math.round(rand() ** 2.1 * 17 * (0.6 + season))) : 0;
    const fromEnd = total - 1 - i;
    if (fromEnd < 12) count = Math.max(count, 1 + Math.round(rand() * 4)); // live streak
    if (fromEnd === 12) count = 0;
    if (i >= 284 && i < 310) count = Math.max(count, 1 + Math.round(rand() * 6)); // autumn run
    if (i === 283 || i === 310) count = 0;
    out.push({ date: isoDay(ms), count });
  }
  return out;
}

const SAMPLE_YEAR = buildSampleYear();

/* --------------------------------- Stats ---------------------------------- */

function summarize(days: readonly ContributionCount[]) {
  let total = 0;
  let longest = 0;
  let run = 0;
  let busiest: ContributionCount | null = null;
  for (const day of days) {
    total += day.count;
    run = day.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
    if (!busiest || day.count > busiest.count) busiest = day;
  }
  // Current streak: today may still be empty, so start from yesterday then.
  let current = 0;
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--;
  for (; i >= 0 && days[i].count > 0; i--) current++;
  return { total, longest, current, busiest };
}

function levelOf(count: number, max: number) {
  if (count <= 0 || max <= 0) return 0;
  const q = count / max;
  return q <= 0.25 ? 1 : q <= 0.5 ? 2 : q <= 0.75 ? 3 : 4;
}

const shortDate = (iso: string) => {
  const d = new Date(parseDay(iso));
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
};

/* --------------------------------- Color ---------------------------------- */

type RGB = [number, number, number];

const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const css = (c: RGB, alpha = 1) =>
  alpha >= 1
    ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`
    : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha.toFixed(3)})`;

const BLACK: RGB = [0, 0, 0];
const WHITE: RGB = [255, 255, 255];

let colorCtx: CanvasRenderingContext2D | null = null;
/** Resolves any computed CSS color (rgb, oklch, color()...) to sRGB bytes. */
function toRGB(value: string, fallback: RGB): RGB {
  const m = value.match(/^rgba?\(([^)]+)\)/);
  if (m) {
    const [r, g, b] = m[1].split(/[\s,/]+/).map(Number);
    if ([r, g, b].every(Number.isFinite)) return [r, g, b];
  }
  colorCtx ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!colorCtx) return fallback;
  colorCtx.clearRect(0, 0, 1, 1);
  colorCtx.fillStyle = "#000";
  colorCtx.fillStyle = value;
  colorCtx.fillRect(0, 0, 1, 1);
  const [r, g, b] = colorCtx.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}

interface Palette {
  dark: boolean;
  base: RGB;
  empty: RGB;
  levels: RGB[];
  label: string;
  guide: string;
  ring: string;
  font: string;
}

/* -------------------------------- Geometry -------------------------------- */

const FOOT = 0.76; // footprint of a bar inside its cell
const INSET = (1 - FOOT) / 2;
const MAX_H = 3.7; // tallest bar, in cell units
const DEFAULT_YAW = 0.3;
const DEFAULT_PITCH = 0.58;
const PITCH_MIN = 0.16;
const PITCH_MAX = 1.3;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeOutBack = (t: number) => {
  const s = 1.35;
  const u = t - 1;
  return 1 + (s + 1) * u ** 3 + s * u ** 2;
};
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

interface Cell {
  date: string;
  count: number;
  level: number;
  w: number;
  d: number;
  height: number;
}

type Quad = [number, number, number, number, number, number, number, number];

interface HitFace {
  quad: Quad;
  cell: number;
}

function inQuad(q: Quad, x: number, y: number) {
  let inside = false;
  for (let i = 0, j = 3; i < 4; j = i++) {
    const xi = q[i * 2];
    const yi = q[i * 2 + 1];
    const xj = q[j * 2];
    const yj = q[j * 2 + 1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/* --------------------------------- Icons ---------------------------------- */

function FlameIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M8.6 1.2c.3 2.1-.9 3.3-2 4.4C5.5 6.7 4.5 7.8 4.5 9.6A3.5 3.5 0 0 0 8 13.1a3.5 3.5 0 0 0 3.5-3.5c0-1.1-.4-2-1-2.8-.1.9-.6 1.6-1.4 1.9.5-2.6-.2-5.5-.5-7.5Z" />
    </svg>
  );
}

function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M4.5 2h7v1.3h2V5a2.6 2.6 0 0 1-2.4 2.6A3.5 3.5 0 0 1 8.7 9.9V11h1.8v1.6H5.5V11h1.8V9.9a3.5 3.5 0 0 1-2.4-2.3A2.6 2.6 0 0 1 2.5 5V3.3h2V2Zm7 2.6v1.6a1.2 1.2 0 0 0 .7-1.1v-.5h-.7Zm-7 0h-.7v.5a1.2 1.2 0 0 0 .7 1.1V4.6ZM4.5 13.4h7V15h-7v-1.6Z" />
    </svg>
  );
}

function SparkIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M8 1.5c.4 3 1.9 4.6 5 5-3.1.4-4.6 2-5 5-.4-3-1.9-4.6-5-5 3.1-.4 4.6-2 5-5Z" />
    </svg>
  );
}

function OrbitIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" aria-hidden="true" className={className}>
      <ellipse cx="8" cy="8" rx="6.2" ry="2.6" />
      <path d="M12.6 4.6 14.2 5.4 13.6 7" />
      <path d="M8 3.2v9.6" opacity={0.45} />
    </svg>
  );
}

function StatPill({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100/90 py-1 pr-3 pl-1.5 text-[11px] text-zinc-600 dark:bg-zinc-800/70 dark:text-zinc-400">
      <span className="grid h-5 w-5 place-items-center rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-zinc-900">
        {icon}
      </span>
      <span>{label}</span>
      <span className="font-semibold text-zinc-950 tabular-nums dark:text-zinc-50">{value}</span>
    </span>
  );
}

/* ------------------------------- Component -------------------------------- */

const FLAT_CARD_CLASS =
  "group relative flex h-full flex-col justify-between rounded-[16px] border border-black/[0.06] bg-white/95 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-black/[0.11] hover:shadow-[0_10px_28px_-14px_rgba(0,0,0,0.1)] dark:border-white/[0.08] dark:bg-zinc-900/80 dark:hover:border-white/[0.14]";

// SSR / pre-hydration legend colors; the canvas resolves the same recipe in JS.
const LEGEND_FALLBACK = [
  "var(--cg-empty)",
  "color-mix(in srgb, var(--cg-accent) 30%, var(--cg-base))",
  "color-mix(in srgb, var(--cg-accent) 55%, var(--cg-base))",
  "color-mix(in srgb, var(--cg-accent) 80%, var(--cg-base))",
  "var(--cg-accent)",
];

const PROBE = {
  base: "text-[#ffffff] dark:text-[#18181b]",
  empty: "text-[#e9e9ec] dark:text-[#2a2a2f]",
  label: "text-[#a1a1aa] dark:text-[#71717a]",
  ring: "text-[#09090b] dark:text-[#ffffff]",
  mono: "text-[#3f3f46] dark:text-[#e4e4e7]",
} as const;

export interface ContributionsSkylineProps {
  /** Daily counts, oldest first. Defaults to a deterministic sample year. */
  data?: readonly ContributionCount[];
  title?: string;
  /** "accent" follows the --chart-1 token, "mono" renders in zinc. */
  tone?: "accent" | "mono";
  href?: string;
  bare?: boolean;
  className?: string;
}

export function ContributionsSkyline({
  data = SAMPLE_YEAR,
  title = "Contributions",
  tone = "accent",
  href,
  bare = false,
  className = "",
}: ContributionsSkylineProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const probeRef = useRef<HTMLSpanElement | null>(null);

  const [hovered, setHovered] = useState<number | null>(null);
  const [tip, setTip] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [moved, setMoved] = useState(false);
  const [legend, setLegend] = useState<string[] | null>(null);

  const model = useMemo(() => {
    const stats = summarize(data);
    const max = stats.busiest?.count ?? 0;
    const pad = data.length ? new Date(parseDay(data[0].date)).getUTCDay() : 0;
    const weeks = Math.max(1, Math.ceil((data.length + pad) / ROWS));
    const cells: Cell[] = data.map((day, i) => {
      const slot = i + pad;
      const level = levelOf(day.count, max);
      return {
        date: day.date,
        count: day.count,
        level,
        w: Math.floor(slot / ROWS),
        d: slot % ROWS,
        height: level ? 0.18 + Math.sqrt(day.count / max) * (MAX_H - 0.18) : 0,
      };
    });
    const months: { label: string; w: number }[] = [];
    cells.forEach((cell) => {
      const day = new Date(parseDay(cell.date));
      if (day.getUTCDate() !== 1 && cell !== cells[0]) return;
      const label = MONTHS[day.getUTCMonth()];
      const prev = months[months.length - 1];
      if (!prev || cell.w - prev.w >= 3) months.push({ label, w: cell.w });
      else if (prev.w === cells[0].w) months[months.length - 1] = { label, w: cell.w };
    });
    return { stats, weeks, cells, months };
  }, [data]);

  // Mutable render state lives in a ref so frames never re-render React.
  const sim = useRef({
    yaw: DEFAULT_YAW,
    pitch: DEFAULT_PITCH,
    velYaw: 0,
    tween: null as null | { from: [number, number]; to: [number, number]; start: number },
    growStart: null as number | null, // null = not revealed yet
    reduced: false,
    raf: 0,
    hovered: null as number | null,
    hits: [] as HitFace[],
    tops: new Map<number, Quad>(),
    palette: null as Palette | null,
    size: { w: 0, h: 0, dpr: 1 },
    drag: null as null | { x: number; y: number; t: number; id: number },
  });

  const modelRef = useRef(model);
  useEffect(() => {
    modelRef.current = model;
  }, [model]);

  /* ------------------------------ Palette -------------------------------- */
  const readPalette = useCallback(() => {
    const probe = probeRef.current;
    if (!probe) return;
    const read = (cls: string, style = "") => {
      probe.className = cls;
      probe.style.color = style;
      return getComputedStyle(probe).color;
    };
    const base = toRGB(read(PROBE.base), WHITE);
    const empty = toRGB(read(PROBE.empty), [233, 233, 236]);
    const accent =
      tone === "mono"
        ? toRGB(read(PROBE.mono), [63, 63, 70])
        : toRGB(read("", "var(--chart-1, #19ba62)"), [25, 186, 98]);
    const label = read(PROBE.label);
    const ring = read(PROBE.ring);
    probe.className = "hidden";
    probe.style.color = "";
    const dark = base[0] + base[1] + base[2] < 384;
    const levels: RGB[] = [
      empty,
      mix(base, accent, 0.3),
      mix(base, accent, 0.55),
      mix(base, accent, 0.8),
      dark ? mix(accent, WHITE, 0.08) : mix(accent, BLACK, 0.28),
    ];
    sim.current.palette = {
      dark,
      base,
      empty,
      levels,
      label,
      ring,
      guide: dark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.11)",
      font: getComputedStyle(probe).fontFamily || "ui-sans-serif, system-ui",
    };
    const legendNext = levels.map((c) => css(c));
    setLegend((prev) => (prev && prev.join() === legendNext.join() ? prev : legendNext));
  }, [tone]);

  /* ------------------------------- Drawing ------------------------------- */
  const draw = useCallback((now: number) => {
    const s = sim.current;
    const canvas = canvasRef.current;
    const pal = s.palette;
    if (!canvas || !pal) return false;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    const { w: cw, h: ch, dpr } = s.size;
    if (!cw || !ch) return false;
    const { cells, weeks, months } = modelRef.current;
    let animating = false;

    // Camera: orbit (yaw) around the vertical axis, then tilt (pitch).
    const ca = Math.cos(s.yaw);
    const sa = Math.sin(s.yaw);
    const sp = Math.sin(s.pitch);
    const cp = Math.cos(s.pitch);
    const hx = weeks / 2;
    const hz = ROWS / 2;
    const rx = (x: number, z: number) => (x - hx) * ca + (z - hz) * sa;
    const rz = (x: number, z: number) => -(x - hx) * sa + (z - hz) * ca;

    // Fit the whole scene (labels included) into the canvas for this angle.
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [x, z] of [
      [-1.8, -0.6],
      [weeks + 0.6, -0.6],
      [-1.8, ROWS + 1.6],
      [weeks + 0.6, ROWS + 1.6],
    ]) {
      const px = rx(x, z);
      const pz = rz(x, z);
      for (const y of [0, MAX_H]) {
        const py = pz * sp - y * cp;
        minX = Math.min(minX, px);
        maxX = Math.max(maxX, px);
        minY = Math.min(minY, py);
        maxY = Math.max(maxY, py);
      }
    }
    const pad = 10;
    const scale = Math.min((cw - pad * 2) / (maxX - minX), (ch - pad * 2) / (maxY - minY));
    const ox = cw / 2 - ((minX + maxX) / 2) * scale;
    const oy = ch / 2 - ((minY + maxY) / 2) * scale;
    const P = (x: number, y: number, z: number): [number, number] => [
      ox + rx(x, z) * scale,
      oy + (rz(x, z) * sp - y * cp) * scale,
    ];

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.lineJoin = "round";

    const hits: HitFace[] = [];
    const tops = new Map<number, Quad>();
    const quad = (a: [number, number], b: [number, number], c: [number, number], d: [number, number]): Quad => [
      a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1],
    ];
    const path = (q: Quad) => {
      ctx.beginPath();
      ctx.moveTo(q[0], q[1]);
      ctx.lineTo(q[2], q[3]);
      ctx.lineTo(q[4], q[5]);
      ctx.lineTo(q[6], q[7]);
      ctx.closePath();
    };

    // Growth timeline: floor tiles light up in a wave, then each bar extrudes
    // out of its tile with a soft overshoot.
    const grow = (cell: Cell) => {
      if (s.growStart === null) return { seed: 0, h: 0 };
      if (s.reduced) return { seed: 1, h: cell.height };
      const delay = cell.w * 16 + (ROWS - 1 - cell.d) * 26;
      const tSeed = clamp((now - s.growStart - delay) / 260, 0, 1);
      const tGrow = clamp((now - s.growStart - delay - 140) / 760, 0, 1);
      if (tGrow < 1) animating = true;
      return { seed: easeOutCubic(tSeed), h: cell.height * Math.max(0, easeOutBack(tGrow)) };
    };

    // Floor guides
    ctx.strokeStyle = pal.guide;
    ctx.lineWidth = 0.75;
    ctx.setLineDash([2, 3]);
    for (let d = 0; d <= ROWS; d++) {
      const a = P(0, 0, d);
      const b = P(weeks, 0, d);
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Axis labels on the floor plane
    ctx.fillStyle = pal.label;
    ctx.font = `10px ${pal.font}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    for (const m of months) {
      const [x, y] = P(m.w + 0.5, 0, ROWS + 1);
      ctx.fillText(m.label, x, y);
    }
    for (const d of [1, 3, 5]) {
      const [x, y] = P(-1.1, 0, d + 0.5);
      ctx.fillText(WEEKDAYS[d].slice(0, 3), x, y);
    }

    // Floor tiles (every day), then bars sorted far-to-near.
    const growth = cells.map(grow);
    const bars: number[] = [];
    cells.forEach((cell, i) => {
      const x0 = cell.w + INSET;
      const z0 = cell.d + INSET;
      const q = quad(P(x0, 0, z0), P(x0 + FOOT, 0, z0), P(x0 + FOOT, 0, z0 + FOOT), P(x0, 0, z0 + FOOT));
      const { seed, h } = growth[i];
      const color = cell.level ? mix(pal.empty, pal.levels[cell.level], seed) : pal.empty;
      path(q);
      ctx.fillStyle = css(color, cell.level ? 0.6 + 0.4 * seed : 0.7);
      ctx.fill();
      hits.push({ quad: q, cell: i });
      tops.set(i, q);
      if (h > 0.004) bars.push(i);
    });
    bars.sort((a, b) => {
      const A = cells[a];
      const B = cells[b];
      return rz(A.w + 0.5, A.d + 0.5) - rz(B.w + 0.5, B.d + 0.5);
    });

    // Which side faces point at the camera, and how lit they are.
    const sides = [
      { nx: 1, nz: 0 },
      { nx: -1, nz: 0 },
      { nx: 0, nz: 1 },
      { nx: 0, nz: -1 },
    ]
      .map((n) => {
        const vx = n.nx * ca + n.nz * sa; // screen-space x of the normal
        const vz = -n.nx * sa + n.nz * ca; // toward the camera when > 0
        // Key light from the upper-left front.
        const lit = clamp(0.5 + 0.28 * -vx + 0.16 * vz, 0.3, 0.92);
        return { ...n, vz, lit };
      })
      .filter((n) => n.vz > 0.001);

    for (const i of bars) {
      const cell = cells[i];
      const h = growth[i].h;
      const top = pal.levels[cell.level];
      const x0 = cell.w + INSET;
      const x1 = x0 + FOOT;
      const z0 = cell.d + INSET;
      const z1 = z0 + FOOT;
      for (const f of sides) {
        let q: Quad;
        if (f.nx === 1) q = quad(P(x1, h, z0), P(x1, h, z1), P(x1, 0, z1), P(x1, 0, z0));
        else if (f.nx === -1) q = quad(P(x0, h, z1), P(x0, h, z0), P(x0, 0, z0), P(x0, 0, z1));
        else if (f.nz === 1) q = quad(P(x0, h, z1), P(x1, h, z1), P(x1, 0, z1), P(x0, 0, z1));
        else q = quad(P(x1, h, z0), P(x0, h, z0), P(x0, 0, z0), P(x1, 0, z0));
        const shade = css(mix(top, BLACK, 1 - f.lit));
        path(q);
        ctx.fillStyle = shade;
        ctx.fill();
        // Hairline in the same color closes anti-aliasing seams between faces.
        ctx.strokeStyle = shade;
        ctx.lineWidth = 0.6;
        ctx.stroke();
        hits.push({ quad: q, cell: i });
      }
      const tq = quad(P(x0, h, z0), P(x1, h, z0), P(x1, h, z1), P(x0, h, z1));
      path(tq);
      ctx.fillStyle = css(top);
      ctx.fill();
      ctx.strokeStyle = css(mix(top, WHITE, pal.dark ? 0.28 : 0.4));
      ctx.lineWidth = 0.7;
      ctx.stroke();
      hits.push({ quad: tq, cell: i });
      tops.set(i, tq);
    }

    // Hover ring
    if (s.hovered !== null) {
      const q = tops.get(s.hovered);
      if (q) {
        path(q);
        ctx.strokeStyle = pal.ring;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    s.hits = hits;
    s.tops = tops;
    return animating;
  }, []);

  const kick = useCallback(() => {
    const s = sim.current;
    if (s.raf) return;
    const frame = (now: number) => {
      s.raf = 0;
      let busy = false;
      if (s.tween) {
        const t = clamp((now - s.tween.start) / 650, 0, 1);
        const e = easeOutCubic(t);
        s.yaw = s.tween.from[0] + (s.tween.to[0] - s.tween.from[0]) * e;
        s.pitch = s.tween.from[1] + (s.tween.to[1] - s.tween.from[1]) * e;
        if (t < 1) busy = true;
        else s.tween = null;
      } else if (!s.drag && Math.abs(s.velYaw) > 0.0004) {
        s.yaw += s.velYaw;
        s.velYaw *= 0.93;
        busy = true;
      }
      if (draw(now)) busy = true;
      if (busy) s.raf = requestAnimationFrame(frame);
    };
    s.raf = requestAnimationFrame(frame);
  }, [draw]);

  /* ------------------------------ Lifecycle ------------------------------ */
  useEffect(() => {
    const s = sim.current;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    s.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    readPalette();

    const ro = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      s.size = { w: rect.width, h: rect.height, dpr };
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      kick();
    });
    ro.observe(canvas);

    // Bars grow the first time the chart is actually seen.
    const io = new IntersectionObserver(
      (entries) => {
        if (s.growStart === null && entries.some((e) => e.isIntersecting)) {
          s.growStart = performance.now();
          kick();
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(root);

    // Re-resolve colors when the theme or the color preset changes.
    let pending = 0;
    const mo = new MutationObserver(() => {
      if (pending) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        readPalette();
        kick();
      });
    });
    mo.observe(document.documentElement, {
      attributes: true,
      subtree: true,
      attributeFilter: ["class", "data-theme-scope", "data-component-color"],
    });

    return () => {
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      if (pending) cancelAnimationFrame(pending);
      if (s.raf) cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [kick, readPalette]);

  useEffect(() => {
    kick();
  }, [model, kick]);

  /* ----------------------------- Interaction ----------------------------- */
  const setHover = (index: number | null) => {
    const s = sim.current;
    if (s.hovered === index) return;
    s.hovered = index;
    setHovered(index);
    if (index !== null) {
      const q = s.tops.get(index);
      const canvas = canvasRef.current;
      const root = rootRef.current;
      if (q && canvas && root) {
        const c = canvas.getBoundingClientRect();
        const r = root.getBoundingClientRect();
        const cx = (q[0] + q[2] + q[4] + q[6]) / 4;
        const top = Math.min(q[1], q[3], q[5], q[7]);
        setTip({ x: c.left - r.left + cx, y: c.top - r.top + top });
      }
    }
    kick();
  };

  const hitTest = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const hits = sim.current.hits;
    for (let k = hits.length - 1; k >= 0; k--) {
      if (inQuad(hits[k].quad, x, y)) return hits[k].cell;
    }
    return null;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    const s = sim.current;
    s.drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId };
    s.velYaw = 0;
    s.tween = null;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setHover(null);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = sim.current;
    if (s.drag && s.drag.id === e.pointerId) {
      const dx = e.clientX - s.drag.x;
      const dy = e.clientY - s.drag.y;
      const dt = Math.max(8, e.timeStamp - s.drag.t);
      s.yaw = wrapAngle(s.yaw + dx * 0.009);
      s.pitch = clamp(s.pitch + dy * 0.006, PITCH_MIN, PITCH_MAX);
      s.velYaw = ((dx * 0.009) / dt) * 16;
      s.drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId };
      if (!moved) setMoved(true);
      kick();
      return;
    }
    if (e.pointerType === "mouse") setHover(hitTest(e.clientX, e.clientY));
  };

  const endDrag = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = sim.current;
    if (!s.drag || s.drag.id !== e.pointerId) return;
    s.drag = null;
    if (s.reduced) s.velYaw = 0;
    setDragging(false);
    kick();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    const s = sim.current;
    const step = 0.18;
    const to: [number, number] = [s.yaw, s.pitch];
    if (e.key === "ArrowLeft") to[0] -= step;
    else if (e.key === "ArrowRight") to[0] += step;
    else if (e.key === "ArrowUp") to[1] = clamp(s.pitch - step, PITCH_MIN, PITCH_MAX);
    else if (e.key === "ArrowDown") to[1] = clamp(s.pitch + step, PITCH_MIN, PITCH_MAX);
    else return;
    e.preventDefault();
    s.velYaw = 0;
    if (s.reduced) {
      s.yaw = to[0];
      s.pitch = to[1];
    } else {
      s.tween = { from: [s.yaw, s.pitch], to, start: performance.now() };
    }
    setMoved(true);
    kick();
  };

  const resetView = () => {
    const s = sim.current;
    s.velYaw = 0;
    const fromYaw = s.yaw;
    const toYaw = fromYaw + wrapAngle(DEFAULT_YAW - fromYaw);
    if (s.reduced) {
      s.yaw = DEFAULT_YAW;
      s.pitch = DEFAULT_PITCH;
    } else {
      s.tween = { from: [fromYaw, s.pitch], to: [toYaw, DEFAULT_PITCH], start: performance.now() };
      s.growStart = performance.now(); // replay the rise from the floor
    }
    setMoved(false);
    kick();
  };

  const { stats, weeks, cells } = model;
  const hoveredCell = hovered === null ? null : cells[hovered];

  const inner = (
    <div
      ref={rootRef}
      className="relative [--cg-base:#ffffff] [--cg-empty:#e9e9ec] dark:[--cg-base:#18181b] dark:[--cg-empty:#2a2a2f]"
      style={{ ["--cg-accent" as string]: tone === "mono" ? "#3f3f46" : "var(--chart-1, #19ba62)" }}
    >
      <span ref={probeRef} aria-hidden="true" className="hidden" />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            {title}
            {href && (
              <Link
                href={href}
                className="inline-flex items-center gap-1 font-mono text-xs font-normal text-zinc-500 underline decoration-zinc-400/70 decoration-dotted underline-offset-[4px] transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <span>Skyline</span>
                <ArrowUpRightIcon className="h-3 w-3" />
              </Link>
            )}
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="font-semibold text-zinc-950 tabular-nums dark:text-zinc-50">
              {stats.total.toLocaleString("en-US")}
            </span>{" "}
            contributions in the last year
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 text-[11px] text-zinc-400 sm:inline-flex dark:text-zinc-500">
            <OrbitIcon className="h-3.5 w-3.5" />
            Drag to rotate
          </span>
          <button
            type="button"
            onClick={resetView}
            className="cursor-pointer rounded-full bg-zinc-100 px-3 py-1 text-[11px] font-medium text-zinc-700 transition-colors duration-150 hover:bg-zinc-200/80 hover:text-zinc-950 dark:bg-zinc-800/80 dark:text-zinc-300 dark:hover:bg-zinc-700/80 dark:hover:text-zinc-50"
          >
            {moved ? "Reset view" : "Replay"}
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-roledescription="rotatable 3D chart"
        aria-label={`${stats.total} contributions across ${weeks} weeks as a 3D skyline. Use the arrow keys to rotate.`}
        className={`mt-3 block h-[230px] w-full touch-pan-y rounded-[10px] outline-none select-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 sm:h-[270px] ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => setHover(null)}
        onKeyDown={onKeyDown}
      />

      {/* Tooltip */}
      <div
        aria-live="polite"
        className="pointer-events-none absolute top-0 left-0 z-20 transition-opacity duration-150 motion-reduce:transition-none"
        style={{
          opacity: hoveredCell ? 1 : 0,
          transform: `translate3d(${tip.x.toFixed(1)}px, ${tip.y.toFixed(1)}px, 0)`,
        }}
      >
        {hoveredCell && (
          <div className="-translate-x-1/2 -translate-y-[calc(100%+8px)] rounded-[9px] border border-black/[0.06] bg-white px-2.5 py-1.5 text-[11px] whitespace-nowrap text-zinc-600 shadow-[0_8px_24px_-10px_rgba(0,0,0,0.25)] dark:border-white/[0.08] dark:bg-zinc-800 dark:text-zinc-300">
            <span className="font-semibold text-zinc-950 tabular-nums dark:text-zinc-50">
              {hoveredCell.count === 0
                ? "No contributions"
                : `${hoveredCell.count} contribution${hoveredCell.count === 1 ? "" : "s"}`}
            </span>{" "}
            on {WEEKDAYS[hoveredCell.d]}, {shortDate(hoveredCell.date)}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <StatPill
            icon={<FlameIcon className={`h-3 w-3 ${tone === "mono" ? "text-zinc-500" : "text-orange-500"}`} />}
            label="Current streak"
            value={`${stats.current} day${stats.current === 1 ? "" : "s"}`}
          />
          <StatPill
            icon={<TrophyIcon className={`h-3 w-3 ${tone === "mono" ? "text-zinc-500" : "text-amber-500"}`} />}
            label="Longest streak"
            value={`${stats.longest} days`}
          />
          {stats.busiest && stats.busiest.count > 0 && (
            <StatPill
              icon={<SparkIcon className="h-3 w-3 text-[var(--cg-accent)]" />}
              label="Busiest day"
              value={`${stats.busiest.count} on ${shortDate(stats.busiest.date)}`}
            />
          )}
        </div>
        <div className="flex items-center gap-1 text-[10px] text-zinc-500 dark:text-zinc-400" aria-hidden="true">
          <span className="mr-0.5">Less</span>
          {(legend ?? LEGEND_FALLBACK).map((bg, lv) => (
            <span key={lv} className="h-2.5 w-2.5 rounded-[3px]" style={{ background: bg }} />
          ))}
          <span className="ml-0.5">More</span>
        </div>
      </div>
    </div>
  );

  if (bare) {
    return <div className={`w-full ${className}`}>{inner}</div>;
  }

  return (
    <article className={`${FLAT_CARD_CLASS} sm:col-span-2 ${className}`}>
      <FigmaFrame radiusLabel="R 16" showDimensions />
      {inner}
    </article>
  );
}

export default ContributionsSkyline;
