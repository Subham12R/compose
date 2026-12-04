"use client";

import { useState } from "react";
import SegmentedTabs from "@/components/ui/segmented-tabs";

type SegmentMode = "design" | "code" | "motion";

const segmentedOptions: readonly { id: SegmentMode; label: string }[] = [
  { id: "design", label: "Design" },
  { id: "code", label: "Code" },
  { id: "motion", label: "Motion" },
];

const statusCycle = [
  {
    label: "Operational",
    dotClass: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.55)]",
  },
  {
    label: "Syncing",
    dotClass: "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.55)]",
  },
  {
    label: "Idle",
    dotClass: "bg-zinc-400 dark:bg-zinc-500",
  },
] as const;

export function ButtonDemo() {
  const [clicks, setClicks] = useState(0);

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setClicks((c) => c + 1)}
          className="bevel-btn-primary cursor-pointer rounded-[9px] px-3 py-1.5 text-xs font-medium"
        >
          Trigger
        </button>
        <button
          type="button"
          onClick={() => setClicks(0)}
          className="bevel-btn cursor-pointer rounded-[9px] px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200"
        >
          Reset
        </button>
      </div>
      <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
        clicks: {clicks}
      </span>
    </div>
  );
}

export function SwitchDemo() {
  const [isToggled, setIsToggled] = useState(true);

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={isToggled}
        aria-label="Toggle sample switch"
        onClick={() => setIsToggled((prev) => !prev)}
        style={isToggled ? { background: "var(--comp-solid)" } : undefined}
        className="bevel-well relative flex h-7 w-12 cursor-pointer items-center rounded-full p-1 transition-colors duration-200"
      >
        <span
          className={`bevel-btn block h-5 w-5 rounded-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isToggled ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
      <span className="w-6 font-mono text-[11px] text-zinc-600 dark:text-zinc-300">
        {isToggled ? "on" : "off"}
      </span>
    </div>
  );
}

export function SegmentedDemo() {
  const [segment, setSegment] = useState<SegmentMode>("design");

  return (
    <SegmentedTabs
      options={segmentedOptions}
      value={segment}
      onChange={setSegment}
      ariaLabel="Preview mode"
    />
  );
}

export function InputDemo() {
  const [query, setQuery] = useState("");

  return (
    <div className="bevel-surface flex w-full max-w-[220px] items-center gap-2 rounded-[10px] px-2.5 py-1.5">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search primitives..."
        aria-label="Sample search input"
        className="w-full bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
      />
      {query ? (
        <button
          type="button"
          onClick={() => setQuery("")}
          className="cursor-pointer font-mono text-[10px] text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          clear
        </button>
      ) : (
        <kbd className="bevel-btn motion-keycap shrink-0 rounded-[6px] px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
          ⌘K
        </kbd>
      )}
    </div>
  );
}

export function SliderDemo() {
  const [sliderVal, setSliderVal] = useState(64);

  return (
    <div className="flex w-full max-w-[210px] flex-col gap-2">
      <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
        <span>opacity</span>
        <span className="text-zinc-800 dark:text-zinc-200">{sliderVal}%</span>
      </div>
      <div className="relative flex h-6 items-center">
        <div className="bevel-well h-2.5 w-full overflow-hidden rounded-full">
          <div
            className="h-full rounded-full transition-colors duration-200"
            style={{
              width: `calc(${sliderVal}% - ${(sliderVal / 100) * 26}px + 13px)`,
              background: "var(--comp-solid)",
            }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={sliderVal}
          onChange={(e) => setSliderVal(Number(e.target.value))}
          aria-label="Sample opacity slider"
          className="peer absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
        />
        <span
          aria-hidden="true"
          className="bevel-tab-thumb pointer-events-none absolute z-10 flex h-[18px] w-[26px] items-center justify-center rounded-[6px] transition-transform duration-150 ease-out peer-hover:scale-[1.06] peer-active:scale-[0.97]"
          style={{
            left: `calc(${sliderVal}% - ${(sliderVal / 100) * 26}px)`,
          }}
        >
          <span className="h-2 w-[1.5px] rounded-full bg-zinc-400/70 dark:bg-zinc-500/70" />
        </span>
      </div>
    </div>
  );
}

export function StatusBadgeDemo() {
  const [statusIndex, setStatusIndex] = useState(0);

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() =>
          setStatusIndex((prev) => (prev + 1) % statusCycle.length)
        }
        className="bevel-pill inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
      >
        <span
          className={`h-2 w-2 rounded-full transition-colors duration-200 ${statusCycle[statusIndex].dotClass}`}
        />
        <span className="font-mono text-[11px] font-medium text-zinc-800 dark:text-zinc-200">
          {statusCycle[statusIndex].label}
        </span>
      </button>
      <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
        click to cycle
      </span>
    </div>
  );
}
