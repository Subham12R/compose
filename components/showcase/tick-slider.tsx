"use client";

import { useRef, useState } from "react";
import {
  Slider,
  SliderControl,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@ui-sdk/react/slider";
import { tactile } from "@/lib/tactile-sound";

const TICK_IDS = Array.from({ length: 36 }, (_, i) => `tick-${i}`);

export function TickSlider({
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 1,
  label = "Value",
}: {
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [dragging, setDragging] = useState(false);
  const lastTickIdx = useRef(-1);

  const fraction = max > min ? (value - min) / (max - min) : 0;
  const litCount = Math.round(fraction * TICK_IDS.length);

  return (
    <Slider
      value={value}
      min={min}
      max={max}
      step={step}
      onValueChange={(next) => {
        const numeric = Array.isArray(next) ? next[0] : next;
        setValue(numeric);
        const nextFrac = max > min ? (numeric - min) / (max - min) : 0;
        const tickIdx = Math.round(nextFrac * TICK_IDS.length);
        if (tickIdx !== lastTickIdx.current) {
          lastTickIdx.current = tickIdx;
          tactile.tick(nextFrac, 28);
        }
      }}
      className="!flex !flex-row w-full max-w-[300px] items-center gap-3.5 select-none"
    >
      <SliderControl
        onPointerDown={() => setDragging(true)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className="relative flex flex-1 cursor-pointer touch-none items-center py-2.5"
      >
        <SliderTrack className="relative flex h-5 w-full items-center justify-between !border-0 !bg-transparent !p-0 !shadow-none has-[:focus-visible]:rounded-[6px] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-zinc-400 has-[:focus-visible]:ring-offset-4 has-[:focus-visible]:ring-offset-background">
          {TICK_IDS.map((id, i) => {
            const isLit = i < litCount;
            const isHead = dragging && i === Math.max(0, litCount - 1);
            return (
              <span
                key={id}
                aria-hidden="true"
                className={`h-4 w-[2.5px] rounded-full transition-[background-color,transform] duration-160 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isLit
                    ? "bg-zinc-950 dark:bg-zinc-50"
                    : "bg-zinc-300 dark:bg-zinc-700"
                } ${isHead ? "scale-y-[1.22]" : "scale-y-100"}`}
              />
            );
          })}
          <SliderThumb
            aria-label={label}
            className="!h-6 !w-3 !border-0 !bg-transparent !opacity-0 !shadow-none outline-none"
          />
        </SliderTrack>
      </SliderControl>

      <SliderValue className="w-8 shrink-0 text-right font-sans text-sm font-medium text-zinc-700 tabular-nums dark:text-zinc-300" />
    </Slider>
  );
}
