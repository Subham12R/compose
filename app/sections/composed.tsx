"use client";

import Link from "next/link";
import { useState } from "react";
import FigmaFrame from "@/components/ui/figma-frame";
import GithubHeatmap from "@/components/ui/github-heatmap";
import { GooeyHoverDemo } from "@/components/ui/gooey-hover";
import { ArrowRightIcon } from "@/components/ui/icons";
import InsightsBlock from "@/components/ui/insights-block";
import { LiquidGlassDemo } from "@/components/ui/liquid-glass";
import { BlurSweepLogosDemo } from "@/components/ui/logo-cloud";
import { RollingCounterDemo } from "@/components/ui/rolling-counter";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { SignatureDemo } from "@/components/ui/signature";
import ThemeToggleControl from "@/components/ui/theme-toggle";

type ComposedFilter = "all" | "components" | "blocks";

const FILTER_OPTIONS: readonly { id: ComposedFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "components", label: "Components" },
  { id: "blocks", label: "Blocks" },
];

interface ComposedShowcaseItem {
  id: string;
  index: string;
  title: string;
  kind: "components" | "blocks";
  badge: string;
  description: string;
  href: string;
  overflowVisible?: boolean;
  stage: React.ReactNode;
}

export default function Composed() {
  const [filter, setFilter] = useState<ComposedFilter>("all");

  const items: readonly ComposedShowcaseItem[] = [
    {
      id: "liquid-glass",
      index: "01",
      title: "Liquid Glass",
      kind: "components",
      badge: "New",
      description:
        "Reusable optical glass surface with corner-weighted refraction, chromatic dispersion, and specular bevels.",
      href: "/components/liquid-glass",
      stage: <LiquidGlassDemo />,
    },
    {
      id: "rolling-counter",
      index: "02",
      title: "Rolling Counter",
      kind: "components",
      badge: "New",
      description:
        "Tactile odometer stepper with vertical digit slot transitions and press-and-hold repeat.",
      href: "/components/rolling-counter",
      stage: <RollingCounterDemo bare />,
    },
    {
      id: "gooey-hover",
      index: "03",
      title: "Gooey Hover",
      kind: "components",
      badge: "New",
      description:
        "Two-layer SVG metaball liquid spring tooltip fusing trigger pills into sharp preview cards.",
      href: "/components/gooey-hover",
      overflowVisible: true,
      stage: <GooeyHoverDemo bare />,
    },
    {
      id: "logo-cloud",
      index: "04",
      title: "Blur Sweep Logos",
      kind: "blocks",
      badge: "New",
      description:
        "Social-proof partner strip over a faded dot matrix with staggered left-to-right blur sweep.",
      href: "/components/logo-cloud",
      stage: <BlurSweepLogosDemo bare />,
    },
    {
      id: "github-heatmap",
      index: "05",
      title: "GitHub Heatmap",
      kind: "blocks",
      badge: "New",
      description:
        "52-week contribution matrix with gooey liquid hover tooltip, glow lights, and twinkle mode.",
      href: "/components/github-heatmap",
      overflowVisible: true,
      stage: <GithubHeatmap bare />,
    },
    {
      id: "insights-block",
      index: "06",
      title: "Insights Block",
      kind: "blocks",
      badge: "New",
      description:
        "Cookie-free analytics summary paired with a monotonic cubic dual-series scrubbing chart.",
      href: "/components/insights-block",
      stage: <InsightsBlock bare />,
    },
    {
      id: "signature",
      index: "07",
      title: "Signature",
      kind: "components",
      badge: "New",
      description:
        "Dual-pass calligraphy SVG reveal combining nib outline drawing with stroke-masked ink fill.",
      href: "/components/signature",
      stage: <SignatureDemo bare />,
    },
    {
      id: "theme-toggle",
      index: "08",
      title: "Theme Toggle",
      kind: "components",
      badge: "Premium",
      description:
        "View Transitions API switcher with 7 selectable geometric reveal effects.",
      href: "/components/theme-toggle",
      stage: (
        <div className="flex min-h-[120px] flex-col items-center justify-center gap-2.5 py-2">
          <ThemeToggleControl align="left" />
          <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
            Click Effect to preview View Transitions
          </span>
        </div>
      ),
    },
  ];

  const visibleItems =
    filter === "all" ? items : items.filter((item) => item.kind === filter);

  return (
    <section
      id="composed"
      className="w-full scroll-mt-24 px-4 py-10 sm:px-0"
    >
      <div className="mx-auto max-w-4xl px-0 sm:px-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Composed
              </h2>
              <span className="bevel-pill rounded-full px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
                premium
              </span>
            </div>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Signature components and multi-part blocks crafted in ComposeUI.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <SegmentedTabs
              options={FILTER_OPTIONS}
              value={filter}
              onChange={setFilter}
              ariaLabel="Filter composed showcase"
            />
            <Link
              href="/blocks"
              className="hidden shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-medium text-zinc-600 underline decoration-zinc-400/80 decoration-dotted underline-offset-[4px] transition-colors hover:text-zinc-950 sm:inline-flex dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <span>All blocks</span>
              <ArrowRightIcon className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="mt-6 space-y-5">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="group relative rounded-[14px] border border-black/[0.06] bg-white/75 p-4 backdrop-blur-md transition-[border-color,box-shadow] duration-250 hover:border-black/[0.11] hover:shadow-[0_10px_28px_-14px_rgba(0,0,0,0.12)] dark:border-white/[0.08] dark:bg-zinc-900/65 dark:hover:border-white/[0.14]"
            >
              <FigmaFrame radiusLabel="R 14" showDimensions />

              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                    {item.index}
                  </span>
                  <h3 className="text-[13px] font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
                    {item.title}
                  </h3>
                  <span className="bevel-pill rounded-full px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wide text-zinc-700 uppercase dark:text-zinc-200">
                    {item.badge}
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {item.description}
                  </span>
                </div>

                <Link
                  href={item.href}
                  className="shrink-0 cursor-pointer text-[11px] font-medium text-zinc-600 underline decoration-zinc-400/80 decoration-dotted underline-offset-[4px] transition-colors duration-200 hover:text-zinc-950 hover:decoration-zinc-950 dark:text-zinc-400 dark:decoration-zinc-500/80 dark:hover:text-zinc-50 dark:hover:decoration-zinc-100"
                >
                  Discover more
                </Link>
              </div>

              <div
                className={`ai-stage mt-3.5 rounded-[10px] p-4 sm:p-6 ${
                  item.overflowVisible ? "overflow-visible" : ""
                }`}
              >
                {item.stage}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
