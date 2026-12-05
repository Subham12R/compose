"use client";

import Link from "next/link";
import FigmaFrame from "@/components/ui/figma-frame";
import GithubHeatmap from "@/components/ui/github-heatmap";
import { GooeyHoverDemo } from "@/components/ui/gooey-hover";
import InsightsBlock from "@/components/ui/insights-block";
import { LiquidGlassDemo } from "@/components/ui/liquid-glass";
import { BlurSweepLogosDemo } from "@/components/ui/logo-cloud";
import { RollingCounterDemo } from "@/components/ui/rolling-counter";
import { SignatureDemo } from "@/components/ui/signature";
import ThemeToggleControl from "@/components/ui/theme-toggle";
import { SqueezeCarouselBlock } from "@/components/showcase/squeeze-block";
import { TestimonialSpotlight } from "@/components/showcase/motion-text-dev";
import SectionHeader from "./section-header";

type ShowcaseKind = "components" | "blocks";

interface ComposedShowcaseItem {
  id: string;
  index: string;
  title: string;
  kind: ShowcaseKind;
  badge: string;
  description: string;
  href: string;
  overflowVisible?: boolean;
  stage: React.ReactNode;
}

function getShowcaseItems(): readonly ComposedShowcaseItem[] {
  return [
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
      id: "testimonial",
      index: "00",
      title: "Testimonial Spotlight",
      kind: "blocks",
      badge: "New",
      description: "Quote that blurs word by word into the next voice, with an expanding avatar pill.",
      href: "/blocks",
      stage: <TestimonialSpotlight />,
    },
    {
      id: "squeeze-carousel",
      index: "00",
      title: "Squeeze Carousel",
      kind: "blocks",
      badge: "New",
      description:
        "Changelog row where the open panel squeezes neighbours into slats, with autoplay and an icon CTA.",
      href: "/blocks",
      stage: <SqueezeCarouselBlock />,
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

}

/** Signature showcase cards, filtered to one kind. Used by the Components and Blocks sections. */
export function ShowcaseList({ kind }: { kind: ShowcaseKind }) {
  const visibleItems = getShowcaseItems()
    .filter((item) => item.kind === kind)
    .map((item, i) => ({ ...item, index: String(i + 1).padStart(2, "0") }));

  return (
        <div className="space-y-5">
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
  );
}

export default function BlocksShowcase() {
  return (
    <section id="blocks" className="w-full scroll-mt-24 px-4 py-12 sm:px-0">
      <div className="mx-auto max-w-4xl px-0 sm:px-4">
        <SectionHeader
          index="04"
          eyebrow="Blocks"
          count="multi-part"
          title="Drop-in blocks"
          description="Larger compositions built from ComposeUI pieces: social proof, activity, analytics. Paste one in and ship a whole section."
          href="/blocks"
          cta="Explore all blocks"
        />
        <ShowcaseList kind="blocks" />
      </div>
    </section>
  );
}
