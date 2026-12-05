"use client";

import { useEffect, useRef } from "react";

interface FigmaFrameProps {
  radiusLabel?: string;
  showDimensions?: boolean;
  compact?: boolean;
  alwaysVisible?: boolean;
  accent?: "neutral" | "figma";
  /**
   * Drive the reveal from state instead of `group-hover`. Use it when the frame
   * sits inside another `.group` (nested groups would all light up at once).
   */
  visible?: boolean;
}

export default function FigmaFrame({
  radiusLabel,
  showDimensions = false,
  compact = false,
  alwaysVisible = false,
  accent = "neutral",
  visible,
}: FigmaFrameProps) {
  const controlled = visible !== undefined;
  const ease = "transition-all ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
  // Controlled reveal: same stagger as the hover version, keyed off `visible`.
  const reveal = (on: string, off: string, delay: string) =>
    visible ? `${ease} duration-300 ${delay} ${on}` : `${ease} duration-150 delay-0 ${off}`;
  const overlayRef = useRef<HTMLSpanElement | null>(null);
  const dimRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!showDimensions) return;
    const parent = overlayRef.current?.parentElement;
    const dimEl = dimRef.current;
    if (!parent || !dimEl) return;

    const update = () => {
      const rect = parent.getBoundingClientRect();
      dimEl.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [showDimensions]);

  const tickV = compact ? "h-1 w-px" : "h-1.5 w-px";
  const tickH = compact ? "h-px w-1" : "h-px w-1.5";
  const tickOffsetV = compact ? "-top-1" : "-top-1.5";
  const tickOffsetB = compact ? "-bottom-1" : "-bottom-1.5";
  const tickOffsetL = compact ? "-left-1" : "-left-1.5";
  const tickOffsetR = compact ? "-right-1" : "-right-1.5";

  const handleSize = compact ? "h-[4px] w-[4px]" : "h-[6px] w-[6px]";
  const handleOffset = compact ? "2px" : "3px";

  const isFigmaAccent = accent === "figma";

  const borderColorClass = isFigmaAccent
    ? "border-[#0d99ff]/80"
    : "border-zinc-500/45 dark:border-zinc-400/45";

  const crosshairBgClass = isFigmaAccent
    ? "bg-[#0d99ff]/55"
    : "bg-zinc-500/40 dark:bg-zinc-400/40";

  const handleColorClass = isFigmaAccent
    ? "border-[#0d99ff] bg-white"
    : "border-zinc-600 bg-white dark:border-zinc-300 dark:bg-zinc-950";

  const badgeColorClass = isFigmaAccent
    ? "bg-[#0d99ff] text-white"
    : "bg-zinc-800 text-zinc-50 dark:bg-zinc-200 dark:text-zinc-950";

  const rulerColorClass = isFigmaAccent
    ? "bg-[#0d99ff]/70"
    : "bg-zinc-500/70 dark:bg-zinc-400/70";

  const rulerCapClass = isFigmaAccent
    ? "bg-[#0d99ff]"
    : "bg-zinc-600 dark:bg-zinc-300";

  const crosshairClass = alwaysVisible
    ? `${crosshairBgClass} opacity-100 scale-100`
    : controlled
      ? `${crosshairBgClass} ${reveal("scale-100 opacity-100", "scale-50 opacity-0", "delay-[95ms]")}`
      : `${crosshairBgClass} opacity-0 scale-50 transition-all delay-0 duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:delay-[95ms] group-hover:duration-300 group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none`;

  const handleClass = alwaysVisible
    ? `border ${handleColorClass} opacity-100 scale-100`
    : controlled
      ? `border ${handleColorClass} ${reveal("scale-100 opacity-100", "scale-0 opacity-0", "delay-[145ms]")}`
      : `border ${handleColorClass} opacity-0 scale-0 transition-all delay-0 duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:delay-[145ms] group-hover:duration-300 group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none`;

  const containerVisibilityClass = alwaysVisible
    ? "scale-100 opacity-100"
    : controlled
      ? reveal("scale-100 opacity-100", "scale-[0.975] opacity-0", "delay-[40ms]")
      : "scale-[0.975] opacity-0 transition-all delay-0 duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:opacity-100 group-hover:delay-[40ms] group-hover:duration-300 motion-reduce:transition-none";

  return (
    <span
      ref={overlayRef}
      aria-hidden="true"
      className={`pointer-events-none absolute -inset-[2px] z-20 ${containerVisibilityClass}`}
    >
      {/* Bounding box hairline */}
      <span className={`absolute inset-0 border ${borderColorClass}`} />

      {/* Corner extension crosshairs */}
      <span
        className={`absolute ${tickOffsetV} left-0 ${tickV} ${crosshairClass}`}
      />
      <span
        className={`absolute top-0 ${tickOffsetL} ${tickH} ${crosshairClass}`}
      />
      <span
        className={`absolute ${tickOffsetV} right-0 ${tickV} ${crosshairClass}`}
      />
      <span
        className={`absolute top-0 ${tickOffsetR} ${tickH} ${crosshairClass}`}
      />
      <span
        className={`absolute ${tickOffsetB} left-0 ${tickV} ${crosshairClass}`}
      />
      <span
        className={`absolute bottom-0 ${tickOffsetL} ${tickH} ${crosshairClass}`}
      />
      <span
        className={`absolute right-0 ${tickOffsetB} ${tickV} ${crosshairClass}`}
      />
      <span
        className={`absolute ${tickOffsetR} bottom-0 ${tickH} ${crosshairClass}`}
      />

      {/* 4 corner anchor handles */}
      <span
        style={{ top: `-${handleOffset}`, left: `-${handleOffset}` }}
        className={`absolute ${handleSize} ${handleClass}`}
      />
      <span
        style={{ top: `-${handleOffset}`, right: `-${handleOffset}` }}
        className={`absolute ${handleSize} ${handleClass}`}
      />
      <span
        style={{ bottom: `-${handleOffset}`, left: `-${handleOffset}` }}
        className={`absolute ${handleSize} ${handleClass}`}
      />
      <span
        style={{ right: `-${handleOffset}`, bottom: `-${handleOffset}` }}
        className={`absolute ${handleSize} ${handleClass}`}
      />

      {/* Optional corner-radius callout */}
      {radiusLabel && (
        <span
          className={`absolute -top-[16px] right-0 rounded-[2px] px-1 py-[1px] font-mono text-[8px] leading-none font-medium shadow-xs ${badgeColorClass} ${
            alwaysVisible
              ? "translate-y-0 opacity-100"
              : controlled
                ? reveal("translate-y-0 opacity-100", "translate-y-1.5 opacity-0", "delay-[210ms]")
                : "translate-y-1.5 opacity-0 transition-all delay-0 duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-[210ms] group-hover:duration-300 motion-reduce:transition-none"
          }`}
        >
          {radiusLabel}
        </span>
      )}

      {/* Optional live W × H measurement ruler */}
      {showDimensions && (
        <span className="absolute right-0 -bottom-[15px] left-0 flex items-center justify-center">
          <span
            className={`relative h-px w-full origin-center ${rulerColorClass} ${
              alwaysVisible
                ? "scale-x-100 opacity-100"
                : controlled
                  ? reveal("scale-x-100 opacity-100", "scale-x-0 opacity-0", "delay-[180ms]")
                  : "scale-x-0 opacity-0 transition-all delay-0 duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-hover:opacity-100 group-hover:delay-[180ms] group-hover:duration-[350ms] motion-reduce:transition-none"
            }`}
          >
            <span className={`absolute -top-[2px] left-0 h-[5px] w-px ${rulerCapClass}`} />
            <span className={`absolute -top-[2px] right-0 h-[5px] w-px ${rulerCapClass}`} />
          </span>
          <span
            ref={dimRef}
            className={`absolute rounded-[2px] px-1.5 py-[1.5px] font-mono text-[8px] leading-none font-medium whitespace-nowrap shadow-xs ${badgeColorClass} ${
              alwaysVisible
                ? "scale-100 opacity-100"
                : controlled
                  ? reveal("scale-100 opacity-100", "scale-90 opacity-0", "delay-[250ms]")
                  : "scale-90 opacity-0 transition-all delay-0 duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:opacity-100 group-hover:delay-[250ms] group-hover:duration-300 motion-reduce:transition-none"
            }`}
          />
        </span>
      )}
    </span>
  );
}
