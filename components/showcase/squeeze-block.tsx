"use client";

import { SqueezeCarousel, type SqueezeSlide } from "@/components/ui/carousel-squeeze";
import ButtonWithIconDemo from "@/components/ui/button-witn-icon";

const mark = (text: string) => <span className="text-sm font-medium tracking-tight text-white">{text}</span>;

/** Unsplash photos (free to use under the Unsplash licence). */
export const SQUEEZE_SLIDES: SqueezeSlide[] = [
  {
    id: "grid",
    title: "A layout engine that respects the fold.",
    description: "Every section shares one max width, so pages line up edge to edge on any screen.",
    action: "Read the notes",
    overlay: mark("Layout"),
    image: "/photos/sebastian-schuster-qT5bUfsDLlU.webp",
    imageAlt: "Light and shadow on stepped stone walls",
    background: "linear-gradient(135deg,#1e293b,#64748b)",
  },
  {
    id: "studio",
    title: "Bevels that feel pressed, not painted.",
    description: "Layered highlights, inner shadows and grain give every surface a little weight.",
    action: "See the system",
    overlay: mark("Studio"),
    image: "/photos/guanghao-zhang-QNN8GbNt8Js.webp",
    imageAlt: "Red autumn leaves above a brick entrance",
    background: "linear-gradient(135deg,#78716c,#e7e5e4)",
  },
  {
    id: "edge",
    title: "WebGL where it earns its place.",
    description: "The AI orb and image carousel run on tiny shaders and fall back to CSS when the GPU says no.",
    action: "Open the orb",
    overlay: mark("Shaders"),
    image: "/photos/wenhao-ruan-dKZoz23ftsY.webp",
    imageAlt: "Blurred city lights reflected on a wet street",
    background: "linear-gradient(135deg,#064e3b,#10b981)",
  },
  {
    id: "release",
    title: "Thirty new primitives this month.",
    description: "Buttons, inputs, calendars, tables and text effects, all with motion built in.",
    action: "Browse components",
    href: "/components",
    overlay: mark("Release"),
    image: "/photos/zongnan-bao-ixwL75KmH8o.webp",
    imageAlt: "An orange mountain peak reflected in water",
    background: "linear-gradient(135deg,#1e3a8a,#93c5fd)",
  },
  {
    id: "night",
    title: "Dark mode that was designed, not inverted.",
    description: "Every token has a hand-tuned dark value, down to the bevel glow.",
    action: "Toggle the theme",
    overlay: mark("Themes"),
    image: "/photos/sebastian-schuster-qT5bUfsDLlU.webp",
    imageAlt: "Light and shadow on stepped stone walls",
    background: "linear-gradient(135deg,#0f172a,#4c1d95)",
  },
  {
    id: "team",
    title: "Built in the open with the people who use it.",
    description: "Copy the source, open an issue, or wire it to your agent over MCP.",
    action: "Connect your agent",
    href: "/docs",
    overlay: mark("Community"),
    image: "/photos/georgi-kalaydzhiev-J3svhA-UmcM.webp",
    imageAlt: "A street market viewed from above",
    background: "linear-gradient(135deg,#7c2d12,#fdba74)",
  },
];

/** Block: a "what we shipped" header with the shadcn icon button, over the squeeze carousel. */
export function SqueezeCarouselBlock({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-zinc-500 uppercase">Changelog</p>
          <h3 className="mt-1 text-[24px] leading-none font-semibold tracking-[-0.025em] text-zinc-950 dark:text-zinc-50">What we shipped</h3>
        </div>
        {!compact && <ButtonWithIconDemo />}
      </div>
      <SqueezeCarousel
        slides={SQUEEZE_SLIDES}
        label="What we shipped"
        height={compact ? 220 : 300}
        gap={14}
        slatGap={6}
        slatWidth={8}
        radius={10}
        duration={1000}
        hoverGrow
        autoplay
        interval={5500}
        controls={!compact}
      />
    </div>
  );
}
