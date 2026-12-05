"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "@/lib/use-in-view";

/* -------------------------------------------------------------------------- */
/*  Progress bars: linear, striped, segmented, labelled and circular          */
/*  Fills move with transform (translateX / scale), never width.              */
/* -------------------------------------------------------------------------- */

const CSS = `
@keyframes pb-shine { from { transform: translateX(-120%); } to { transform: translateX(320%); } }
@keyframes pb-stripes { from { transform: translateX(0); } to { transform: translateX(16px); } }
@keyframes pb-indeterminate { 0% { transform: translateX(-100%) scaleX(0.4); } 50% { transform: translateX(60%) scaleX(0.7); } 100% { transform: translateX(260%) scaleX(0.4); } }
@keyframes pb-done { 0% { transform: scale(1); } 40% { transform: scale(1.04, 1.25); } 100% { transform: scale(1); } }
@keyframes pb-pop { from { opacity: 0; transform: scale(0.4); } }
@media (prefers-reduced-motion: reduce) {
  .pb-root, .pb-root * { animation: none !important; transition-duration: 0ms !important; }
}
`;

function ProgressStyles() {
  return (
    <style href="compose-progress-bars" precedence="default">
      {CSS}
    </style>
  );
}

const clamp = (v: number) => Math.min(100, Math.max(0, v));

const TRACK =
  "relative overflow-hidden rounded-full bg-zinc-200/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.1),0_1px_0_white] dark:bg-white/[0.07] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.55),0_1px_0_rgba(255,255,255,0.04)]";
const FILL =
  "bg-gradient-to-b from-zinc-600 to-zinc-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] dark:from-white dark:to-zinc-300 dark:shadow-[inset_0_1px_0_white]";
const EASE = "cubic-bezier(.22,1,.36,1)";

/** Tweens a number toward `target` for rolling percentage labels. */
export function useTweened(target: number, ms = 700) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      const e = 1 - Math.pow(1 - p, 3);
      const next = a + (target - a) * e;
      from.current = next;
      setV(next);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

export interface ProgressBarProps {
  value: number;
  variant?: "linear" | "striped" | "indeterminate";
  size?: "sm" | "md" | "lg";
  /** Moving highlight across the fill. */
  shine?: boolean;
  label?: string;
  showValue?: boolean;
  className?: string;
}

const HEIGHTS = { sm: "h-1.5", md: "h-2.5", lg: "h-3.5" } as const;

