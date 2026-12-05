"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function hermite(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function buildGenieClipPath(
  w: number,
  h: number,
  anchorStart: number,
  anchorEnd: number,
  direction: "down" | "up",
  p: number
): string {
  const u = clamp01(1 - p);
  const pinch = smoothstep(0, 0.46, u);
  const slide = smoothstep(0.14, 1.0, u);

  if (direction === "down") {
    const topL = lerp(0, anchorStart, pinch);
    const topR = lerp(w, anchorEnd, pinch);
    const botY = lerp(h, 2, slide);
    const fy = clamp01(botY / Math.max(1, h));
    const s = hermite(fy);
    const botL = lerp(0, lerp(anchorStart, 0, s), pinch);
    const botR = lerp(w, lerp(anchorEnd, w, s), pinch);
    const midY = botY * 0.48;

    return `path("M ${topL.toFixed(1)} 0 L ${topR.toFixed(1)} 0 C ${topR.toFixed(1)} ${midY.toFixed(1)}, ${botR.toFixed(1)} ${midY.toFixed(1)}, ${botR.toFixed(1)} ${botY.toFixed(1)} L ${botL.toFixed(1)} ${botY.toFixed(1)} C ${botL.toFixed(1)} ${midY.toFixed(1)}, ${topL.toFixed(1)} ${midY.toFixed(1)}, ${topL.toFixed(1)} 0 Z")`;
  }

  const botL = lerp(0, anchorStart, pinch);
  const botR = lerp(w, anchorEnd, pinch);
  const topY = lerp(0, Math.max(0, h - 2), slide);
  const fy = clamp01((h - topY) / Math.max(1, h));
  const s = hermite(fy);
  const topL = lerp(0, lerp(anchorStart, 0, s), pinch);
  const topR = lerp(w, lerp(anchorEnd, w, s), pinch);
  const midY = (topY + h) * 0.52;

  return `path("M ${topL.toFixed(1)} ${topY.toFixed(1)} L ${topR.toFixed(1)} ${topY.toFixed(1)} C ${topR.toFixed(1)} ${midY.toFixed(1)}, ${botR.toFixed(1)} ${midY.toFixed(1)}, ${botR.toFixed(1)} ${h.toFixed(1)} L ${botL.toFixed(1)} ${h.toFixed(1)} C ${botL.toFixed(1)} ${midY.toFixed(1)}, ${topL.toFixed(1)} ${midY.toFixed(1)}, ${topL.toFixed(1)} ${topY.toFixed(1)} Z")`;
}

export interface GeniePopoverProps {
  open: boolean;
  /** Direction the menu unfurls from its trigger: "down" (below trigger) or "up" (above trigger). */
  direction?: "down" | "up";
  /** Horizontal alignment of the trigger neck along the menu panel: "right", "center", or "left", or explicit [startPx, endPx] fraction [0..1]. */
  anchorAlign?: "right" | "center" | "left";
  /** Width of the trigger neck in pixels at the anchor point. */
  neckWidth?: number;
  durationMs?: number;
  /** Disable Genie funnel and use standard crisp fade/spring instead. */
  disabledGenie?: boolean;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
  role?: string;
  ariaLabel?: string;
  id?: string;
}

/**
 * Reusable macOS Aqua Genie S-curve Bezier funnel popover container.
 * Animates arbitrary React DOM menus & dropdowns out of a compact trigger neck
 * using dynamic cubic-bezier `clip-path: path(...)` + synchronized compositor transforms.
 */
