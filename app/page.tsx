import Link from "next/link";
import { LiquidPayPreview } from "@/components/showcase/liquid-pay-preview";
import { GlassControls } from "@/components/ui/glass-controls";
import AiNative from "./sections/ai-native";
import Charts from "./sections/blocks";
import BlocksShowcase from "./sections/composed";
import Explore from "./sections/explore";
import Faq from "./sections/faq";
import Hero from "./sections/hero";
import LiveStrip from "./sections/live-strip";
import Manual from "./sections/manual";
import Mockups from "./sections/mockups";
import Sponsors from "./sections/sponsors";
import Testimonials from "./sections/testimonials";

export default function Home() {
  return (
    <>
      <Hero />
      <LiveStrip />
      {/* 01 Components · 02 AI-Native · 03 Charts · 04 Mockups · 05 Blocks · 06 Get started */}
      <Explore />
      <section id="crafted" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12">
        <h2 className="mb-6 font-serif text-3xl tracking-tight sm:text-4xl">Crafted.</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <article className="flat-card rounded-2xl p-3">
            <div className="flat-well grid min-h-56 place-items-center rounded-xl">
              <LiquidPayPreview />
            </div>
            <Link href="/components/liquid-pay-button" className="mt-3 inline-block text-sm font-medium hover:underline">Swipe to Pay</Link>
          </article>
          <article className="flat-card rounded-2xl p-3">
            <div className="flat-well grid min-h-56 place-items-center rounded-xl">
              <GlassControls />
            </div>
            <Link href="/components/glass-controls" className="mt-3 inline-block text-sm font-medium hover:underline">Glass Controls</Link>
          </article>
        </div>
      </section>
      <AiNative />
      <Charts />
      <Mockups />
      <BlocksShowcase />
      <Manual />
      <Sponsors />
      <Testimonials />
      <Faq />
    </>
  );
}
