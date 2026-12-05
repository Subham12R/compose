import Link from "next/link";
import type { ReactNode } from "react";
import {
  AirpodsMockupDemo,
  DuoMockupDemo,
  IphoneMockupDemo,
  MacbookMockupDemo,
} from "@/components/showcase/mockups-3d";
import FigmaFrame from "@/components/ui/figma-frame";
import SectionHeader from "./section-header";

interface PreviewCard {
  slug: string;
  title: string;
  hint: string;
  stage: ReactNode;
  wide?: boolean;
}

const CARDS: readonly PreviewCard[] = [
  { slug: "macbook-mockup", title: "MacBook", hint: "Click to close the lid", stage: <MacbookMockupDemo compact />, wide: true },
  { slug: "airpods-mockup", title: "AirPods", hint: "Click to close the case", stage: <AirpodsMockupDemo compact /> },
  { slug: "iphone-mockup", title: "iPhone", hint: "Click to flip", stage: <IphoneMockupDemo compact /> },
  { slug: "duo-mockup", title: "Foldable phone", hint: "Pick a fold or click to cycle", stage: <DuoMockupDemo />, wide: true },
];

export default function Mockups() {
  return (
    <section id="mockups" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12">
      <SectionHeader
        index="04"
        eyebrow="Mockups"
        count="10 interactive"
        title="Devices that move"
        description="Realistic CSS 3D devices and hairline line-art mockups that tilt, open, flip and fold. No images, no WebGL."
        href="/components/showcase"
        cta="Explore all mockups"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {CARDS.map((card) => (
          <article
            key={card.slug}
            className={`bevel-frame-outer bevel-frame-interactive group relative min-w-0 rounded-[12px] p-1 ${card.wide ? "sm:col-span-2" : ""}`}
          >
            <FigmaFrame radiusLabel="R 12" showDimensions />
            <div className="bevel-frame-inner flex h-full flex-col justify-between rounded-[8px] p-3">
              <div className="bevel-well flex min-h-[260px] flex-1 items-center justify-center overflow-hidden rounded-[8px] px-3 py-5">
                {card.stage}
              </div>
              <div className="mt-3 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-[13px] font-medium tracking-tight text-zinc-950 dark:text-zinc-50">{card.title}</h3>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{card.hint}</p>
                </div>
                <Link
                  href={`/components/${card.slug}`}
                  className="shrink-0 text-[11px] font-medium text-zinc-600 underline decoration-zinc-400/80 decoration-dotted underline-offset-[4px] transition-colors duration-200 hover:text-zinc-950 hover:decoration-zinc-950 dark:text-zinc-400 dark:decoration-zinc-500/80 dark:hover:text-zinc-50 dark:hover:decoration-zinc-100"
                >
                  Code
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