export function GeniePopover({
  open,
  direction = "down",
  anchorAlign = "right",
  neckWidth = 34,
  durationMs = 420,
  disabledGenie = false,
  className,
  innerClassName,
  children,
  role,
  ariaLabel,
  id,
}: GeniePopoverProps) {
  const [mounted, setMounted] = useState(open);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const applyFrame = useCallback(
    (p: number, finalSettled: boolean) => {
      const shell = shellRef.current;
      const content = contentRef.current;
      if (!shell || !content) return;

      if (finalSettled && p >= 0.999) {
        shell.style.clipPath = "";
        shell.style.opacity = "1";
        content.style.transform = "";
        content.style.filter = "";
        return;
      }

      const w = Math.max(60, shell.offsetWidth);
      const h = Math.max(40, shell.offsetHeight);
      const safeNeck = Math.min(w, neckWidth);

      let anchorStart = w - safeNeck - 4;
      if (anchorAlign === "left") anchorStart = 4;
      else if (anchorAlign === "center") anchorStart = (w - safeNeck) * 0.5;
      anchorStart = Math.max(0, Math.min(w - safeNeck, anchorStart));
      const anchorEnd = anchorStart + safeNeck;
      const anchorCenter = (anchorStart + anchorEnd) * 0.5;

      if (disabledGenie) {
        shell.style.clipPath = "";
        shell.style.opacity = String(clamp01(p));
        const scale = lerp(0.96, 1, p);
        const ty = (direction === "down" ? -6 : 6) * (1 - p);
        content.style.transformOrigin = `${anchorCenter.toFixed(1)}px ${direction === "down" ? "0px" : `${h}px`}`;
        content.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        return;
      }

      const u = clamp01(1 - p);
      const slide = smoothstep(0.14, 1.0, u);
      const pinch = smoothstep(0, 0.46, u);

      shell.style.clipPath = buildGenieClipPath(
        w,
        h,
        anchorStart,
        anchorEnd,
        direction,
        p
      );
      shell.style.opacity = String(clamp01(p * 3.2));

      const originY = direction === "down" ? 0 : h;
      const pullY = (direction === "down" ? -1 : 1) * slide * h * 0.34;
      const sx = lerp(1, Math.max(0.22, safeNeck / w), pinch * 0.82);
      const sy = lerp(1, 0.24, slide);

      content.style.transformOrigin = `${anchorCenter.toFixed(1)}px ${originY}px`;
      content.style.transform = `translate3d(0, ${pullY.toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    },
    [anchorAlign, direction, disabledGenie, neckWidth]
  );

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (open) {
      const mountRaf = window.requestAnimationFrame(() => {
        setMounted(true);
      });

      if (reduced) {
        progressRef.current = 1;
        const r = window.requestAnimationFrame(() => applyFrame(1, true));
        return () => {
          window.cancelAnimationFrame(mountRaf);
          window.cancelAnimationFrame(r);
        };
      }

      const fromP = progressRef.current;
      applyFrame(fromP, false);
      const start = performance.now();
      const effectiveDur = Math.max(120, durationMs * (1 - fromP * 0.5));

      const tick = (now: number) => {
        const raw = clamp01((now - start) / effectiveDur);
        const eased = 1 - Math.pow(1 - raw, 3);
        const p = lerp(fromP, 1, eased);
        progressRef.current = p;
        applyFrame(p, raw >= 1);
        if (raw < 1) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
        }
      };

      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = window.requestAnimationFrame(tick);
      return () => {
        window.cancelAnimationFrame(mountRaf);
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      };
    }

    // Closing
    if (!mounted) return;

    if (reduced) {
      progressRef.current = 0;
      const hideRaf = window.requestAnimationFrame(() => setMounted(false));
      return () => window.cancelAnimationFrame(hideRaf);
    }

    const fromP = progressRef.current;
    const start = performance.now();
    const closeDur = Math.max(120, durationMs * 0.86 * Math.max(0.35, fromP));

    const tick = (now: number) => {
      const raw = clamp01((now - start) / closeDur);
      const eased =
        raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      const p = lerp(fromP, 0, eased);
      progressRef.current = p;
      applyFrame(p, false);
      if (raw < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setMounted(false);
      }
    };

    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [open, mounted, durationMs, applyFrame]);

  if (!mounted && !open) return null;

  return (
    <div
      id={id}
      ref={shellRef}
      role={role}
      aria-label={ariaLabel}
      className={cn(
        "will-change-[clip-path,opacity]",
        !open && "pointer-events-none",
        className
      )}
    >
      <div ref={contentRef} className={cn("will-change-transform", innerClassName)}>
        {children}
      </div>
    </div>
  );
}

export default GeniePopover;
