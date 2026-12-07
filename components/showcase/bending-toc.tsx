"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useInView } from "@/lib/use-in-view";

/* -------------------------------------------------------------------------- */
/*  Bending TOC: an "On this page" list whose hairline rail bends outward     */
/*  around the active item. The bend is a blue section of the same line that */
/*  springs from item to item, stretching while it travels; hovering another */
/*  item raises a softer grey bend, and each label leans out with the line.  */
/* -------------------------------------------------------------------------- */

export interface TocItem {
  id: string;
  label: ReactNode;
  /** Render the item as a link. Without it, the item is a button. */
  href?: string;
}

export interface BendingTocProps {
  items: readonly TocItem[];
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string) => void;
  title?: ReactNode;
  /** Follow the page: mark the item whose element (same id) is at the top of the viewport. */
  spy?: boolean;
  rowHeight?: number;
  /** How far the rail bends out at the active item, in px. */
  bend?: number;
  accent?: string;
  className?: string;
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const bump = (u: number) => (Math.abs(u) >= 1 ? 0 : (1 + Math.cos(Math.PI * u)) / 2);
const BASE_X = 1.5;
const HOVER_RATIO = 0.6;
const RAIL_PAD = 8;

interface RailState {
  pos: number;
  vel: number;
  hover: number[];
}

function railPaths(s: RailState, n: number, row: number, bend: number) {
  const h = n * row;
  const speed = Math.abs(s.vel);
  const r = row * 0.62 + Math.min(speed * 0.014, row * 0.7);
  const amp = bend * (1 - Math.min(0.3, speed / 5000));
  const hr = row * 0.55;
  const x = (y: number) => {
    let dx = amp * bump((y - s.pos) / r);
    for (let i = 0; i < n; i++) {
      if (s.hover[i] > 0.001) dx += bend * HOVER_RATIO * s.hover[i] * bump((y - (i + 0.5) * row) / hr);
    }
    return dx;
  };
  let grey = "";
  for (let y = -RAIL_PAD; y <= h + RAIL_PAD; y += 2) {
    grey += `${grey ? "L" : "M"}${(BASE_X + x(y)).toFixed(2)} ${y}`;
  }
  const y0 = Math.max(-RAIL_PAD, s.pos - r);
  const y1 = Math.min(h + RAIL_PAD, s.pos + r);
  let blue = "";
  for (let y = y0; y <= y1 + 0.01; y += 1.5) blue += `${blue ? "L" : "M"}${(BASE_X + x(y)).toFixed(2)} ${y.toFixed(2)}`;
  const offsets = Array.from({ length: n }, (_, i) => x((i + 0.5) * row));
  return { grey, blue, offsets };
}

