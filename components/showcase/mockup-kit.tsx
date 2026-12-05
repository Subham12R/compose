"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

/* -------------------------------------------------------------------------- */
/* Shared helpers for the device mockups (hairline + realistic 3D)            */
/* -------------------------------------------------------------------------- */

export const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

export type MockupVariant = "hairline" | "filled";

export const VARIANT_TABS: readonly { id: MockupVariant; label: string }[] = [
  { id: "hairline", label: "Hairline" },
  { id: "filled", label: "Filled" },
];

/**
 * Theme-aware colour tokens for the hairline/filled skins. Set on the root of
 * every mockup so line and surface colours follow light / dark mode.
 */
export const MOCKUP_SKIN =
  "text-zinc-800 dark:text-zinc-200 [--mk-line:rgba(24,24,27,0.72)] dark:[--mk-line:rgba(244,244,245,0.78)] [--mk-faint:rgba(24,24,27,0.18)] dark:[--mk-faint:rgba(244,244,245,0.2)] [--mk-ghost:rgba(24,24,27,0.07)] dark:[--mk-ghost:rgba(244,244,245,0.07)] [--mk-face:#ffffff] dark:[--mk-face:#34343b] [--mk-face-2:#ececf0] dark:[--mk-face-2:#222228] [--mk-edge:#d4d4da] dark:[--mk-edge:#18181c] [--mk-edge-2:#bdbdc4] dark:[--mk-edge-2:#0f0f12] [--mk-key:#f6f6f8] dark:[--mk-key:#2a2a30] [--mk-hi:rgba(255,255,255,0.95)] dark:[--mk-hi:rgba(255,255,255,0.14)]";

/** Pointer-driven tilt in degrees (x = pitch, y = yaw). Touch is ignored so scroll still works. */
export function usePointerTilt(maxX = 10, maxY = 18) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  // Coalesce pointermove into at most one state update per frame.
  const frame = useRef(0);
  const pending = useRef({ x: 0, y: 0 });
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const schedule = (next: { x: number; y: number }) => {
    pending.current = next;
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      setTilt(pending.current);
    });
  };
  return {
    tilt,
    bind: {
      onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
        if (e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        schedule({
          x: ((e.clientY - r.top) / r.height - 0.5) * -maxX * 2,
          y: ((e.clientX - r.left) / r.width - 0.5) * maxY * 2,
        });
      },
      onPointerLeave: () => schedule({ x: 0, y: 0 }),
    },
  };
}

const faceBase: CSSProperties = {
  position: "absolute",
  inset: 0,
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
};

