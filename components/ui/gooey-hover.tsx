"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import FigmaFrame from "./figma-frame";

export interface GooeyHoverItemProps {
  label: string;
  badge?: string;
  icon: React.ReactNode;
  preview: React.ReactNode;
  align?: "start" | "center" | "end";
  variant?: "pill" | "tile";
  cardWidth?: number;
  cardHeight?: number;
  defaultOpen?: boolean;
  className?: string;
}

const LIQUID_TRANSITION =
  "transform 460ms cubic-bezier(0.34, 1.38, 0.64, 1), width 460ms cubic-bezier(0.34, 1.38, 0.64, 1), height 460ms cubic-bezier(0.34, 1.38, 0.64, 1), border-radius 460ms cubic-bezier(0.34, 1.38, 0.64, 1)";

export function GooeyHoverItem({
  label,
  badge,
  icon,
  preview,
  align = "center",
  variant = "pill",
  cardWidth = 228,
  cardHeight = 128,
  defaultOpen = false,
  className,
}: GooeyHoverItemProps) {
  const rawId = useId().replace(/:/g, "");
  const filterId = `gooey-hover-${rawId}`;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [open, setOpen] = useState(defaultOpen);
  const [gooey, setGooey] = useState(defaultOpen);
  const [triggerSize, setTriggerSize] = useState(() =>
    variant === "tile" ? { w: 42, h: 42 } : { w: 108, h: 34 }
  );

  useEffect(() => {
    const el = triggerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (w > 0 && h > 0) {
        setTriggerSize({ w, h });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [variant, label]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  function setHovered(next: boolean) {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpen(next);
    if (next) {
      setGooey(true);
      return;
    }
    closeTimerRef.current = window.setTimeout(() => setGooey(false), 450);
  }

  const dropSize = 22;
  const tooltipGap = 12;
  const gutter = 32;
  const gooeyWidth = cardWidth + gutter * 2;
  const gooeyHeight = cardHeight + tooltipGap + triggerSize.h + gutter;
  const chipLeft = gooeyWidth / 2 - triggerSize.w / 2;
  const restX = gooeyWidth / 2 - dropSize / 2;
  const restY = gooeyHeight - triggerSize.h / 2 - dropSize / 2;
  const openX =
    align === "end"
      ? chipLeft + triggerSize.w - cardWidth
      : align === "start"
        ? chipLeft
        : gooeyWidth / 2 - cardWidth / 2;
  const openY = gooeyHeight - triggerSize.h - tooltipGap - cardHeight;

  const blobStyle: React.CSSProperties = open
    ? {
        width: cardWidth,
        height: cardHeight,
        borderRadius: 10,
        transform: `translate3d(${openX}px, ${openY}px, 0) scale(1)`,
        transition: LIQUID_TRANSITION,
      }
    : {
        width: dropSize,
        height: dropSize,
        borderRadius: dropSize,
        transform: `translate3d(${restX}px, ${restY}px, 0) scale(0)`,
        transition: LIQUID_TRANSITION,
      };

  const shapeRadius = variant === "tile" ? "rounded-xl" : "rounded-full";

  return (
    <div
      className={cn(
        "group/gooey relative inline-flex",
        open ? "z-30" : "z-0 hover:z-30 focus-within:z-30",
        className
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <svg aria-hidden="true" className="sr-only h-0 w-0" focusable="false">
        <defs>
          <filter
            id={filterId}
            x="-80%"
            y="-80%"
            width="260%"
            height="260%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8"
              result="goo"
            />
          </filter>
        </defs>
      </svg>

      {/* Floating Gooey Container */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 z-0 overflow-visible"
        style={{
          width: gooeyWidth,
          height: gooeyHeight,
          left: "50%",
          marginLeft: -gooeyWidth / 2,
        }}
      >
        {/* Layer 1: Metaball Silhouette Fusion */}
        <div
          className="motion-reduce:!filter-none absolute inset-0"
          style={gooey ? { filter: `url(#${filterId})` } : undefined}
        >
          <div
            className={cn(
              "absolute bg-zinc-200 transition-colors duration-300 dark:bg-zinc-800",
              open && "bg-zinc-200 dark:bg-zinc-700",
              shapeRadius
            )}
            style={{
              width: triggerSize.w,
              height: triggerSize.h,
              left: chipLeft,
              top: gooeyHeight - triggerSize.h,
            }}
          />
          <div
            className={cn(
              "motion-reduce:!transition-none absolute origin-top-left bg-zinc-200 transition-colors duration-300 dark:bg-zinc-800",
              open && "bg-zinc-200 dark:bg-zinc-700"
            )}
            style={blobStyle}
          />
        </div>

        {/* Layer 2: Unfiltered Sharp Card */}
        <div
          className={cn(
            "motion-reduce:!transition-none absolute origin-top-left overflow-hidden bg-zinc-200 p-1.5 shadow-lg transition-colors duration-300 dark:bg-zinc-800 dark:shadow-2xl",
            open && "pointer-events-auto bg-zinc-200 dark:bg-zinc-700"
          )}
          style={blobStyle}
        >
          <div className="h-full w-full overflow-hidden rounded-[6px] bg-white p-2.5 dark:bg-[#111114]">
            {preview}
          </div>
        </div>
      </div>

      {/* Hover Bridge over the 12px gap */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0",
          open ? "pointer-events-auto" : "pointer-events-none"
        )}
        style={{ bottom: triggerSize.h, height: tooltipGap }}
      />

      {/* Interactive Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        onClick={() => setHovered(!open)}
        aria-expanded={open}
        aria-label={label}
        className={cn(
          "bevel-btn relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 font-medium text-zinc-800 transition-transform duration-300 hover:scale-105 active:scale-95 dark:text-zinc-100",
          variant === "tile"
            ? "h-[42px] w-[42px] rounded-xl"
            : "h-[34px] rounded-full px-3 text-xs"
        )}
      >
        <span className="shrink-0">{icon}</span>
        {variant === "pill" && <span>{label}</span>}
        {variant === "pill" && badge && (
          <span className="rounded-full bg-zinc-950/10 px-1.5 py-0.2 font-mono text-[9px] text-zinc-700 dark:bg-white/15 dark:text-zinc-200">
            {badge}
          </span>
        )}
      </button>
    </div>
  );
}

const MINI_HEATMAP = [
  0.2, 0.45, 0.85, 0.35, 1, 0.7, 0.3, 0.55, 0.9, 0.4, 0.65, 1, 0.25, 0.75, 0.95,
  0.5, 0.35, 0.85, 0.6, 0.4, 1,
];

export function GooeyHoverDemo({
  compact = false,
  bare = false,
}: {
  compact?: boolean;
  bare?: boolean;
}) {
  const [variant, setVariant] = useState<"pill" | "tile">("pill");

  const content = (
    <div className="flex w-full flex-col items-center">
      {!compact && (
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="bevel-well inline-flex items-center gap-0.5 rounded-full p-0.5">
            {(
              [
                { id: "pill", label: "Pills" },
                { id: "tile", label: "Icon Tiles" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setVariant(opt.id)}
                className={cn(
                  "cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-colors",
                  variant === opt.id
                    ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
            Hover or click any trigger
          </span>
        </div>
      )}

      {/* Spacious vertical headroom so liquid preview never clips */}
      <div
        className={cn(
          "flex w-full flex-wrap items-center justify-center gap-4 overflow-visible",
          compact ? "pt-36 pb-2" : "pt-40 pb-4"
        )}
      >
        <GooeyHoverItem
          label="ComposeUI"
          variant={variant}
          align="start"
          icon={
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-3.5 w-3.5"
            >
              <rect
                x="2.25"
                y="2.25"
                width="11.5"
                height="11.5"
                rx="2.6"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <rect
                x="5.25"
                y="5.25"
                width="5.5"
                height="5.5"
                rx="1.2"
                fill="currentColor"
              />
            </svg>
          }
          preview={
            <div className="flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  ComposeUI Kit
                </span>
                <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[9px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                  v4.3
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[0.2, 0.55, 0.9].map((alpha, i) => (
                  <div
                    key={i}
                    className="h-9 rounded-md border border-black/[0.06] dark:border-white/[0.08]"
                    style={{
                      background: `color-mix(in srgb, var(--chart-2, #2874ff) ${Math.round(alpha * 28)}%, transparent)`,
                    }}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between font-mono text-[9px] text-zinc-500 dark:text-zinc-400">
                <span>86 components</span>
                <span>SVG + WebGL2</span>
              </div>
            </div>
          }
        />

        <GooeyHoverItem
          label="GitHub"
          variant={variant}
          align="center"
          defaultOpen={compact}
          icon={
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="h-3.5 w-3.5 fill-current"
            >
              <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
            </svg>
          }
          preview={
            <div className="flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-950 dark:text-zinc-50">
                  @subham12r
                </span>
                <span className="font-mono text-[9px] text-emerald-600 dark:text-emerald-400">
                  1,942 commits
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {MINI_HEATMAP.map((opacity, i) => (
                  <span
                    key={i}
                    className="h-3.5 w-full rounded-[2px]"
                    style={{
                      backgroundColor: `color-mix(in srgb, var(--chart-1, #19ba62) ${Math.round(opacity * 100)}%, transparent)`,
                    }}
                  />
                ))}
              </div>
              <span className="font-mono text-[9px] text-zinc-500 dark:text-zinc-400">
                52-week streak active
              </span>
            </div>
          }
        />

        <GooeyHoverItem
          label="Telemetry"
          variant={variant}
          align="end"
          icon={
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-3.5 w-3.5"
            >
              <path
                d="M2.25 11.5C4.5 11.5 5 6.5 7.5 6.5S10 9.5 11.5 8 13 3.75 13.75 3.75"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          }
          preview={
            <div className="flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-zinc-950 dark:text-zinc-50">
                  Live Insights
                </span>
                <span className="font-mono text-[9px] text-zinc-500 tabular-nums dark:text-zinc-400">
                  +24.8%
                </span>
              </div>
              <svg
                aria-hidden="true"
                viewBox="0 0 180 56"
                fill="none"
                className="h-12 w-full overflow-visible"
              >
                <path
                  d="M2 46 C 30 42, 46 28, 70 30 S 110 12, 134 18 S 162 6, 178 8"
                  stroke="var(--chart-1, #19ba62)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
              <span className="font-mono text-[9px] text-zinc-500 dark:text-zinc-400">
                Cookie-free · 30d window
              </span>
            </div>
          }
        />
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

export default GooeyHoverItem;
