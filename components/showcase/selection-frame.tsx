"use client";

import { useState } from "react";
import FigmaFrame from "@/components/ui/figma-frame";
import SegmentedTabs from "@/components/ui/segmented-tabs";

type Accent = "neutral" | "figma";

const ACCENTS: readonly { id: Accent; label: string }[] = [
  { id: "neutral", label: "Neutral" },
  { id: "figma", label: "Figma" },
];

/**
 * Design-tool selection overlay: hairline box, corner crosshairs, anchor
 * handles, a radius callout and a live W × H ruler that stagger in on hover.
 * Drop <FigmaFrame /> inside any `group relative` element.
 */
export function SelectionFrameDemo({ compact = false }: { compact?: boolean }) {
  const [accent, setAccent] = useState<Accent>("neutral");
  const [pinned, setPinned] = useState(false);
  const [hot, setHot] = useState<string | null>(compact ? "button" : null);
  // Each target reveals its own frame from state, so a parent `.group` card can't light them all.
  const target = (id: string) => ({
    onPointerEnter: () => setHot(id),
    onPointerLeave: () => setHot(compact ? "button" : null),
    onFocus: () => setHot(id),
    onBlur: () => setHot(compact ? "button" : null),
  });

  return (
    <div className="flex w-full flex-col items-center gap-6 py-4">
      {!compact && (
        <div className="flex items-center gap-2">
          <SegmentedTabs options={ACCENTS} value={accent} onChange={setAccent} ariaLabel="Frame accent" />
          <button
            type="button"
            aria-pressed={pinned}
            onClick={() => setPinned((p) => !p)}
            className={`bevel-btn cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium ${pinned ? "text-zinc-950 dark:text-zinc-50" : "text-zinc-500"}`}
          >
            {pinned ? "Pinned" : "Pin frames"}
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-10 pt-3 pb-4">
        {compact ? (
          <span
            {...target("button")}
            className="relative inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-b from-white to-zinc-100 px-4 py-2 text-[13px] font-medium text-zinc-950 shadow-[inset_0_1px_0_white,0_1px_2px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.06)] dark:from-zinc-50 dark:to-zinc-200"
          >
            <FigmaFrame radiusLabel="R 10" showDimensions accent={accent} visible={pinned || hot === "button"} />
            Browse components
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M6 3.5L10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        ) : (
          <a
            href="#components"
            {...target("button")}
            className="relative inline-flex items-center gap-2 rounded-[10px] bg-gradient-to-b from-white to-zinc-100 px-4 py-2 text-[13px] font-medium text-zinc-950 shadow-[inset_0_1px_0_white,0_1px_2px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.06)] dark:from-zinc-50 dark:to-zinc-200"
          >
            <FigmaFrame radiusLabel="R 10" showDimensions accent={accent} visible={pinned || hot === "button"} />
            Browse components
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M6 3.5L10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        )}

        <div {...target("card")} tabIndex={0} className="bevel-frame-outer relative rounded-[14px] p-1 outline-none">
          <FigmaFrame radiusLabel="R 14" showDimensions accent={accent} visible={pinned || hot === "card"} />
          <div className="bevel-frame-inner flex w-[150px] items-center gap-2.5 rounded-[10px] p-2.5">
            <span className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-zinc-300 to-zinc-500 dark:from-zinc-600 dark:to-zinc-800" />
            <span className="min-w-0 space-y-1.5">
              <span className="block h-2 w-16 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              <span className="block h-2 w-10 rounded-full bg-zinc-200 dark:bg-zinc-800" />
            </span>
          </div>
        </div>

        <span {...target("icon")} tabIndex={0} className="relative grid h-11 w-11 place-items-center rounded-full bg-zinc-950 text-white outline-none dark:bg-white dark:text-zinc-950">
          <FigmaFrame radiusLabel="R 22" compact accent={accent} visible={pinned || hot === "icon"} />
          <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
      </div>

      {!compact && <span className="text-[11px] text-zinc-500">Hover any element to select it</span>}
    </div>
  );
}
