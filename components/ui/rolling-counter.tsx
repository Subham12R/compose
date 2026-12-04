"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import FigmaFrame from "./figma-frame";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export function RollingNumber({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const chars = String(value).split("");

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center font-sans font-semibold tracking-tight tabular-nums select-none",
        className
      )}
      aria-live="polite"
    >
      {chars.map((char, idx) => {
        if (char === "-") {
          return (
            <span
              key={`sign-${chars.length - idx}`}
              className="inline-block px-[0.5px]"
            >
              -
            </span>
          );
        }

        const digit = Number(char);
        const colKey = `pos-${chars.length - idx}`;

        return (
          <span
            key={colKey}
            aria-hidden="true"
            className="relative inline-block h-[1.18em] w-[0.64em] overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)",
            }}
          >
            <span
              className="flex flex-col items-center transition-transform duration-350 ease-[cubic-bezier(0.22,1.15,0.36,1)] motion-reduce:transition-none"
              style={{
                transform: `translate3d(0, -${digit * 10}%, 0)`,
              }}
            >
              {DIGITS.map((d) => (
                <span
                  key={d}
                  className="flex h-[1.18em] items-center justify-center leading-none"
                >
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
      <span className="sr-only">{value}</span>
    </span>
  );
}

export interface RollingCounterProps {
  value?: number;
  defaultValue?: number;
  onChange?: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
}

export function RollingCounter({
  value,
  defaultValue = 100,
  onChange,
  min = 0,
  max = 9999,
  step = 1,
  className,
}: RollingCounterProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;

  const holdTimeoutRef = useRef<number | null>(null);
  const holdIntervalRef = useRef<number | null>(null);
  const countRef = useRef(current);

  useEffect(() => {
    countRef.current = current;
  }, [current]);

  function stopHold() {
    if (holdTimeoutRef.current !== null) {
      window.clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current !== null) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  }

  useEffect(() => stopHold, []);

  function commit(nextRaw: number) {
    const clamped = Math.max(min, Math.min(max, nextRaw));
    countRef.current = clamped;
    if (value === undefined) {
      setInternal(clamped);
    }
    onChange?.(clamped);
  }

  function startHold(delta: number) {
    stopHold();
    commit(countRef.current + delta);
    holdTimeoutRef.current = window.setTimeout(() => {
      holdIntervalRef.current = window.setInterval(() => {
        commit(countRef.current + delta);
      }, 75);
    }, 340);
  }

  const atMin = current <= min;
  const atMax = current >= max;

  return (
    <div
      role="group"
      aria-label="Rolling counter"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowRight") {
          e.preventDefault();
          commit(current + step);
        } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
          e.preventDefault();
          commit(current - step);
        }
      }}
      className={cn(
        "bevel-frame-outer inline-flex items-center rounded-[22px] p-1 focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:outline-none",
        className
      )}
    >
      <div className="bevel-well flex items-center gap-1.5 rounded-[18px] p-1.5">
        <button
          type="button"
          disabled={atMin}
          onPointerDown={() => startHold(-step)}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              commit(current - step);
            }
          }}
          aria-label="Decrease value"
          className="bevel-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-[13px] text-zinc-700 transition-transform duration-150 hover:scale-[1.03] active:scale-[0.94] disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-200"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="h-3.5 w-3.5"
          >
            <path
              d="M3.5 8h9"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <div
          className="flex min-w-[82px] items-center justify-center px-2 text-[26px] leading-none"
          style={{ color: "var(--comp-solid, currentColor)" }}
        >
          <RollingNumber
            value={current}
            className="text-zinc-950 dark:text-zinc-50"
          />
        </div>

        <button
          type="button"
          disabled={atMax}
          onPointerDown={() => startHold(step)}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              commit(current + step);
            }
          }}
          aria-label="Increase value"
          className="bevel-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-[13px] text-zinc-700 transition-transform duration-150 hover:scale-[1.03] active:scale-[0.94] disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-200"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="h-3.5 w-3.5"
          >
            <path
              d="M8 3.5v9M3.5 8h9"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

export function RollingCounterDemo({
  bare = false,
  compact = false,
}: {
  bare?: boolean;
  compact?: boolean;
}) {
  const [count, setCount] = useState(100);
  const presets = [42, 100, 256, 999];

  const content = (
    <div className="flex w-full flex-col items-center justify-center gap-4 py-2">
      <RollingCounter value={count} onChange={setCount} />

      {!compact && (
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            onClick={() => setCount((c) => Math.max(0, c - 10))}
            className="bevel-pill cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
          >
            -10
          </button>
          <button
            type="button"
            onClick={() => setCount((c) => Math.min(9999, c + 10))}
            className="bevel-pill cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
          >
            +10
          </button>
          <button
            type="button"
            onClick={() => {
              const next = presets[(presets.indexOf(count) + 1) % presets.length];
              setCount(next);
            }}
            className="bevel-pill cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
          >
            Jump
          </button>
          <button
            type="button"
            onClick={() => setCount(100)}
            className="bevel-pill cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
          >
            Reset
          </button>
        </div>
      )}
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

export default RollingCounter;
