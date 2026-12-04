"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ButtonDemo,
  InputDemo,
  SegmentedDemo,
  SliderDemo,
  StatusBadgeDemo,
  SwitchDemo,
} from "@/components/showcase/explore-demos";
import FigmaFrame from "@/components/ui/figma-frame";
import SegmentedTabs from "@/components/ui/segmented-tabs";

type Category = "all" | "controls" | "inputs" | "feedback";

const filterTabs: readonly { id: Category; label: string }[] = [
  { id: "all", label: "All" },
  { id: "controls", label: "Controls" },
  { id: "inputs", label: "Inputs" },
  { id: "feedback", label: "Feedback" },
];

export default function Explore() {
  const [category, setCategory] = useState<Category>("all");

  const cards = [
    {
      slug: "button",
      title: "Button",
      category: "controls" as const,
      description: "Tactile primary & secondary beveled triggers.",
      preview: <ButtonDemo />,
    },
    {
      slug: "switch",
      title: "Switch",
      category: "controls" as const,
      description: "Accessible binary toggle with sculpted thumb.",
      preview: <SwitchDemo />,
    },
    {
      slug: "segmented-control",
      title: "Segmented",
      category: "controls" as const,
      description: "Recessed rail with smoothly sliding beveled thumb.",
      preview: <SegmentedDemo />,
    },
    {
      slug: "input",
      title: "Input",
      category: "inputs" as const,
      description: "Recessed text field with inline keycap hint.",
      preview: <InputDemo />,
    },
    {
      slug: "slider",
      title: "Slider",
      category: "inputs" as const,
      description: "Smooth range track with live mono readout.",
      preview: <SliderDemo />,
    },
    {
      slug: "badge",
      title: "Status Badge",
      category: "feedback" as const,
      description: "Click to cycle live tactile pill states.",
      preview: <StatusBadgeDemo />,
    },
  ];

  const visibleCards =
    category === "all"
      ? cards
      : cards.filter((card) => card.category === category);

  return (
    <section
      id="components"
      className="w-full scroll-mt-24 px-4 py-10 sm:px-0"
    >
      <div className="mx-auto max-w-4xl px-0 sm:px-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              Explore
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Basic interactive primitives crafted with premium touch.
            </p>
          </div>

          <SegmentedTabs
            options={filterTabs}
            value={category}
            onChange={setCategory}
            ariaLabel="Filter components"
            className="self-start sm:self-auto"
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {visibleCards.map((card) => (
            <article
              key={card.slug}
              className="bevel-frame-outer bevel-frame-interactive group relative rounded-[12px] p-1"
            >
              <FigmaFrame radiusLabel="R 12" showDimensions />
              <div className="bevel-frame-inner flex h-full flex-col justify-between rounded-[8px] p-3.5">
                <div className="bevel-well flex h-28 items-center justify-center rounded-[8px] px-4">
                  {card.preview}
                </div>

                <div className="mt-3.5 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[13px] font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
                        {card.title}
                      </h3>
                      <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                        {card.category}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {card.description}
                    </p>
                  </div>

                  <Link
                    href={`/components/${card.slug}`}
                    className="shrink-0 cursor-pointer text-[11px] font-medium text-zinc-600 underline decoration-zinc-400/80 decoration-dotted underline-offset-[4px] transition-colors duration-200 hover:text-zinc-950 hover:decoration-zinc-950 dark:text-zinc-400 dark:decoration-zinc-500/80 dark:hover:text-zinc-50 dark:hover:decoration-zinc-100"
                  >
                    Discover more
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
