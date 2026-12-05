"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useInView } from "@/lib/use-in-view";
import FigmaFrame from "./figma-frame";

interface LogoMark {
  id: string;
  label: string;
  render: () => React.ReactNode;
}

const LOGO_SETS: readonly (readonly LogoMark[])[] = [
  [
    {
      id: "github",
      label: "GitHub",
      render: () => (
        <span className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="h-5 w-5 shrink-0 fill-current"
          >
            <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
          </svg>
          <span className="text-[15px] font-semibold tracking-tight">GitHub</span>
        </span>
      ),
    },
    {
      id: "shortscut",
      label: "shortscut",
      render: () => (
        <span className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="h-5 w-5 shrink-0"
          >
            <rect
              x="1.5"
              y="1.5"
              width="17"
              height="17"
              rx="4"
              fill="currentColor"
            />
            <path
              d="M6.5 13.5 13.25 6.75M8.25 6.75h5v5"
              stroke="white"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              className="dark:stroke-zinc-950"
            />
          </svg>
          <span className="text-[15px] font-semibold tracking-tight">
            shortscut<sup className="ml-0.5 text-[9px] opacity-65">®</sup>
          </span>
        </span>
      ),
    },
    {
      id: "mobbin",
      label: "Mobbin",
      render: () => (
        <span className="inline-flex items-center text-zinc-700 dark:text-zinc-300">
          <span className="text-[17px] font-extrabold tracking-[-0.04em]">
            Mobbin
          </span>
        </span>
      ),
    },
    {
      id: "beam",
      label: "beam",
      render: () => (
        <span className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
          <span className="h-6 w-6 shrink-0 rounded-full bg-current" />
          <span className="text-[15px] font-semibold tracking-tight">beam</span>
        </span>
      ),
    },
  ],
  [
    {
      id: "vercel",
      label: "Vercel",
      render: () => (
        <span className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="h-4 w-4 shrink-0 fill-current"
          >
            <path d="M8 2 15 14H1L8 2Z" />
          </svg>
          <span className="text-[15px] font-semibold tracking-tight">Vercel</span>
        </span>
      ),
    },
    {
      id: "linear",
      label: "Linear",
      render: () => (
        <span className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="h-4 w-4 shrink-0"
          >
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M3.5 10.5 10.5 3.5M5.5 12.5 12.5 5.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          <span className="text-[15px] font-semibold tracking-tight">Linear</span>
        </span>
      ),
    },
    {
      id: "raycast",
      label: "Raycast",
      render: () => (
        <span className="inline-flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="h-4 w-4 shrink-0 fill-current"
          >
            <path d="M8 1.5 14.5 8 8 14.5 1.5 8 8 1.5Zm0 3.2L4.7 8 8 11.3 11.3 8 8 4.7Z" />
          </svg>
          <span className="text-[15px] font-semibold tracking-tight">Raycast</span>
        </span>
      ),
    },
    {
      id: "figma",
      label: "Figma",
      render: () => (
        <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="h-4 w-4 shrink-0 fill-current"
          >
            <path d="M5.5 2a2 2 0 0 0 0 4h2.5V2H5.5Zm0 4a2 2 0 0 0 0 4h2.5V6H5.5Zm0 4a2 2 0 1 0 2.5 1.94V10H5.5Zm2.5-8v4h2.5a2 2 0 1 0 0-4H8Zm2.5 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
          </svg>
          <span className="text-[15px] font-semibold tracking-tight">Figma</span>
        </span>
      ),
    },
  ],
  [
    {
      id: "stripe",
      label: "Stripe",
      render: () => (
        <span className="inline-flex items-center text-zinc-700 dark:text-zinc-300">
          <span className="text-[17px] font-bold tracking-[-0.03em]">stripe</span>
        </span>
      ),
    },
    {
      id: "supabase",
      label: "Supabase",
      render: () => (
        <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="h-4 w-4 shrink-0 fill-current"
          >
            <path d="M9.2 1.7c.4-.5 1.2-.2 1.2.4v5.2h3.4c.7 0 1.1.8.6 1.3l-7.6 5.7c-.4.5-1.2.2-1.2-.4V8.7H2.2c-.7 0-1.1-.8-.6-1.3l7.6-5.7Z" />
          </svg>
          <span className="text-[15px] font-semibold tracking-tight">Supabase</span>
        </span>
      ),
    },
    {
      id: "framer",
      label: "Framer",
      render: () => (
        <span className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="h-4 w-4 shrink-0 fill-current"
          >
            <path d="M3 2h10v4H8l5 4H3V6h5L3 2Zm0 8h5v4l-5-4Z" />
          </svg>
          <span className="text-[15px] font-semibold tracking-tight">Framer</span>
        </span>
      ),
    },
    {
      id: "cal",
      label: "Cal.com",
      render: () => (
        <span className="inline-flex items-center text-zinc-700 dark:text-zinc-300">
          <span className="font-mono text-[15px] font-bold tracking-tight">
            Cal.com
          </span>
        </span>
      ),
    },
  ],
];

