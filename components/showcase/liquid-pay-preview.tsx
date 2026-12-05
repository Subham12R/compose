"use client";

import { useState } from "react";
import { LiquidPayButton } from "@/components/ui/liquid-pay-button";

export function LiquidPayPreview({ compact = false }: { compact?: boolean }) {
  const [attempt, setAttempt] = useState(0);

  return (
    <div className="relative grid min-h-32 w-full place-items-center">
      <div key={attempt} className="peer w-full" ref={(node) => {
        if (attempt > 0) node?.querySelector("button")?.focus({ preventScroll: true });
      }}>
        <LiquidPayButton className="min-h-0" soundSrc={compact ? undefined : "/pay.mp3"} />
      </div>
      <button type="button" onClick={() => setAttempt(attempt + 1)}
        className="absolute top-[calc(50%+2rem)] hidden rounded px-2 py-1 text-xs text-zinc-600 underline-offset-4 hover:underline peer-has-[button[aria-disabled=true][aria-busy=false]]:block dark:text-zinc-400">
        Reset
      </button>
    </div>
  );
}