export function ProgressBar({
  value,
  variant = "linear",
  size = "md",
  shine = true,
  label,
  showValue = true,
  className = "",
}: ProgressBarProps) {
  const v = clamp(value);
  const shown = useTweened(v);
  const done = v >= 100;
  const indeterminate = variant === "indeterminate";

  return (
    <div className={`pb-root w-full ${className}`}>
      <ProgressStyles />
      {(label || showValue) && (
        <div className="mb-2 flex items-baseline justify-between gap-3 text-[12.5px]">
          {label && <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">{label}</span>}
          {showValue && !indeterminate && (
            <span className="relative tabular-nums text-zinc-500">
              <span className={`inline-block transition-[opacity,transform] duration-300 ${done ? "-translate-y-1 opacity-0" : ""}`}>
                {Math.round(shown)}%
              </span>
              <span
                aria-hidden={!done}
                className={`absolute right-0 top-0 inline-flex items-center gap-1 font-medium text-emerald-600 transition-[opacity,transform] duration-300 dark:text-emerald-400 ${done ? "" : "translate-y-1 opacity-0"}`}
              >
                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.5 6.3 5 8.6l4.5-5" />
                </svg>
                Done
              </span>
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={indeterminate ? undefined : Math.round(v)}
        className={`${TRACK} ${HEIGHTS[size]}`}
        style={done ? { animation: "pb-done 520ms ease-out" } : undefined}
      >
        {indeterminate ? (
          <span
            className={`absolute inset-y-0 left-0 w-1/2 rounded-full ${FILL}`}
            style={{ animation: "pb-indeterminate 1.5s cubic-bezier(.45,0,.4,1) infinite", transformOrigin: "left" }}
          />
        ) : (
          <span
            className={`absolute inset-0 overflow-hidden rounded-full ${FILL}`}
            style={{ transform: `translateX(${v - 100}%)`, transition: `transform 700ms ${EASE}` }}
          >
            {variant === "striped" && (
              <span
                aria-hidden="true"
                className="absolute inset-y-0 -left-4 right-0 [--pb-stripe:rgba(255,255,255,0.2)] dark:[--pb-stripe:rgba(0,0,0,0.13)]"
                style={{
                  backgroundImage:
                    "linear-gradient(45deg, var(--pb-stripe) 25%, transparent 25%, transparent 50%, var(--pb-stripe) 50%, var(--pb-stripe) 75%, transparent 75%, transparent)",
                  backgroundSize: "16px 16px",
                  animation: "pb-stripes 700ms linear infinite",
                }}
              />
            )}
            {shine && !done && variant !== "striped" && (
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent dark:via-white/80"
                style={{ animation: "pb-shine 1.8s cubic-bezier(.4,0,.2,1) infinite" }}
              />
            )}
          </span>
        )}
      </div>
    </div>
  );
}

/* --------------------------- segmented blocks ---------------------------- */

export function SegmentedProgress({
  value,
  segments = 16,
  label,
  detail,
  className = "",
}: {
  value: number;
  segments?: number;
  label?: string;
  detail?: string;
  className?: string;
}) {
  const filled = Math.round((clamp(value) / 100) * segments);
  return (
    <div className={`pb-root w-full ${className}`}>
      <ProgressStyles />
      {(label || detail) && (
        <div className="mb-2 flex items-baseline justify-between gap-3 text-[12.5px]">
          <span className="truncate font-medium text-zinc-800 dark:text-zinc-200">{label}</span>
          <span className="tabular-nums text-zinc-500">{detail}</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
        className="flex h-5 gap-[3px]"
      >
        {Array.from({ length: segments }, (_, i) => {
          const on = i < filled;
          return (
            <span key={i} className={`relative flex-1 overflow-hidden rounded-[3px] ${TRACK.replace("rounded-full", "")}`}>
              <span
                className={`absolute inset-0 rounded-[3px] ${FILL}`}
                style={{
                  opacity: on ? 1 : 0,
                  transform: on ? "scaleY(1)" : "scaleY(0.3)",
                  transition: `opacity 260ms ease, transform 420ms ${on ? "cubic-bezier(.3,1.6,.5,1)" : "ease"}`,
                  transitionDelay: `${on ? i * 28 : (segments - i) * 12}ms`,
                }}
              />
            </span>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------- value-tooltip bar ---------------------------- */

export function TooltipProgress({ value, label, className = "" }: { value: number; label?: string; className?: string }) {
  const v = clamp(value);
  const shown = useTweened(v);
  return (
    <div className={`pb-root w-full pt-8 ${className}`}>
      <ProgressStyles />
      <div className="relative">
        <div
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(v)}
          className={`${TRACK} h-2`}
        >
          <span
            className={`absolute inset-0 rounded-full ${FILL}`}
            style={{ transform: `translateX(${v - 100}%)`, transition: `transform 700ms ${EASE}` }}
          />
        </div>
        {/* Full-width rider: its right edge sits on the fill's leading edge. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ transform: `translateX(${v - 100}%)`, transition: `transform 700ms ${EASE}` }}
        >
          <span className="absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 translate-x-1/2 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.25),0_0_0_1px_rgba(0,0,0,0.06),inset_0_-1px_0_rgba(0,0,0,0.06)] dark:bg-zinc-100" />
          <span className="absolute bottom-[calc(100%+12px)] right-0 translate-x-1/2 rounded-[7px] bg-zinc-900 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white shadow-[0_2px_6px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.15)] dark:bg-white dark:text-zinc-900 dark:shadow-[inset_0_1px_0_white]">
            {Math.round(shown)}%
            <span className="absolute left-1/2 top-full h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-inherit" />
          </span>
        </span>
      </div>
      {label && <p className="mt-2.5 text-[12px] text-zinc-500">{label}</p>}
    </div>
  );
}

/* --------------------------------- ring ----------------------------------- */

export function ProgressRing({
  value,
  size = 64,
  stroke = 6,
  label,
  className = "",
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  className?: string;
}) {
  const v = clamp(value);
  const shown = useTweened(v);
  const r = (size - stroke) / 2;
  const done = v >= 100;
  return (
    <div className={`pb-root inline-flex flex-col items-center gap-2 ${className}`}>
      <ProgressStyles />
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(v)}
        className="relative grid place-items-center rounded-full bg-white/60 shadow-[inset_0_1px_2px_rgba(0,0,0,0.06),0_1px_0_white] dark:bg-white/[0.02] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-zinc-200 dark:stroke-white/[0.08]" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100"
            className={`transition-colors duration-500 ${done ? "stroke-emerald-500 dark:stroke-emerald-400" : "stroke-zinc-900 dark:stroke-zinc-100"}`}
            style={{ strokeDashoffset: 100 - v, transition: `stroke-dashoffset 800ms ${EASE}, stroke 400ms ease` }}
          />
        </svg>
        <span className="relative text-[12.5px] font-semibold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-100">
          {done ? (
            <svg key="done" viewBox="0 0 16 16" className="h-4 w-4 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "pb-pop 420ms cubic-bezier(.3,1.6,.5,1) both" }} aria-hidden="true">
              <path d="M3.5 8.4 6.6 11.3 12.5 5" />
            </svg>
          ) : (
            `${Math.round(shown)}%`
          )}
        </span>
      </div>
      {label && <span className="text-[11.5px] font-medium text-zinc-500">{label}</span>}
    </div>
  );
}

/* --------------------------------- demo ----------------------------------- */

type Sim = { upload: number; build: number; storage: number; tip: number; rings: [number, number, number] };

const START: Sim = { upload: 8, build: 4, storage: 12, tip: 18, rings: [12, 30, 6] };

const step = (v: number, max: number) => Math.min(100, v + Math.random() * max);

export function ProgressBarsDemo({ compact = false }: { compact?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef);
  const [sim, setSim] = useState<Sim>(START);

  useEffect(() => {
    if (!inView) return;
    const id = window.setInterval(() => {
      setSim((s) => {
        const all = [s.upload, s.build, s.storage, s.tip, ...s.rings];
        // Hold a beat at 100%, then restart the run.
        if (all.every((x) => x >= 100)) return START;
        return {
          upload: step(s.upload, 16),
          build: step(s.build, 11),
          storage: step(s.storage, 13),
          tip: step(s.tip, 14),
          rings: [step(s.rings[0], 15), step(s.rings[1], 9), step(s.rings[2], 20)],
        };
      });
    }, 900);
    return () => window.clearInterval(id);
  }, [inView]);

  return (
    <div ref={rootRef} className="flex w-full max-w-[420px] flex-col gap-6 py-4">
      <ProgressBar value={sim.upload} label="Uploading assets" />
      <ProgressBar value={sim.build} label="Building project" variant="striped" size="lg" />
      {!compact && (
        <>
          <SegmentedProgress
            value={sim.storage}
            label="Storage"
            detail={`${((sim.storage / 100) * 10).toFixed(1)} / 10 GB`}
          />
          <TooltipProgress value={sim.tip} label="Onboarding checklist" />
          <ProgressBar value={0} label="Syncing" variant="indeterminate" size="sm" />
        </>
      )}
      <div className="flex items-start justify-around pt-1">
        <ProgressRing value={sim.rings[0]} label="CPU" />
        <ProgressRing value={sim.rings[1]} label="Memory" />
        <ProgressRing value={sim.rings[2]} label="Disk" />
      </div>
    </div>
  );
}
