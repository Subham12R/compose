"use client";

import { useState } from "react";

export interface TraceStep {
  text: string;
  meta?: string;
}

export function ThinkingTrace({
  summary,
  items,
  defaultOpen = true,
}: {
  summary: string;
  items: readonly TraceStep[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="w-full max-w-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex cursor-pointer items-center gap-2 text-xs font-medium"
      >
        <span className="ai-shimmer-text">{summary}</span>
      </button>
      {open && (
        <ul className="mt-3 ml-1.5 space-y-2 border-l border-zinc-200 pl-4 dark:border-zinc-800">
          {items.map((item, idx) => (
            <li key={idx} className="ai-fade-up text-xs">
              {item.text}{item.meta && <small className="ml-2">{item.meta}</small>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export { ThinkingDemo } from "@/components/showcase/ai-native-demos";
