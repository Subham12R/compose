"use client";

import { useState } from "react";
import { tactile } from "@/lib/tactile-sound";
import { cn } from "@/lib/utils";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const DEFAULT_FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "dependencies",
    question: "Do these components require external animation libraries?",
    answer:
      "No. Every primitive, chart interaction, WebGL2 refraction pass, gooey SVG filter, and calligraphy draw animation uses native React, Web APIs, inline SVG, and CSS transitions so your bundle stays light.",
  },
  {
    id: "copy-paste",
    question: "How do I add a component into my Next.js or React app?",
    answer:
      "Open any component in the Studio Workbench, adjust its Fill, Stroke, and Color tokens live, then switch to Code or install via the CLI command directly into your project.",
  },
  {
    id: "liquid-glass",
    question: "How does the Liquid Glass edge refraction work?",
    answer:
      "LiquidGlass computes a Snell's-law signed-distance displacement map per component radius and applies 3-channel RGB displacement plus angled specular rim catchlights over a saturated frost layer.",
  },
  {
    id: "customization",
    question: "Can I customize colors without changing page backgrounds?",
    answer:
      "Yes. Component accents flow through scoped CSS tokens (--comp-accent, --comp-solid, --chart-1..5), so switching presets recolors buttons, active controls, heatmaps, and chart strokes independently of light or dark fills.",
  },
  {
    id: "license",
    question: "Can I use ComposeUI components in commercial projects?",
    answer:
      "Yes — all primitives, charts, and blocks are free to copy, modify, and ship across personal and commercial applications.",
  },
];

export function FaqAccordion({
  items = DEFAULT_FAQ_ITEMS,
  bare = false,
}: {
  items?: readonly FaqItem[];
  bare?: boolean;
}) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  const list = (
    <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const buttonId = `faq-btn-${item.id}`;

        return (
          <div key={item.id} className="py-3.5 first:pt-1 last:pb-1">
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => {
                if (isOpen) tactile.off();
                else tactile.pop();
                setOpenId(isOpen ? null : item.id);
              }}
              className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
            >
              <span className="text-[13px] font-medium tracking-tight text-zinc-900 sm:text-sm dark:text-zinc-100">
                {item.question}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "bevel-btn flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-zinc-600 transition-transform duration-320 ease-[cubic-bezier(0.34,1.45,0.64,1)] dark:text-zinc-300",
                  isOpen && "rotate-45"
                )}
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  className="h-3 w-3"
                >
                  <path
                    d="M8 3.5v9M3.5 8h9"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <p className="pt-2.5 pr-8 text-xs leading-relaxed text-zinc-600 sm:text-[13px] dark:text-zinc-400">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  if (bare) {
    return list;
  }

  return (
    <div className="flat-card group relative rounded-[16px]">
      <div className="rounded-[16px] p-4 sm:p-5">{list}</div>
    </div>
  );
}

export default FaqAccordion;
