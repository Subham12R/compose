"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { useInView } from "@/lib/use-in-view";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { BrandIcon } from "@/components/ui/brand-icons";

/* -------------------------------------------------------------------------- */
/*  Logo grid: rounded-cell and hairline (+ markers) partner clouds            */
/* -------------------------------------------------------------------------- */

export interface LogoItem {
  id: string;
  label: string;
  /** Monochrome mark drawn with currentColor. */
  logo: ReactNode;
}

const CSS = `
@keyframes lg-cell-in { from { opacity: 0; transform: translateY(8px) scale(0.98); filter: blur(6px); } }
@keyframes lg-logo-in { from { opacity: 0; transform: translateY(10px); filter: blur(6px); } }
@keyframes lg-logo-out { to { opacity: 0; transform: translateY(-10px); filter: blur(6px); } }
@keyframes lg-plus-in { from { opacity: 0; transform: translate(-50%, -50%) rotate(-90deg) scale(0.3); } }
@keyframes lg-title-in { from { opacity: 0; transform: translateY(6px); filter: blur(4px); } }
@media (prefers-reduced-motion: reduce) {
  .lg-root, .lg-root * { animation: none !important; transition-duration: 0ms !important; }
}
`;

/* ----------------------------- default marks ----------------------------- */

const MARK = "inline-flex items-center gap-2";

function Word({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`text-[17px] font-semibold tracking-[-0.03em] ${className}`}>{children}</span>;
}

export const DEFAULT_LOGOS: readonly LogoItem[] = [
  {
    id: "nvidia",
    label: "NVIDIA",
    logo: (
      <span className={MARK}>
        <svg viewBox="0 0 24 16" className="h-4 w-6 fill-current" aria-hidden="true">
          <path d="M9 3.2V1.4C4.6 1.6 1.2 4.6.4 8c1 3.4 4.4 6.4 8.6 6.6v-1.9C6 12.4 3.3 10.4 2.6 8 3.3 5.6 6 3.6 9 3.2Zm0 2.1C7.2 5.6 5.9 6.7 5.3 8c.6 1.3 1.9 2.4 3.7 2.7V8.9c-.8-.2-1.3-.5-1.6-.9.3-.4.8-.8 1.6-.9V5.3ZM10.6 1.4v13.2H23.6V1.4H10.6Zm0 1.9c2.2.3 4 1.6 4.8 3.4-.8 1.8-2.6 3.1-4.8 3.4v-1.7c1.3-.3 2.3-.9 2.8-1.7-.5-.8-1.5-1.5-2.8-1.7V3.3Z" />
        </svg>
        <Word className="font-black italic tracking-[0.02em]">NVIDIA</Word>
      </span>
    ),
  },
  {
    id: "supabase",
    label: "Supabase",
    logo: (
      <span className={MARK}>
        <BrandIcon name="supabase" title="" className="h-[18px] w-[18px]" />
        <Word className="font-medium tracking-[-0.01em]">supabase</Word>
      </span>
    ),
  },
  {
    id: "github",
    label: "GitHub",
    logo: (
      <span className={MARK}>
        <BrandIcon name="github" title="" className="h-[18px] w-[18px]" />
        <Word className="font-bold">GitHub</Word>
      </span>
    ),
  },
  {
    id: "openai",
    label: "OpenAI",
    logo: (
      <span className={MARK}>
        <svg viewBox="0 0 16 16" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
          {[0, 60, 120, 180, 240, 300].map((r) => (
            <rect key={r} x="5.4" y="1.6" width="5.2" height="8" rx="2.6" transform={`rotate(${r} 8 8)`} />
          ))}
        </svg>
        <Word className="text-[15.5px] font-medium tracking-[-0.01em]">OpenAI</Word>
      </span>
    ),
  },
  {
    id: "turso",
    label: "Turso",
    logo: (
      <span className={MARK}>
        <svg viewBox="0 0 18 16" className="h-[17px] w-[19px] fill-current" aria-hidden="true">
          <path d="M1 1.5c1.6 1.5 3 2 4.5 2.1h7c1.5-.1 2.9-.6 4.5-2.1-.2 2.4-1.4 4-3.1 4.6l-.3 6.1c-.1 1.6-1.5 2.8-3.1 2.8H7.5c-1.6 0-3-1.2-3.1-2.8L4.1 6.1C2.4 5.5 1.2 3.9 1 1.5Zm5.6 5.8v2.2h1.6V7.3H6.6Zm3.2 0v2.2h1.6V7.3H9.8Z" />
        </svg>
        <Word className="font-extrabold uppercase tracking-[0.01em]">Turso</Word>
      </span>
    ),
  },
  {
    id: "clerk",
    label: "Clerk",
    logo: (
      <span className={MARK}>
        <svg viewBox="0 0 16 16" className="h-[18px] w-[18px] fill-current" aria-hidden="true">
          <path d="M12.8 3.4 10.9 5.3a4 4 0 1 0 0 5.4l1.9 1.9A6.7 6.7 0 0 1 8 14.7 6.7 6.7 0 1 1 12.8 3.4Z" />
          <circle cx="8" cy="8" r="2" />
        </svg>
        <Word>clerk</Word>
      </span>
    ),
  },
  {
    id: "claude",
    label: "Claude",
    logo: (
      <span className={MARK}>
        <BrandIcon name="claude" title="" className="h-[17px] w-[17px]" />
        <span className="font-serif text-[19px] tracking-[-0.01em]">Claude</span>
      </span>
    ),
  },
  {
    id: "vercel",
    label: "Vercel",
    logo: (
      <span className={`${MARK} gap-1.5`}>
        <BrandIcon name="vercel" title="" className="h-[17px] w-[17px]" />
        <Word className="text-[19px] font-semibold tracking-[-0.05em]">Vercel</Word>
      </span>
    ),
  },
  {
    id: "linear",
    label: "Linear",
    logo: (
      <span className={MARK}>
        <BrandIcon name="linear" title="" className="h-[17px] w-[17px]" />
        <Word>Linear</Word>
      </span>
    ),
  },
  {
    id: "figma",
    label: "Figma",
    logo: (
      <span className={MARK}>
        <BrandIcon name="figma" title="" className="h-[17px] w-[17px]" />
        <Word>Figma</Word>
      </span>
    ),
  },
];

