"use client";

export function SquircleSlider({
  label = "opacity",
  value,
  onChange,
  min = 0,
  max = 100,
}: {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}) {
  const pct = ((value - min) / (max - min || 1)) * 100;

  return (
    <div className="flex w-full max-w-[220px] flex-col gap-2">
      <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="relative flex h-6 items-center">
        <div className="bevel-well h-2.5 w-full overflow-hidden rounded-full">
          <div
            className="h-full rounded-full bg-zinc-800 dark:bg-zinc-200"
            style={{ width: `calc(${pct}% - ${(pct / 100) * 26}px + 13px)` }}
          />
        </div>
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="peer absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
        />
        <span
          aria-hidden="true"
          className="bevel-tab-thumb pointer-events-none absolute z-10 flex h-[18px] w-[26px] items-center justify-center rounded-[6px] transition-transform duration-150 peer-hover:scale-[1.06]"
          style={{ left: `calc(${pct}% - ${(pct / 100) * 26}px)` }}
        >
          <span className="h-2 w-[1.5px] rounded-full bg-zinc-400/70" />
        </span>
      </div>
    </div>
  );
}

export { SliderDemo } from "@/components/showcase/explore-demos";
