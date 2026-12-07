"use client";

import { useState } from "react";

export interface DiffChip {
  file: string;
  add?: string | null;
  del?: string | null;
}

export function ToolChips({ diffs, traces = [], defaultExpanded = true }: {
  diffs: readonly DiffChip[];
  traces?: readonly { icon: string; label: string; pill: string }[];
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [selected, setSelected] = useState<string | null>(diffs[0]?.file ?? null);

  return (
    <div className="space-y-2">
      {traces.length > 0 && <>
        <button type="button" className="bevel-btn rounded-md px-2 text-xs" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          Tool activity ({traces.length})
        </button>
        {expanded && <ul>{traces.map((trace, i) => <li key={i} className="flex gap-2 text-xs"><span>{trace.label}</span><code>{trace.pill}</code></li>)}</ul>}
      </>}
      <div className="flex flex-wrap gap-1.5">
      {diffs.map((chip) => (
        <button
          key={chip.file}
          type="button"
          aria-pressed={selected === chip.file}
          onClick={() => setSelected(chip.file)}
          className={`bevel-pill cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] ${
            selected === chip.file ? "ring-1 ring-zinc-500/40" : ""
          }`}
        >
          <span>{chip.file}</span>
          {chip.add && <span className="ml-1.5 text-emerald-600">{chip.add}</span>}
          {chip.del && <span className="ml-1 text-rose-500">{chip.del}</span>}
        </button>
      ))}
      </div>
    </div>
  );
}

export { ToolChipsDemo } from "@/components/showcase/ai-native-demos";