/* --------------------------------- logic --------------------------------- */

/** When there are more logos than cells, swap one cell at a time. */
function useCycledLogos(logos: readonly LogoItem[], cells: number, intervalMs: number, active: boolean) {
  const [slots, setSlots] = useState<number[]>(() => Array.from({ length: cells }, (_, i) => i % Math.max(logos.length, 1)));
  const cursor = useRef(cells);
  const lastCell = useRef(-1);

  // Reset when the grid shape or logo list changes (derived state, no effect).
  const shape = `${cells}:${logos.length}`;
  const [lastShape, setLastShape] = useState(shape);
  if (shape !== lastShape) {
    setLastShape(shape);
    setSlots(Array.from({ length: cells }, (_, i) => i % Math.max(logos.length, 1)));
  }

  useEffect(() => {
    if (!active || logos.length <= cells) return;
    const id = window.setInterval(() => {
      setSlots((prev) => {
        let cell = Math.floor(Math.random() * cells);
        if (cell === lastCell.current) cell = (cell + 1) % cells;
        lastCell.current = cell;
        // Next logo that is not already on screen.
        let next = cursor.current % logos.length;
        for (let n = 0; n < logos.length && prev.includes(next); n++) next = (next + 1) % logos.length;
        cursor.current = next + 1;
        const out = [...prev];
        out[cell] = next;
        return out;
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [active, cells, intervalMs, logos.length]);

  return slots;
}

/** Keeps the outgoing logo around for its exit animation. */
function LogoSlot({ item, muted }: { item: LogoItem; muted: string }) {
  const [shown, setShown] = useState(item);
  const [leaving, setLeaving] = useState<LogoItem | null>(null);
  // Derived state: a new logo arrived, keep the old one for its exit.
  if (item.id !== shown.id) {
    setLeaving(shown);
    setShown(item);
  }

  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => setLeaving(null), 420);
    return () => window.clearTimeout(t);
  }, [leaving]);

  return (
    <span className="relative grid place-items-center [grid-template-areas:'s']">
      {leaving && (
        <span
          key={`out-${leaving.id}`}
          aria-hidden="true"
          className={`[grid-area:s] ${muted}`}
          style={{ animation: "lg-logo-out 380ms cubic-bezier(.4,0,.6,1) both" }}
        >
          {leaving.logo}
        </span>
      )}
      <span
        key={shown.id}
        role="img"
        aria-label={shown.label}
        className={`[grid-area:s] transition-[transform,opacity] duration-300 group-hover:scale-[1.04] ${muted}`}
        style={leaving ? { animation: "lg-logo-in 480ms 120ms cubic-bezier(.2,.8,.2,1) both" } : undefined}
      >
        {shown.logo}
      </span>
    </span>
  );
}

export interface LogoGridProps {
  logos?: readonly LogoItem[];
  /** "cells" = rounded tiles with a cursor glow; "hairline" = full-bleed rules with + markers. */
  variant?: "cells" | "hairline";
  title?: ReactNode;
  columns?: 2 | 3 | 4;
  rows?: number;
  /** Rotate extra logos through the cells. */
  cycle?: boolean;
  intervalMs?: number;
  compact?: boolean;
  className?: string;
}

const COLS = { 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-2 sm:grid-cols-4" } as const;

export function LogoGrid({
  logos = DEFAULT_LOGOS,
  variant = "cells",
  title,
  columns = 4,
  rows = 2,
  cycle = true,
  intervalMs = 2400,
  compact = false,
  className = "",
}: LogoGridProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef);
  const [seen, setSeen] = useState(false);
  if (inView && !seen) setSeen(true);

  const cells = columns * rows;
  const slots = useCycledLogos(logos, cells, intervalMs, cycle && inView);

  const heading =
    title ??
    (variant === "cells" ? (
      <>
        Your favorite companies are <span className="text-zinc-950 dark:text-zinc-50">our partners.</span>
      </>
    ) : (
      <>
        Companies we <span className="text-zinc-950 dark:text-zinc-50">collaborate</span> with.
      </>
    ));

  return (
    <div ref={rootRef} className={`lg-root w-full ${className}`}>
      <style href="compose-logo-grid" precedence="default">
        {CSS}
      </style>
      <p
        className={`mb-6 text-center font-semibold tracking-[-0.025em] text-zinc-400 dark:text-zinc-500 ${compact ? "text-[17px]" : "text-[19px] sm:text-[21px]"}`}
        style={seen ? { animation: "lg-title-in 600ms cubic-bezier(.2,.8,.2,1) both" } : { opacity: 0 }}
      >
        {heading}
      </p>
      {variant === "cells" ? (
        <CellsGrid logos={logos} slots={slots} columns={columns} seen={seen} compact={compact} />
      ) : (
        <HairlineGrid logos={logos} slots={slots} columns={columns} rows={rows} seen={seen} compact={compact} />
      )}
    </div>
  );
}

function CellsGrid({
  logos,
  slots,
  columns,
  seen,
  compact,
}: {
  logos: readonly LogoItem[];
  slots: number[];
  columns: 2 | 3 | 4;
  seen: boolean;
  compact: boolean;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const grid = gridRef.current;
    const glow = glowRef.current;
    if (!grid || !glow) return;
    const r = grid.getBoundingClientRect();
    glow.style.transform = `translate(${Math.round(e.clientX - r.left)}px, ${Math.round(e.clientY - r.top)}px) translate(-50%, -50%)`;
    glow.style.opacity = "1";
  };
  const leave = () => {
    if (glowRef.current) glowRef.current.style.opacity = "0";
  };

  return (
    <div
      ref={gridRef}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`relative mx-auto grid w-full max-w-[780px] gap-[3px] overflow-hidden rounded-[14px] bg-zinc-200/70 p-[3px] dark:bg-white/[0.05] ${COLS[columns]}`}
    >
      {/* Cursor glow: lights the gaps between tiles. */}
      <span
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-[260px] w-[260px] rounded-full bg-[radial-gradient(closest-side,rgba(24,24,27,0.35),transparent)] opacity-0 transition-opacity duration-300 dark:bg-[radial-gradient(closest-side,rgba(255,255,255,0.32),transparent)]"
      />
      {slots.map((logoIndex, i) => (
        <div
          key={i}
          className={`group relative grid place-items-center rounded-[11px] border border-black/[0.04] bg-zinc-50 shadow-[inset_0_1px_0_white,0_1px_2px_rgba(0,0,0,0.04)] transition-colors duration-300 hover:bg-white dark:border-white/[0.06] dark:bg-[#111111] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] dark:hover:bg-[#161618] ${compact ? "h-[72px]" : "h-[84px]"}`}
          style={seen ? { animation: `lg-cell-in 600ms ${i * 55}ms cubic-bezier(.2,.8,.2,1) both` } : { opacity: 0 }}
        >
          <LogoSlot
            item={logos[logoIndex]}
            muted="text-zinc-600 group-hover:text-zinc-950 dark:text-zinc-300 dark:group-hover:text-white"
          />
        </div>
      ))}
    </div>
  );
}

function Plus({ x, y, delay, seen }: { x: number; y: number; delay: number; seen: boolean }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="pointer-events-none absolute z-10 h-3 w-3 text-zinc-400 dark:text-zinc-500"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: "translate(-50%, -50%)",
        animation: seen ? `lg-plus-in 700ms ${delay}ms cubic-bezier(.3,1.4,.5,1) both` : undefined,
        opacity: seen ? undefined : 0,
      }}
    >
      <path d="M6 0v12M0 6h12" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

