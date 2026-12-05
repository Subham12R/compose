import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  HairlineCubeDemo,
  HairlineMacbookDemo,
  HairlineMusicPodDemo,
  HairlinePhoneDemo,
} from "@/components/showcase/device-mockups";
import {
  AirpodsMockupDemo,
  DuoMockupDemo,
  IphoneMockupDemo,
  MacbookMockupDemo,
  SamsungMockupDemo,
  TabletMockupDemo,
} from "@/components/showcase/mockups-3d";
import {
  BrowserFrameDemo,
  IpadFrameDemo,
  IphoneFrameDemo,
  MacbookFrameDemo,
  TerminalFrameDemo,
} from "@/components/showcase/flat-mockups";
import FigmaFrame from "@/components/ui/figma-frame";
import { ArrowRightIcon } from "@/components/ui/icons";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Device Mockups",
  description:
    "CSS device mockups for React: flat MacBook, iPhone, iPad, browser and terminal frames, hairline and filled MacBook, phone, music pod and cube, plus realistic tablet, MacBook, iPhone, Samsung, dual-screen and AirPods.",
  path: "/components/showcase",
  keywords: ["device mockup", "CSS 3D mockup", "iPhone mockup React", "MacBook mockup", "hairline illustration"],
});

interface MockupCard {
  slug: string;
  title: string;
  description: string;
  preview: ReactNode;
  wide?: boolean;
}

const FLAT: readonly MockupCard[] = [
  { slug: "macbook-frame", title: "MacBook", description: "Front-on MacBook Pro: notch, thin bezel, aluminium base. Pass a screenshot or children.", preview: <MacbookFrameDemo />, wide: true },
  { slug: "iphone-frame", title: "iPhone", description: "Titanium rim, dynamic island, status bar and home indicator.", preview: <IphoneFrameDemo /> },
  { slug: "ipad-frame", title: "iPad", description: "Uniform bezel in portrait or landscape.", preview: <IpadFrameDemo /> },
  { slug: "browser-frame", title: "Browser", description: "Single toolbar, wide address bar, inset page. Solid or glass, light or dark.", preview: <BrowserFrameDemo />, wide: true },
  { slug: "terminal-frame", title: "Terminal", description: "Monospace window with prompt lines; the demo types a CLI session.", preview: <TerminalFrameDemo />, wide: true },
];

const REALISTIC: readonly MockupCard[] = [
  { slug: "macbook-mockup", title: "MacBook", description: "Aluminium deck, backlit keys and a lid that springs open on a blank display.", preview: <MacbookMockupDemo />, wide: true },
  { slug: "iphone-mockup", title: "iPhone", description: "Titanium frame, dynamic island and full-width camera plateau. Click to flip.", preview: <IphoneMockupDemo /> },
  { slug: "samsung-mockup", title: "Samsung phone", description: "Flat frame, punch-hole display and floating camera rings.", preview: <SamsungMockupDemo /> },
  { slug: "tablet-mockup", title: "Tablet", description: "Thin-bezel tablet that spins to portrait on click.", preview: <TabletMockupDemo /> },
  { slug: "airpods-mockup", title: "AirPods", description: "The lid hinges back, buds pop out and battery pills rise.", preview: <AirpodsMockupDemo /> },
  { slug: "duo-mockup", title: "Foldable phone", description: "Seamless book-style fold with cover screen and camera bar: closed, back, peek, book, flat, tent and laptop.", preview: <DuoMockupDemo />, wide: true },
];

const HAIRLINE: readonly MockupCard[] = [
  { slug: "hairline-macbook", title: "Hairline MacBook", description: "Line-art laptop with hairline and filled styles.", preview: <HairlineMacbookDemo /> },
  { slug: "hairline-phone", title: "Hairline Phone", description: "Wakes on hover, flips on click.", preview: <HairlinePhoneDemo /> },
  { slug: "hairline-music-pod", title: "Hairline Music Pod", description: "Spin the click wheel to scroll, press the center to play.", preview: <HairlineMusicPodDemo /> },
  { slug: "hairline-cube", title: "Hairline Cube", description: "Reshape, subdivide and spin a wireframe cuboid.", preview: <HairlineCubeDemo /> },
];

function Card({ card }: { card: MockupCard }) {
  return (
    <article className={`bevel-frame-outer bevel-frame-interactive group relative min-w-0 rounded-[12px] p-1 ${card.wide ? "sm:col-span-2" : ""}`}>
      <FigmaFrame radiusLabel="R 12" showDimensions />
      <div className="bevel-frame-inner flex h-full flex-col justify-between rounded-[8px] p-3.5">
        <div className="bevel-well flex min-h-28 items-center justify-center overflow-hidden rounded-[8px] px-4 py-6">
          {card.preview}
        </div>
        <div className="mt-3.5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[13px] font-medium tracking-tight text-zinc-950 dark:text-zinc-50">{card.title}</h3>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{card.description}</p>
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
  );
}

function Group({ index, label, count, cards }: { index: string; label: string; count: string; cards: readonly MockupCard[] }) {
  return (
    <section className="mt-12">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">{index}</span>
        <span className="h-px w-6 bg-zinc-300 dark:bg-zinc-700" />
        <span className="font-mono text-[11px] tracking-wide text-zinc-500 uppercase dark:text-zinc-400">{label}</span>
        <span className="bevel-pill rounded-full px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">{count}</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <Card key={card.slug} card={card} />
        ))}
      </div>
    </section>
  );
}

export default function MockupsShowcasePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-12 pb-20 sm:pt-16">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="bevel-pill rounded-full px-2.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
              15 mockups
            </span>
            <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">pure css · no deps</span>
          </div>
          <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[34px] dark:text-zinc-50">
            Device Mockups
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Flat device frames for your screenshots, plus realistic 3D devices and hairline line-art mockups that tilt, open, flip and fold.
          </p>
        </div>
        <Link
          href="/components"
          className="bevel-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
        >
          <span>All components</span>
          <ArrowRightIcon className="h-3 w-3" />
        </Link>
      </header>

      <Group index="01" label="Flat frames" count="5" cards={FLAT} />
      <Group index="02" label="Realistic 3D" count="6" cards={REALISTIC} />
      <Group index="03" label="Hairline & filled" count="4" cards={HAIRLINE} />
    </div>
  );
}