export interface SlabProps {
  w: number;
  h: number;
  /** Thickness in px. */
  d: number;
  /** Corner radius (px number or any CSS border-radius string). */
  r: number | string;
  /** Number of edge slices. More = smoother solid edge. */
  slices?: number;
  front?: ReactNode;
  back?: ReactNode;
  frontStyle?: CSSProperties;
  backStyle?: CSSProperties;
  /** Style for an edge slice; t runs 0 (back) → 1 (front). */
  sliceStyle?: (t: number) => CSSProperties;
  /** Flip the back face around the y axis (default) or the x axis (lids). */
  backAxis?: "x" | "y";
  /**
   * Rounds the edge profile: faces and the slices near them are pulled in by
   * up to this many px, so the side reads as a curved band instead of a wall.
   */
  bulge?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

/** Mirror a 4-corner border-radius for a face that is flipped around y (or x). */
function mirrorRadius(r: number | string, axis: "x" | "y"): number | string {
  if (typeof r === "number") return r;
  return r
    .split("/")
    .map((part) => {
      const v = part.trim().split(/\s+/);
      if (v.length !== 4) return part.trim();
      return (axis === "y" ? [v[1], v[0], v[3], v[2]] : [v[3], v[2], v[1], v[0]]).join(" ");
    })
    .join(" / ");
}

/**
 * A rounded slab built from stacked slices: reads as a solid body with a real
 * edge when tilted. Front sits at +d/2, back at -d/2.
 */
export function Slab({
  w,
  h,
  d,
  r,
  slices,
  front,
  back,
  frontStyle,
  backStyle,
  sliceStyle,
  backAxis = "y",
  bulge = 0,
  className = "",
  style,
  children,
}: SlabProps) {
  const n = Math.max(1, Math.min(slices ?? Math.round(d / 1.25), 32));
  // Rounded to 2 decimals so server and client render identical styles.
  const pull = (t: number) => Math.round(bulge * (1 - Math.sin(Math.PI * t)) * 100) / 100;
  const radiusAt = (inset: number) => (typeof r === "number" ? Math.max(0, Math.round((r - inset) * 100) / 100) : r);
  const edges = [];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const inset = pull(t);
    edges.push(
      <span
        key={i}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset,
          borderRadius: radiusAt(inset),
          transform: `translateZ(${-d / 2 + d * t}px)`,
          ...(sliceStyle ? sliceStyle(t) : { background: "var(--mk-edge)" }),
        }}
      />
    );
  }
  return (
    <div
      className={`absolute ${className}`}
      style={{ left: 0, top: 0, width: w, height: h, transformStyle: "preserve-3d", ...style }}
    >
      <div
        style={{
          ...faceBase,
          inset: bulge,
          borderRadius: mirrorRadius(radiusAt(bulge), backAxis),
          overflow: "hidden",
          transform: `translateZ(${-d / 2}px) ${backAxis === "x" ? "rotateX(180deg)" : "rotateY(180deg)"}`,
          ...backStyle,
        }}
      >
        {back}
      </div>
      {edges}
      <div
        style={{
          ...faceBase,
          inset: bulge,
          borderRadius: radiusAt(bulge),
          overflow: "hidden",
          transform: `translateZ(${d / 2}px)`,
          ...frontStyle,
        }}
      >
        {front}
      </div>
      {children}
    </div>
  );
}

/** Soft specular sweep that follows the pointer tilt. */
export function Glare({ tilt, strength = 0.22, radius }: { tilt: { x: number; y: number }; strength?: number; radius?: number }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        borderRadius: radius,
        background: `linear-gradient(${115 + tilt.y * 2}deg, transparent 30%, rgba(255,255,255,${strength}) ${46 + tilt.y}%, transparent ${62 + tilt.y}%)`,
        mixBlendMode: "screen",
        transition: `background 300ms ${EASE_OUT}`,
      }}
    />
  );
}

/** Contact shadow under a floating object. */
export function FloorShadow({ width, bottom = 8, opacity = 1, style }: { width: number; bottom?: number; opacity?: number; style?: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      className="absolute left-1/2 rounded-[50%] bg-black/20 blur-xl dark:bg-black/60"
      style={{
        width,
        height: 22,
        bottom,
        opacity,
        transform: "translateX(-50%)",
        transition: `width 700ms ${EASE_OUT}, opacity 500ms ${EASE_OUT}`,
        ...style,
      }}
    />
  );
}

/**
 * Scales its content down (never up) to fit the available width, so fixed-size
 * mockups stay whole on narrow screens. Height follows the scaled size.
 */
export function AutoFit({ children, className = "" }: { children: ReactNode; className?: string }) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [fit, setFit] = useState<{ s: number; h: number } | null>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    const update = () => {
      const s = Math.min(1, outer.clientWidth / Math.max(1, inner.offsetWidth));
      setFit(s > 0.995 ? null : { s: Math.round(s * 1000) / 1000, h: Math.ceil(inner.offsetHeight * s) });
    };
    const ro = new ResizeObserver(update);
    ro.observe(outer);
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={outerRef} className={`flex w-full min-w-0 items-start justify-center ${className}`} style={fit ? { height: fit.h } : undefined}>
      <div ref={innerRef} className="shrink-0" style={fit ? { transform: `scale(${fit.s})`, transformOrigin: "50% 0" } : undefined}>
        {children}
      </div>
    </div>
  );
}

/** Horizontally scrollable row for tab strips that can outgrow a phone screen. */
export const TAB_SCROLLER =
  "flex max-w-full justify-start overflow-x-auto px-0.5 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
