"use client";

import { useEffect, useState } from "react";

import { LOADER_FRAMES } from "@/components/showcase/ai-native-demos";

export type LoaderPattern = "drive" | "dots" | "orbit" | "surfer";

export function LoadingState({
  label = "Churning",
  pattern = "drive",
  showElapsed = true,
}: {
  label?: string;
  pattern?: LoaderPattern;
  showElapsed?: boolean;
}) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 120);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="inline-flex items-center gap-3" role="status">
      <div className="grid h-4 w-4 grid-cols-3 gap-[2px]" data-pattern={pattern}>
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="rounded-[1px] bg-current" style={{ opacity: LOADER_FRAMES[pattern][tick % LOADER_FRAMES[pattern].length].includes(i) ? 1 : 0.2 }} />
        ))}
      </div>
      <span className="ai-shimmer-text text-xs font-medium">{label}</span>
      {showElapsed && (
        <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
          {(tick * 0.12).toFixed(1)}s
        </span>
      )}
    </div>
  );
}

export { LoadingStateDemo } from "@/components/showcase/ai-native-demos";
