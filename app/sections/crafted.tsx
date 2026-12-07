import Link from "next/link";
import { Book3DDemo } from "@/components/showcase/books";
import { CreditCard } from "@/components/showcase/credit-card";
import {
  EmojiReactor,
  ImageCompare,
  ThermalHeatmap,
} from "@/components/showcase/crafted-widgets";
import { LiquidPayPreview } from "@/components/showcase/liquid-pay-preview";
import { LiveOrbDemo } from "@/components/showcase/live-orb";
import { MusicPlayerDemo } from "@/components/showcase/music-player";
import { NotificationPillDemo } from "@/components/showcase/notification-pill";
import { WalletDemo } from "@/components/showcase/wallet";
import { GlassControls } from "@/components/ui/glass-controls";
import { ArrowUpRightIcon } from "@/components/ui/icons";
import GalleryPreview from "./gallery-preview";
import SectionHeader from "./section-header";

function CraftedCard({
  title,
  href,
  children,
}: {
  title: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <article className="flat-card group relative flex h-full flex-col justify-between rounded-[16px] p-4">
      <header className="mb-3 flex items-baseline justify-between gap-2 px-1">
        <h3 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {title}
        </h3>
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-xs text-zinc-500 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <span>Inspect</span>
          <ArrowUpRightIcon className="h-3 w-3" />
        </Link>
      </header>
      <div className="flat-well flex min-h-60 flex-1 items-center justify-center overflow-hidden rounded-[10px] p-4">
        {children}
      </div>
    </article>
  );
}

export default function Crafted() {
  return (
    <section id="crafted" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12">
      <SectionHeader
        index="02"
        eyebrow="Crafted"
        title="Crafted."
        description="Signature interactive pieces built with optical glass, 3D materials, gooey physics, and tactile audio."
      />

      <GalleryPreview
        href="/components"
        label="Explore all crafted"
        fullCount={6}
        teaserCount={2}
        grid="sm:grid-cols-2"
      >
        <CraftedCard title="Wallet" href="/components/wallet">
          <WalletDemo compact />
        </CraftedCard>
        <CraftedCard title="Swipe to Pay" href="/components/liquid-pay-button">
          <LiquidPayPreview />
        </CraftedCard>
        <CraftedCard title="Live Orb" href="/components/live-orb">
          <LiveOrbDemo compact />
        </CraftedCard>
        <CraftedCard title="3D Book" href="/components/book-3d">
          <Book3DDemo compact />
        </CraftedCard>
        <CraftedCard title="Credit Card" href="/components/credit-card">
          <CreditCard compact />
        </CraftedCard>
        <CraftedCard title="Music Player" href="/components/music-player">
          <MusicPlayerDemo compact />
        </CraftedCard>
        <CraftedCard title="Glass Controls" href="/components/glass-controls">
          <GlassControls />
        </CraftedCard>
        <CraftedCard title="Notification Pill" href="/components/notification-pill">
          <NotificationPillDemo compact />
        </CraftedCard>
        <CraftedCard title="Thermal Heatmap" href="/components/thermal-heatmap">
          <ThermalHeatmap compact />
        </CraftedCard>
        <CraftedCard title="Image Compare" href="/components/image-compare">
          <ImageCompare compact />
        </CraftedCard>
        <CraftedCard title="Emoji Reactor" href="/components/emoji-reactor">
          <EmojiReactor />
        </CraftedCard>
      </GalleryPreview>
    </section>
  );
}