function HairlineGrid({
  logos,
  slots,
  columns,
  rows,
  seen,
  compact,
}: {
  logos: readonly LogoItem[];
  slots: number[];
  columns: 2 | 3 | 4;
  rows: number;
  seen: boolean;
  compact: boolean;
}) {
  const markers: { x: number; y: number; d: number }[] = [];
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < columns; c++) {
      markers.push({ x: (c / columns) * 100, y: (r / rows) * 100, d: 300 + (r + c) * 90 });
    }
  }
  const rule = "border-zinc-200 dark:border-white/[0.08]";

  return (
    <div className={`relative w-full border-y ${rule}`}>
      <div className={`relative mx-auto grid w-full max-w-[780px] border-l ${rule} ${columns === 4 ? "grid-cols-4" : COLS[columns]}`}>
        {slots.map((logoIndex, i) => {
          const r = Math.floor(i / columns);
          const c = i % columns;
          const shaded = (r + c) % 2 === 0;
          return (
            <div
              key={i}
              className={`group relative grid place-items-center border-r ${rule} ${r < rows - 1 ? "border-b" : ""} ${shaded ? "bg-zinc-50 dark:bg-white/[0.025]" : "bg-transparent"} transition-colors duration-300 hover:bg-zinc-100/80 dark:hover:bg-white/[0.045] ${compact ? "h-[72px]" : "h-[84px]"}`}
              style={seen ? { animation: `lg-cell-in 640ms ${i * 60}ms cubic-bezier(.2,.8,.2,1) both` } : { opacity: 0 }}
            >
              <LogoSlot
                item={logos[logoIndex]}
                muted="text-zinc-700 group-hover:text-zinc-950 dark:text-zinc-200 dark:group-hover:text-white"
              />
            </div>
          );
        })}
        {markers.map((m) => (
          <Plus key={`${m.x}-${m.y}`} x={m.x} y={m.y} delay={m.d} seen={seen} />
        ))}
      </div>
    </div>
  );
}

/* --------------------------------- demo ---------------------------------- */

const MODES: readonly { id: "cells" | "hairline"; label: string }[] = [
  { id: "cells", label: "Cells" },
  { id: "hairline", label: "Hairline" },
];

export function LogoGridDemo({
  compact = false,
  variant,
}: {
  compact?: boolean;
  variant?: "cells" | "hairline";
}) {
  const [mode, setMode] = useState<"cells" | "hairline">(variant ?? "cells");
  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      {!compact && !variant && (
        <SegmentedTabs options={MODES} value={mode} onChange={setMode} ariaLabel="Logo grid style" />
      )}
      <LogoGrid key={mode} variant={mode} compact={compact} />
    </div>
  );
}