export function BlurSweepLogos({
  eyebrowCount = "16,573",
  eyebrowLabel = "designers and developers at",
  intervalMs = 3400,
  compact = false,
  className,
}: {
  eyebrowCount?: string;
  eyebrowLabel?: string;
  intervalMs?: number;
  compact?: boolean;
  className?: string;
}) {
  const [activeSet, setActiveSet] = useState(0);
  const [outgoingSet, setOutgoingSet] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const clearOutRef = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(rootRef);

  const cycleTo = useCallback(
    (nextIndex: number) => {
      if (nextIndex === activeSet) return;
      if (clearOutRef.current !== null) {
        window.clearTimeout(clearOutRef.current);
      }
      setOutgoingSet(activeSet);
      setActiveSet(nextIndex);
      clearOutRef.current = window.setTimeout(() => {
        setOutgoingSet(null);
      }, 480);
    },
    [activeSet]
  );

  useEffect(() => {
    return () => {
      if (clearOutRef.current !== null) {
        window.clearTimeout(clearOutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (paused || !inView) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const id = window.setInterval(() => {
      cycleTo((activeSet + 1) % LOGO_SETS.length);
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [activeSet, intervalMs, paused, inView, cycleTo]);

  const currentLogos = LOGO_SETS[activeSet];
  const leavingLogos = outgoingSet !== null ? LOGO_SETS[outgoingSet] : null;

  return (
    <div
      ref={rootRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={cn(
        "relative flex w-full flex-col items-center justify-center overflow-hidden rounded-[14px] px-4",
        compact ? "py-7" : "py-10",
        className
      )}
    >
      {/* Subtle Elliptical Faded Dot-Matrix Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 text-zinc-400/35 dark:text-zinc-600/35"
        style={{
          backgroundImage:
            "radial-gradient(circle, currentColor 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          maskImage:
            "radial-gradient(ellipse 82% 76% at 50% 50%, black 35%, transparent 98%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 82% 76% at 50% 50%, black 35%, transparent 98%)",
        }}
      />

      <p className="relative z-10 text-center text-xs tracking-tight text-zinc-500 sm:text-[13px] dark:text-zinc-400">
        Used by{" "}
        <span className="font-medium text-zinc-900 tabular-nums dark:text-zinc-100">
          {eyebrowCount}
        </span>{" "}
        {eyebrowLabel}
      </p>

      {/* Staggered Blur-Sweeping 4-Logo Stage */}
      <div className="relative z-10 mt-6 h-12 w-full max-w-xl sm:h-10">
        {leavingLogos && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-2 items-center justify-items-center gap-x-6 gap-y-3 sm:grid-cols-4"
          >
            {leavingLogos.map((logo, i) => (
              <div
                key={`out-${outgoingSet}-${logo.id}`}
                style={{ animationDelay: `${i * 65}ms` }}
                className="logo-sweep-out flex items-center justify-center opacity-75"
              >
                {logo.render()}
              </div>
            ))}
          </div>
        )}

        <div className="relative grid h-full grid-cols-2 items-center justify-items-center gap-x-6 gap-y-3 sm:grid-cols-4">
          {currentLogos.map((logo, i) => (
            <div
              key={`in-${activeSet}-${logo.id}`}
              style={{
                animationDelay: `${leavingLogos ? i * 65 + 110 : i * 40}ms`,
              }}
              className="logo-sweep-in flex items-center justify-center opacity-80 transition-opacity duration-200 hover:opacity-100"
            >
              {logo.render()}
            </div>
          ))}
        </div>
      </div>

      {/* Pagination & Manual Sweep Controls */}
      {!compact && (
        <div className="relative z-10 mt-7 flex items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            {LOGO_SETS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Show logo group ${idx + 1}`}
                onClick={() => cycleTo(idx)}
                className={cn(
                  "h-1.5 cursor-pointer rounded-full transition-all duration-200",
                  activeSet === idx
                    ? "w-5 bg-zinc-900 dark:bg-zinc-100"
                    : "w-1.5 bg-zinc-300 hover:bg-zinc-400 dark:bg-zinc-700 dark:hover:bg-zinc-600"
                )}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => cycleTo((activeSet + 1) % LOGO_SETS.length)}
            className="bevel-pill cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
          >
            Sweep
          </button>
        </div>
      )}
    </div>
  );
}

export function BlurSweepLogosDemo({
  bare = false,
  compact = false,
}: {
  bare?: boolean;
  compact?: boolean;
}) {
  if (bare) {
    return <BlurSweepLogos compact={compact} />;
  }

  return (
    <article className="group relative rounded-[16px] border border-black/[0.06] bg-white/95 p-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-black/[0.11] hover:shadow-[0_10px_28px_-14px_rgba(0,0,0,0.1)] dark:border-white/[0.08] dark:bg-zinc-900/80 dark:hover:border-white/[0.14]">
      <FigmaFrame radiusLabel="R 16" showDimensions />
      <BlurSweepLogos compact={compact} />
    </article>
  );
}

export default BlurSweepLogos;