export function BendingToc({
  items,
  activeId: activeProp,
  defaultActiveId,
  onActiveChange,
  title = "On this page",
  spy = false,
  rowHeight = 32,
  bend = 8,
  accent = "#2563eb",
  className = "",
}: BendingTocProps) {
  const [activeState, setActiveState] = useState(defaultActiveId ?? items[0]?.id);
  const active = activeProp ?? activeState;
  const activeIndex = Math.max(0, items.findIndex((it) => it.id === active));
  const [hoverIndex, setHoverIndex] = useState(-1);
  const n = items.length;

  const greyRef = useRef<SVGPathElement>(null);
  const blueRef = useRef<SVGPathElement>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const state = useRef<RailState>({ pos: (activeIndex + 0.5) * rowHeight, vel: 0, hover: Array(n).fill(0) });
  const raf = useRef(0);
  const last = useRef(0);
  const target = useRef({ active: activeIndex, hover: hoverIndex });

  // First paint: the rail already bent at the starting item, so SSR matches.
  const [initial] = useState(() =>
    railPaths({ pos: (activeIndex + 0.5) * rowHeight, vel: 0, hover: Array(n).fill(0) }, n, rowHeight, bend),
  );

  const select = useCallback(
    (id: string) => {
      if (activeProp === undefined) setActiveState(id);
      onActiveChange?.(id);
    },
    [activeProp, onActiveChange],
  );

  const paint = useCallback(() => {
    const p = railPaths(state.current, n, rowHeight, bend);
    greyRef.current?.setAttribute("d", p.grey);
    blueRef.current?.setAttribute("d", p.blue);
    p.offsets.forEach((dx, i) => {
      const el = labelRefs.current[i];
      if (el) el.style.transform = `translateX(${dx.toFixed(2)}px)`;
    });
  }, [n, rowHeight, bend]);

  useIsoLayoutEffect(() => {
    target.current = { active: activeIndex, hover: hoverIndex };
    const step = (now: number) => {
      const s = state.current;
      if (s.hover.length !== n) s.hover = Array(n).fill(0);
      const dt = Math.min(0.032, (now - (last.current || now)) / 1000) || 1 / 60;
      last.current = now;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const goal = (target.current.active + 0.5) * rowHeight;
      if (reduce) {
        s.pos = goal;
        s.vel = 0;
      } else {
        // Damping ratio ~0.72: one small overshoot as the bend lands.
        const k = 230;
        const c = 22;
        s.vel += (k * (goal - s.pos) - c * s.vel) * dt;
        s.pos += s.vel * dt;
      }
      let busy = Math.abs(goal - s.pos) > 0.05 || Math.abs(s.vel) > 0.5;
      const ease = reduce ? 1 : 1 - Math.exp(-dt * 16);
      for (let i = 0; i < n; i++) {
        const want = i === target.current.hover && i !== target.current.active ? 1 : 0;
        s.hover[i] += (want - s.hover[i]) * ease;
        if (Math.abs(want - s.hover[i]) > 0.002) busy = true;
        else s.hover[i] = want;
      }
      if (!busy) {
        s.pos = goal;
        s.vel = 0;
      }
      paint();
      if (busy) raf.current = requestAnimationFrame(step);
      else {
        raf.current = 0;
        last.current = 0;
      }
    };
    if (!raf.current) raf.current = requestAnimationFrame(step);
  }, [activeIndex, hoverIndex, n, rowHeight, paint]);
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      last.current = 0;
    },
    [],
  );

  // Scroll spy: the last heading that has crossed the top 30% of the viewport.
  useEffect(() => {
    if (!spy || typeof IntersectionObserver === "undefined") return;
    const els = items.map((it) => document.getElementById(it.id)).filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    const onScroll = () => {
      const line = window.innerHeight * 0.3;
      let current = els[0].id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) current = el.id;
      if (current !== active) select(current);
    };
    const io = new IntersectionObserver(onScroll, { rootMargin: "0px 0px -70% 0px" });
    els.forEach((el) => io.observe(el));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [spy, items, active, select]);

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (next === null) return;
    e.preventDefault();
    itemRefs.current[(next + n) % n]?.focus();
  };

  return (
    <nav aria-label={typeof title === "string" ? title : "On this page"} className={`select-none ${className}`}>
      {title != null && <p className="mb-3 text-[13.5px] font-medium text-zinc-900 dark:text-zinc-100">{title}</p>}
      <div className="relative" style={{ height: n * rowHeight }} onPointerLeave={() => setHoverIndex(-1)}>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 overflow-visible"
          width={bend * 2 + 4}
          height={n * rowHeight}
          fill="none"
        >
          <path ref={greyRef} d={initial.grey} strokeWidth={1.2} strokeLinejoin="round" className="stroke-zinc-200 dark:stroke-zinc-700" />
          <path ref={blueRef} d={initial.blue} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" stroke={accent} />
        </svg>
        <ul className="relative">
          {items.map((it, i) => {
            const isActive = i === activeIndex;
            const cls = `flex w-full cursor-pointer items-center rounded-md pl-[18px] pr-2 text-left text-[13.5px] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-blue-500/40 ${
              isActive ? "text-zinc-900 dark:text-zinc-50" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`;
            const inner = (
              <span
                ref={(el) => {
                  labelRefs.current[i] = el;
                }}
                className="inline-block will-change-transform"
                style={{ transform: `translateX(${initial.offsets[i]?.toFixed(2) ?? 0}px)` }}
              >
                {it.label}
              </span>
            );
            const shared = {
              className: cls,
              style: { height: rowHeight },
              "aria-current": isActive ? ("location" as const) : undefined,
              onPointerEnter: () => setHoverIndex(i),
              onFocus: () => setHoverIndex(i),
              onBlur: () => setHoverIndex(-1),
              onKeyDown: (e: React.KeyboardEvent) => onKeyDown(e, i),
            };
            return (
              <li key={it.id}>
                {it.href ? (
                  <a
                    {...shared}
                    ref={(el) => {
                      itemRefs.current[i] = el;
                    }}
                    href={it.href}
                    onClick={() => select(it.id)}
                  >
                    {inner}
                  </a>
                ) : (
                  <button
                    {...shared}
                    ref={(el) => {
                      itemRefs.current[i] = el;
                    }}
                    type="button"
                    onClick={() => select(it.id)}
                  >
                    {inner}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

/* ---------------------------------- demo --------------------------------- */

const DEMO_ITEMS: TocItem[] = ["Text", "Background", "Border", "Icon", "Usage", "Guidelines", "Contrast", "Tokens"].map((label) => ({
  id: label.toLowerCase(),
  label,
}));

export function BendingTocDemo({ compact = false }: { compact?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef);
  const [active, setActive] = useState("text");
  const [touched, setTouched] = useState(false);

  // Until someone picks an item, walk the list so the bend can be seen moving.
  useEffect(() => {
    if (touched || !inView) return;
    const order = ["text", "border", "usage", "contrast", "icon", "background"];
    let i = 0;
    const id = window.setInterval(() => {
      i = (i + 1) % order.length;
      setActive(order[i]);
    }, 1500);
    return () => window.clearInterval(id);
  }, [touched, inView]);

  return (
    <div ref={rootRef} className="flex w-full justify-center py-6" onPointerDown={() => setTouched(true)} onKeyDown={() => setTouched(true)}>
      <BendingToc items={DEMO_ITEMS} activeId={active} onActiveChange={setActive} className={compact ? "w-[180px]" : "w-[220px]"} />
    </div>
  );
}
