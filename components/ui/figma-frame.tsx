"use client";

import { useEffect, useRef } from "react";

interface FigmaFrameProps {
  radiusLabel?: string;
  showDimensions?: boolean;
  compact?: boolean;
}

export default function FigmaFrame({
  radiusLabel,
  showDimensions = false,
  compact = false,
}: FigmaFrameProps) {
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

  const handleSize = compact ? "h-[4px] w-[4px]" : "h-[5px] w-[5px]";
  const handleOffset = compact ? "2px" : "2.5px";

  const crosshairClass =
    "bg-zinc-500/40 dark:bg-zinc-400/40 opacity-0 scale-50 transition-all delay-0 duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:delay-[95ms] group-hover:duration-300 group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none";
  const handleClass =
    "border border-zinc-600 bg-white dark:border-zinc-300 dark:bg-zinc-950 opacity-0 scale-0 transition-all delay-0 duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:delay-[145ms] group-hover:duration-300 group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none";

  return (
    <span
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none absolute -inset-[2px] z-20 scale-[0.975] opacity-0 transition-all delay-0 duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:opacity-100 group-hover:delay-[40ms] group-hover:duration-300 motion-reduce:transition-none"
    >
      {/* Bounding box hairline */}
      <span className="absolute inset-0 border border-zinc-500/45 dark:border-zinc-400/45" />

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
        <span className="absolute -top-[15px] right-0 translate-y-1.5 rounded-[2px] bg-zinc-800 px-1 py-[1px] font-mono text-[8px] leading-none font-medium text-zinc-50 opacity-0 shadow-xs transition-all delay-0 duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-[210ms] group-hover:duration-300 motion-reduce:transition-none dark:bg-zinc-200 dark:text-zinc-950">
          {radiusLabel}
        </span>
      )}

      {/* Optional live W × H measurement ruler */}
      {showDimensions && (
        <span className="absolute right-0 -bottom-[14px] left-0 flex items-center justify-center">
          <span className="relative h-px w-full origin-center scale-x-0 bg-zinc-500/70 opacity-0 transition-all delay-0 duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-hover:opacity-100 group-hover:delay-[180ms] group-hover:duration-[350ms] motion-reduce:transition-none dark:bg-zinc-400/70">
            <span className="absolute -top-[2px] left-0 h-[5px] w-px bg-zinc-600 dark:bg-zinc-300" />
            <span className="absolute -top-[2px] right-0 h-[5px] w-px bg-zinc-600 dark:bg-zinc-300" />
          </span>
          <span
            ref={dimRef}
            className="absolute scale-90 rounded-[2px] bg-zinc-800 px-1 py-[1px] font-mono text-[8px] leading-none font-medium whitespace-nowrap text-zinc-50 opacity-0 shadow-xs transition-all delay-0 duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:opacity-100 group-hover:delay-[250ms] group-hover:duration-300 motion-reduce:transition-none dark:bg-zinc-200 dark:text-zinc-950"
          />
        </span>
      )}
    </span>
  );
}
