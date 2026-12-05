import { BASE_PRIMITIVES_CATALOG } from "./base-primitives-catalog";

export type ComponentCategory = "composed" | "ai-native" | "primitives" | "charts";

export interface PropDoc {
  name: string;
  type: string;
  defaultValue?: string;
  description: string;
}

export interface ComponentItem {
  slug: string;
  name: string;
  category: ComponentCategory;
  subCategory: string;
  description: string;
  isNew?: boolean;
  featured?: boolean;
  updatedAt: string;
  cliSlug: string;
  usageCode: string;
  sourceCode: string;
  props: readonly PropDoc[];
  relatedSlugs: readonly string[];
  defaultFill?: "surface" | "dark" | "light";
}

const SOT_CATALOG: readonly ComponentItem[] = [
  {
    slug: "liquid-pay-button",
    name: "Liquid Pay Button",
    category: "composed",
    subCategory: "Buttons",
    description:
      "A glass thumb pulls a green ripple along the track and snaps to a payment confirmation at 80%.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "liquid-pay-button",
    defaultFill: "surface",
    usageCode: `import { LiquidPayButton } from "@/components/ui/liquid-pay-button";

export function PaymentPreview() {
  return <LiquidPayButton />;
}`,
    sourceCode: `export { LiquidPayButton } from "@/components/ui/liquid-pay-button";`,
    props: [{
      name: "className",
      type: "string",
      defaultValue: '"min-h-64"',
      description: "Sizes the container around the button.",
    }, {
      name: "soundSrc",
      type: "string",
      description: "Optional audio URL played as the thumb snaps to confirmation.",
    }],
    relatedSlugs: ["liquid-glass", "animated-buttons"],
  },
  {
    slug: "glass-controls",
    name: "Glass Controls",
    category: "composed",
    subCategory: "Buttons",
    description: "Frosted controls with spring presses, a deploy droplet that merges while loading, branch and review panels, and searchable actions.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "glass-controls",
    usageCode: `import { GlassControls } from "@/components/ui/glass-controls";

export function ControlsPreview() {
  return <GlassControls />;
}`,
    sourceCode: `export { GlassControls } from "@/components/ui/glass-controls";`,
    props: [],
    relatedSlugs: ["liquid-pay-button", "liquid-glass", "animated-buttons"],
  },
  /* ------------------------------------------------------------------------ */
  /* COMPOSED FLAGSHIPS (4)                                                   */
  /* ------------------------------------------------------------------------ */
  {
    slug: "liquid-glass",
    name: "Liquid Glass",
    category: "composed",
    subCategory: "Surface",
    description:
      "Optical liquid glass with edge refraction, chromatic rim dispersion, and buttons that stretch under a pull and spring back on release.",
    isNew: true,
    featured: true,
    updatedAt: "December 2026",
    cliSlug: "liquid-glass",
    defaultFill: "surface",
    usageCode: `"use client";

import {
  LiquidGlass,
  LiquidGlassButton,
  LiquidGlassPill,
} from "@/components/ui/liquid-glass";

export function LiquidControls() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <LiquidGlassPill>IOR 1.52</LiquidGlassPill>
      <LiquidGlassButton size="md">Get Started</LiquidGlassButton>
      <LiquidGlass radius={16} className="px-4 py-2 text-xs text-white">
        Refractive Card
      </LiquidGlass>
    </div>
  );
}`,
    sourceCode: `"use client";

import { LiquidGlass, LiquidGlassButton, LiquidGlassPill } from "@/components/ui/liquid-glass";

export function AppleLiquidSurface() {
  return (
    <div className="relative flex flex-wrap items-center gap-3 rounded-2xl bg-gradient-to-br from-blue-600 via-violet-600 to-rose-500 p-8">
      <LiquidGlassPill>Optical Rim</LiquidGlassPill>
      <LiquidGlassButton>Liquid Action</LiquidGlassButton>
      <LiquidGlass radius={18} dispersion={0.18} frost={2} className="px-4 py-2 text-white">
        Refractive Surface
      </LiquidGlass>
    </div>
  );
}`,
    props: [
      {
        name: "radius",
        type: 'number | "full"',
        defaultValue: '"full"',
        description: "Corner radius in pixels or pill capsule geometry used for the SDF bevel map.",
      },
      {
        name: "bevel",
        type: "number",
        defaultValue: "14",
        description: "Rim width in pixels along which Snell's law optical bending occurs.",
      },
      {
        name: "refraction",
        type: "number",
        defaultValue: "1",
        description: "Intensity multiplier applied to the displacement scale.",
      },
      {
        name: "dispersion",
        type: "number",
        defaultValue: "0.14",
        description: "RGB chromatic wavelength separation along the glass bevel.",
      },
      {
        name: "frost",
        type: "number",
        defaultValue: "3",
        description: "Backdrop blur radius in pixels paired with 185% color saturation.",
      },
      {
        name: "tint",
        type: "string",
        description: "Optional accent hex color blended subtly through the glass body.",
      },
      {
        name: "pull",
        type: "boolean",
        defaultValue: "true",
        description: "Lets LiquidGlassButton stretch and follow the pointer while held.",
      },
    ],
    relatedSlugs: ["gooey-hover", "github-heatmap", "insights-block"],
  },
  {
    slug: "gooey-hover",
    name: "Gooey Hover",
    category: "composed",
    subCategory: "Motion",
    description:
      "Two-layer SVG metaball liquid spring hover preview fusing trigger pills into crisp floating cards.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "gooey-hover",
    defaultFill: "surface",
    usageCode: `"use client";

import { GooeyHoverItem } from "@/components/ui/gooey-hover";

export function GooeyTriggerRow() {
  return (
    <GooeyHoverItem
      label="ComposeUI"
      icon={<span className="h-2.5 w-2.5 rounded-full bg-current" />}
      preview={<div className="text-xs font-medium">Refined preview card</div>}
    />
  );
}`,
    sourceCode: `"use client";

import { GooeyHoverDemo } from "@/components/ui/gooey-hover";

export function GooeyShowcase() {
  return <GooeyHoverDemo />;
}`,
    props: [
      {
        name: "variant",
        type: '"pill" | "tile"',
        defaultValue: '"pill"',
        description: "Switches trigger geometry between pill chip and 42px icon tile.",
      },
      {
        name: "align",
        type: '"start" | "center" | "end"',
        defaultValue: '"center"',
        description: "Horizontal anchor of the expanded preview card relative to the trigger.",
      },
      {
        name: "cardWidth",
        type: "number",
        defaultValue: "228",
        description: "Expanded preview card width in pixels.",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        defaultValue: "false",
        description: "Keeps the metaball preview expanded initially.",
      },
    ],
    relatedSlugs: ["liquid-glass", "github-heatmap", "hover-card"],
  },
  {
    slug: "github-heatmap",
    name: "GitHub Heatmap",
    category: "composed",
    subCategory: "Activity",
    description:
      "52-week contribution matrix with gooey liquid hover tooltip, glow lights, and twinkle mode.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "github-heatmap",
    defaultFill: "surface",
    usageCode: `"use client";

import { GithubHeatmap } from "@/components/ui/github-heatmap";

export function ActivityHeatmap() {
  return <GithubHeatmap username="subham12r" />;
}`,
    sourceCode: `"use client";

import { GithubHeatmap } from "@/components/ui/github-heatmap";

export function ActivityCard() {
  return (
    <div className="mx-auto max-w-2xl">
      <GithubHeatmap username="subham12r" />
    </div>
  );
}`,
    props: [
      {
        name: "username",
        type: "string",
        defaultValue: '"subham12r"',
        description: "Handle displayed alongside total annual contribution count.",
      },
      {
        name: "bare",
        type: "boolean",
        defaultValue: "false",
        description: "Renders only the grid and controls without the outer ComposeUI frame.",
      },
      {
        name: "compact",
        type: "boolean",
        defaultValue: "false",
        description: "Uses a denser 36-week preview layout for compact directories.",
      },
    ],
    relatedSlugs: ["insights-block", "liquid-glass", "segmented-metrics"],
  },
  {
    slug: "insights-block",
    name: "Insights Block",
    category: "composed",
    subCategory: "Analytics",
    description:
      "Cookie-free analytics summary paired with a dual-series monotone spline scrubbing chart.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "insights-block",
    defaultFill: "surface",
    usageCode: `"use client";

import { InsightsBlock } from "@/components/ui/insights-block";

export function AnalyticsSection() {
  return <InsightsBlock />;
}`,
    sourceCode: `"use client";

import { InsightsBlock } from "@/components/ui/insights-block";

export function SiteTelemetry() {
  return (
    <div className="mx-auto max-w-2xl">
      <InsightsBlock />
    </div>
  );
}`,
    props: [
      {
        name: "bare",
        type: "boolean",
        defaultValue: "false",
        description: "Omits the outer card shell when embedding inside another workbench or frame.",
      },
      {
        name: "compact",
        type: "boolean",
        defaultValue: "false",
        description: "Hides series filter pills and reduces chart height for previews.",
      },
      {
        name: "href",
        type: "string",
        description: "Optional inspect link rendered in the card header.",
      },
    ],
    relatedSlugs: ["github-heatmap", "visitor-traffic", "daily-sessions"],
  },
  {
    slug: "signature",
    name: "Signature",
    category: "composed",
    subCategory: "Typography",
    description:
      "Customizable calligraphy SVG reveal combining nib outline drawing with stroke-masked ink fill across any custom text.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "signature",
    defaultFill: "surface",
    usageCode: `"use client";

import { Signature } from "@/components/ui/signature";

export function ColophonSignature() {
  return (
    <Signature
      text="Subham"
      inkMode="calligraphy"
      duration={1.25}
      strokeWidth={1.2}
      size="lg"
      inView
      once
    />
  );
}`,
    sourceCode: `"use client";

import { Signature } from "@/components/ui/signature";

export function FooterSignoff() {
  return (
    <div className="flex flex-col items-center py-6">
      <Signature text="Subham" size="md" duration={1.25} />
      <p className="mt-1 text-xs text-zinc-500">thanks for visiting.</p>
    </div>
  );
}`,
    props: [
      {
        name: "text",
        type: "string",
        defaultValue: '"Subham"',
        description: "Any custom word or name laid out cleanly using the built-in Lastoria glyph atlas.",
      },
      {
        name: "inkMode",
        type: '"calligraphy" | "outline"',
        defaultValue: '"calligraphy"',
        description: "Switches between full masked ink fill and crisp architectural nib outline.",
      },
      {
        name: "duration",
        type: "number",
        defaultValue: "1.25",
        description: "Stroke drawing duration in seconds per glyph.",
      },
      {
        name: "strokeWidth",
        type: "number",
        defaultValue: "1.2",
        description: "Non-scaling nib outline weight in pixels.",
      },
      {
        name: "inView",
        type: "boolean",
        defaultValue: "false",
        description: "Delays drawing until scrolled into viewport via IntersectionObserver.",
      },
    ],
    relatedSlugs: ["liquid-glass", "github-heatmap", "typography"],
  },
  {
    slug: "rolling-counter",
    name: "Rolling Counter",
    category: "composed",
    subCategory: "Inputs",
    description:
      "Tactile odometer stepper with vertical digit slot transitions, press-and-hold repeat, and edge-fade masking.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "rolling-counter",
    defaultFill: "dark",
    usageCode: `"use client";

import { useState } from "react";
import { RollingCounter } from "@/components/ui/rolling-counter";

export function QuantityStepper() {
  const [value, setValue] = useState(100);
  return <RollingCounter value={value} onChange={setValue} min={0} max={999} />;
}`,
    sourceCode: `"use client";

import { RollingCounter } from "@/components/ui/rolling-counter";

export function RollingCounterCard() {
  return (
    <div className="flex items-center justify-center p-6">
      <RollingCounter defaultValue={100} />
    </div>
  );
}`,
    props: [
      {
        name: "value",
        type: "number",
        description: "Controlled numeric value animating vertically across digit columns.",
      },
      {
        name: "defaultValue",
        type: "number",
        defaultValue: "100",
        description: "Initial value when uncontrolled.",
      },
      {
        name: "min",
        type: "number",
        defaultValue: "0",
        description: "Lower bound clamping decrement holds and arrow keys.",
      },
      {
        name: "max",
        type: "number",
        defaultValue: "9999",
        description: "Upper bound clamping increment holds and arrow keys.",
      },
    ],
    relatedSlugs: ["slider", "input", "signature"],
  },
  {
    slug: "logo-cloud",
    name: "Blur Sweep Logos",
    category: "composed",
    subCategory: "Marketing",
    description:
      "Social-proof partner strip over a faded dot matrix with staggered left-to-right blur-sweep transitions.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "logo-cloud",
    defaultFill: "dark",
    usageCode: `"use client";

import { BlurSweepLogos } from "@/components/ui/logo-cloud";

export function TrustedBySection() {
  return (
    <BlurSweepLogos
      eyebrowCount="16,573"
      eyebrowLabel="designers and developers at"
    />
  );
}`,
    sourceCode: `"use client";

import { BlurSweepLogosDemo } from "@/components/ui/logo-cloud";

export function CustomerLogosBlock() {
  return (
    <div className="mx-auto max-w-2xl">
      <BlurSweepLogosDemo />
    </div>
  );
}`,
    props: [
      {
        name: "eyebrowCount",
        type: "string",
        defaultValue: '"16,573"',
        description: "Highlighted tabular count displayed above the sweeping logo row.",
      },
      {
        name: "eyebrowLabel",
        type: "string",
        defaultValue: '"designers and developers at"',
        description: "Supporting phrase rendered beside the highlighted count.",
      },
      {
        name: "intervalMs",
        type: "number",
        defaultValue: "3400",
        description: "Auto-cycle interval in milliseconds between logo groups (pauses on hover).",
      },
    ],
    relatedSlugs: ["insights-block", "github-heatmap", "liquid-glass"],
  },

  /* ------------------------------------------------------------------------ */
  /* AI-NATIVE (7)                                                            */
  /* ------------------------------------------------------------------------ */
  {
    slug: "prompt-bar",
    name: "Prompt Bar",
    category: "ai-native",
    subCategory: "Composer",
    description:
      "Multi-source @mention prompt bar with sculpted connector icons and concentric model selector.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "prompt-bar",
    defaultFill: "surface",
    usageCode: `"use client";

import { useState } from "react";
import { PromptBar } from "@/components/compose/prompt-bar";

export function ComposerExample() {
  const [model, setModel] = useState("compose-pro");

  return (
    <PromptBar
      model={model}
      onModelChange={setModel}
      shape="rounded"
      onSubmit={(prompt, sources) => {
        console.log("Submitted:", { prompt, sources, model });
      }}
    />
  );
}`,
    sourceCode: `import { useState } from "react";
import FigmaFrame from "@/components/ui/figma-frame";

export interface PromptBarProps {
  model?: string;
  onModelChange?: (id: string) => void;
  shape?: "rounded" | "pill";
  placeholder?: string;
  onSubmit?: (prompt: string, sources: string[]) => void;
}

export function PromptBar({
  model = "compose-pro",
  onModelChange,
  shape = "rounded",
  placeholder = "Type @ to attach tools, files or integrations...",
  onSubmit,
}: PromptBarProps) {
  const [value, setValue] = useState("@");
  const [sourcesOpen, setSourcesOpen] = useState(true);

  return (
    <div className="bevel-frame-outer group relative rounded-[16px] p-1">
      <FigmaFrame radiusLabel="R 16" showDimensions />
      <div className="bevel-frame-inner rounded-[12px] p-3">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent text-xs outline-none"
        />
        <div className="mt-2.5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSourcesOpen((prev) => !prev)}
            className="bevel-btn rounded-full px-2.5 py-1 text-[11px]"
          >
            @ Sources ({sourcesOpen ? "open" : "closed"})
          </button>
          <button
            type="button"
            onClick={() => onSubmit?.(value, [])}
            className="bevel-btn-primary rounded-full px-3 py-1 text-[11px]"
          >
            Send ({model}, {shape})
          </button>
        </div>
      </div>
    </div>
  );
}`,
    props: [
      {
        name: "model",
        type: '"compose-1" | "compose-pro" | "compose-fast"',
        defaultValue: '"compose-pro"',
        description: "Currently selected inference profile shown in the dropdown pill.",
      },
      {
        name: "shape",
        type: '"rounded" | "pill"',
        defaultValue: '"rounded"',
        description: "Corner geometry of the outer composer shell.",
      },
      {
        name: "sources",
        type: "SourceConnector[]",
        defaultValue: "DEFAULT_SOURCES",
        description: "Triggerable @mention tools, files, and integrations displayed above the bar.",
      },
      {
        name: "onSubmit",
        type: "(prompt: string, attached: string[]) => void",
        description: "Invoked when the user submits via Enter or the primary send button.",
      },
    ],
    relatedSlugs: ["tool-chips", "thinking", "approval-card"],
  },
  {
    slug: "loading-state",
    name: "Loading State",
    category: "ai-native",
    subCategory: "Traces",
    description:
      "3×3 animated pixel-grid matrix with linear shimmer status text and live elapsed timer.",
    updatedAt: "December 2026",
    cliSlug: "loading-state",
    defaultFill: "surface",
    usageCode: `"use client";

import { LoadingState } from "@/components/compose/loading-state";

export function LoaderDemo() {
  return (
    <LoadingState
      label="Churning"
      pattern="drive"
      showElapsed
    />
  );
}`,
    sourceCode: `import { useEffect, useState } from "react";

export type LoaderPattern = "drive" | "dots" | "orbit" | "surfer";

export function LoadingState({
  label = "Churning",
  pattern = "drive",
  showElapsed = true,
}: {
  label?: string;
  pattern?: LoaderPattern;
  showElapsed?: boolean;
}) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => (t + 1) % 600), 120);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="inline-flex items-center gap-3" role="status">
      <div className="grid h-4 w-4 grid-cols-3 gap-[2px]" data-pattern={pattern}>
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="rounded-[1px] bg-current opacity-80" />
        ))}
      </div>
      <span className="ai-shimmer-text text-xs font-medium">{label}</span>
      {showElapsed && (
        <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
          {((tick % 100) * 0.12).toFixed(1)}s
        </span>
      )}
    </div>
  );
}`,
    props: [
      {
        name: "pattern",
        type: '"drive" | "dots" | "orbit" | "surfer"',
        defaultValue: '"drive"',
        description: "Frame choreography used across the 3×3 micro-LED matrix.",
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"Churning"',
        description: "Shimmering status label rendered beside the grid.",
      },
      {
        name: "showElapsed",
        type: "boolean",
        defaultValue: "true",
        description: "Displays a live tenths-of-a-second tabular counter.",
      },
    ],
    relatedSlugs: ["thinking", "streaming-text", "task-rows"],
  },
  {
    slug: "thinking",
    name: "Thinking",
    category: "ai-native",
    subCategory: "Traces",
    description:
      "Collapsible reasoning trace accordion with staggered step entrance and trace-mode tabs.",
    updatedAt: "December 2026",
    cliSlug: "thinking",
    defaultFill: "surface",
    usageCode: `"use client";

import { ThinkingTrace } from "@/components/compose/thinking";

export function TraceExample() {
  return (
    <ThinkingTrace
      summary="Thought for 4 seconds"
      mode="steps"
      defaultOpen
      items={[
        { text: "Reading design briefs" },
        { text: "Comparing bevel specs", meta: "6 primitives" },
        { text: "Writing the component report" },
      ]}
    />
  );
}`,
    sourceCode: `import { useState } from "react";

export interface TraceStep {
  text: string;
  meta?: string;
}

export function ThinkingTrace({
  summary,
  items,
  defaultOpen = true,
}: {
  summary: string;
  items: readonly TraceStep[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="w-full max-w-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex cursor-pointer items-center gap-2 text-xs font-medium"
      >
        <span className="ai-shimmer-text">{summary}</span>
      </button>
      {open && (
        <ul className="mt-3 ml-1.5 space-y-2 border-l border-zinc-200 pl-4 dark:border-zinc-800">
          {items.map((item, idx) => (
            <li key={idx} className="ai-fade-up text-xs">
              {item.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}`,
    props: [
      {
        name: "summary",
        type: "string",
        description: "Shimmer header label summarizing duration or phase count.",
      },
      {
        name: "mode",
        type: '"steps" | "reasoning" | "search" | "coding"',
        defaultValue: '"steps"',
        description: "Controls which reasoning trace preset is active.",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        defaultValue: "true",
        description: "Whether the step list starts expanded on initial mount.",
      },
      {
        name: "items",
        type: "{ text: string; meta?: string }[]",
        description: "Ordered reasoning milestones revealed with staggered fade-up motion.",
      },
    ],
    relatedSlugs: ["loading-state", "tool-chips", "streaming-text"],
  },
  {
    slug: "streaming-text",
    name: "Streaming Text",
    category: "ai-native",
    subCategory: "Traces",
    description:
      "Word-by-word token reveal with inline citation pills, action bar, and follow-up prompts.",
    updatedAt: "December 2026",
    cliSlug: "streaming-text",
    defaultFill: "surface",
    usageCode: `"use client";

import { StreamingText } from "@/components/compose/streaming-text";

export function AnswerStream() {
  return (
    <StreamingText
      text="Concentric bevels improve contrast and clarity across light and dark surfaces."
      sourceDomain="compose.subham12r.dev"
      followUps={["Compare bevels vs flat hairlines"]}
    />
  );
}`,
    sourceCode: `import { useState } from "react";

export function StreamingText({
  text,
  sourceDomain,
}: {
  text: string;
  sourceDomain?: string;
}) {
  const words = text.split(" ");
  const [copied, setCopied] = useState(false);

  return (
    <div className="space-y-3">
      <p className="text-[13px] leading-relaxed">
        {words.map((word, i) => (
          <span key={i} className="ai-token-in inline">
            {word}{" "}
          </span>
        ))}
        {sourceDomain && (
          <span className="bevel-pill ml-1 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[11px]">
            {sourceDomain}
          </span>
        )}
      </p>
      <button
        type="button"
        onClick={() => setCopied((c) => !c)}
        className="bevel-btn rounded-md px-2 py-1 text-[11px]"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}`,
    props: [
      {
        name: "text",
        type: "string",
        description: "Assistant response string split and animated per word token.",
      },
      {
        name: "sourceDomain",
        type: "string",
        description: "Optional inline citation pill displayed mid-stream or at completion.",
      },
      {
        name: "tokenIntervalMs",
        type: "number",
        defaultValue: "45",
        description: "Cadence in milliseconds between word token appearances.",
      },
    ],
    relatedSlugs: ["inline-citations", "thinking", "loading-state", "prompt-bar"],
  },
  {
    slug: "inline-citations",
    name: "Inline Citations",
    category: "ai-native",
    subCategory: "Traces",
    description:
      "Token-streamed grounded answer with sentence spotlighting, floating multi-source hover card (< 1/2 > pager + highlighted quote), stacked source strip, and replay.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "inline-citations",
    defaultFill: "surface",
    usageCode: `"use client";

import { InlineCitations } from "@/components/showcase/inline-citations";

export function CitedSecurityAnswer() {
  return <InlineCitations tokenIntervalMs={30} autoPlayOnMount />;
}`,
    sourceCode: `"use client";

import {
  InlineCitations,
  DEFAULT_CITED_SEGMENTS,
} from "@/components/showcase/inline-citations";

export function SecurityGroundedStream() {
  return (
    <InlineCitations
      segments={DEFAULT_CITED_SEGMENTS}
      tokenIntervalMs={30}
      autoPlayOnMount
    />
  );
}`,
    props: [
      {
        name: "segments",
        type: "readonly CitedSegment[]",
        defaultValue: "DEFAULT_CITED_SEGMENTS",
        description: "Ordered claim segments paired with one or more verifiable citation sources.",
      },
      {
        name: "tokenIntervalMs",
        type: "number",
        defaultValue: "30",
        description: "Cadence in milliseconds between streamed word tokens.",
      },
      {
        name: "autoPlayOnMount",
        type: "boolean",
        defaultValue: "true",
        description: "Streams tokens automatically on initial mount when motion is allowed.",
      },
    ],
    relatedSlugs: ["streaming-text", "thinking", "prompt-bar"],
  },
  {
    slug: "genie-viewer",
    name: "Genie Image Viewer",
    category: "primitives",
    subCategory: "Media & Motion",
    description:
      "macOS Aqua Genie S-curve scanline warp viewer with 5 docked bottom thumbnails funneling smoothly into and out of a 4:3 hero stage.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "genie-viewer",
    defaultFill: "surface",
    usageCode: `"use client";

import { GenieViewer } from "@/components/showcase/genie-viewer";

export function DockedGallery() {
  return <GenieViewer initialIndex={0} durationMs={640} />;
}`,
    sourceCode: `"use client";

import {
  GenieViewer,
  DEFAULT_GENIE_PHOTOS,
} from "@/components/showcase/genie-viewer";

export function GeniePhotoStage() {
  return <GenieViewer photos={DEFAULT_GENIE_PHOTOS} durationMs={640} />;
}`,
    props: [
      {
        name: "photos",
        type: "readonly GeniePhoto[]",
        defaultValue: "DEFAULT_GENIE_PHOTOS",
        description: "Up to 5 docked frames rendered in the bottom tray and 4:3 preview stage.",
      },
      {
        name: "initialIndex",
        type: "number",
        defaultValue: "0",
        description: "Index of the initially expanded frame in the 4:3 preview stage.",
      },
      {
        name: "durationMs",
        type: "number",
        defaultValue: "640",
        description: "Flight duration in milliseconds for the S-curve genie funnel animation.",
      },
    ],
    relatedSlugs: ["genie-menu", "image-carousel", "liquid-glass", "gooey-hover"],
  },
  {
    slug: "genie-menu",
    name: "Genie Floating Menu",
    category: "primitives",
    subCategory: "Menus & Overlays",
    description:
      "Tactile 3-dot overflow menu that unfurls and docks through a macOS Aqua S-curve cubic-bezier genie funnel in either upward or downward placement.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "genie-menu",
    defaultFill: "surface",
    usageCode: `"use client";

import { GenieMenu } from "@/components/showcase/genie-menu";

export function ContextMenuBar() {
  return <GenieMenu placement="up" defaultOpen />;
}`,
    sourceCode: `"use client";

import { GenieMenu } from "@/components/showcase/genie-menu";

export function FloatingGenieActions() {
  return (
    <GenieMenu
      placement="up"
      defaultOpen
      onSelect={(id) => console.log("Action:", id)}
    />
  );
}`,
    props: [
      {
        name: "placement",
        type: '"up" | "down"',
        defaultValue: '"up"',
        description: "Controls whether the genie funnel blooms above or drops below the 3-dot trigger.",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        defaultValue: "true",
        description: "Initial open state of the floating action menu.",
      },
      {
        name: "onSelect",
        type: "(id: string) => void",
        description: "Callback invoked when a menu command is activated.",
      },
    ],
    relatedSlugs: ["genie-viewer", "reviewer-select", "motion-dropdown"],
  },
  {
    slug: "reviewer-select",
    name: "Reviewer Input Bar",
    category: "primitives",
    subCategory: "Inputs & Pickers",
    description:
      "Multi-select reviewer tag input bar with removable avatar/initials chips, inline search filter, edge-masked directory list, and switchable Genie funnel dropdown.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "reviewer-select",
    defaultFill: "dark",
    usageCode: `"use client";

import { ReviewerSelect } from "@/components/showcase/reviewer-select";

export function AssignReviewers() {
  return <ReviewerSelect mode="genie" defaultOpen />;
}`,
    sourceCode: `"use client";

import {
  ReviewerSelect,
  DEFAULT_REVIEWERS,
} from "@/components/showcase/reviewer-select";

export function PullRequestReviewers() {
  return (
    <ReviewerSelect
      people={DEFAULT_REVIEWERS}
      mode="genie"
      defaultOpen
    />
  );
}`,
    props: [
      {
        name: "people",
        type: "readonly ReviewerPerson[]",
        defaultValue: "DEFAULT_REVIEWERS",
        description: "Directory of selectable team members with initials or avatar colors and role subtitle.",
      },
      {
        name: "mode",
        type: '"genie" | "input"',
        defaultValue: '"genie"',
        description: "Animates the directory dropdown via S-curve Genie funnel or crisp standard combobox fade.",
      },
      {
        name: "defaultSelectedIds",
        type: "readonly string[]",
        description: "Initial reviewer IDs rendered as removable pills inside the input bar.",
      },
    ],
    relatedSlugs: ["genie-menu", "motion-dropdown", "floating-input"],
  },
  {
    slug: "approval-card",
    name: "Approval Card",
    category: "ai-native",
    subCategory: "Workflow",
    description:
      "Multi-step human-in-the-loop confirmation card with keyboard shortcuts and custom fallback input.",
    updatedAt: "December 2026",
    cliSlug: "approval-card",
    defaultFill: "surface",
    usageCode: `"use client";

import { ApprovalCard } from "@/components/compose/approval-card";

export function HumanGate() {
  return (
    <ApprovalCard
      questions={[
        {
          prompt: "How many variants should we launch?",
          options: ["Three (core line)", "Five (full suite)"],
        },
      ]}
      onComplete={(answers) => console.log("Approved:", answers)}
    />
  );
}`,
    sourceCode: `import { useState } from "react";

export interface ApprovalQuestion {
  prompt: string;
  options: readonly string[];
}

export function ApprovalCard({
  questions,
  onComplete,
}: {
  questions: readonly ApprovalQuestion[];
  onComplete?: (answers: Record<number, string>) => void;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const current = questions[step];

  if (!current) return null;

  return (
    <div className="bevel-surface rounded-xl p-4">
      <p className="text-xs font-medium">{current.prompt}</p>
      <div className="mt-3 space-y-2">
        {current.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => {
              const next = { ...answers, [step]: opt };
              setAnswers(next);
              if (step + 1 >= questions.length) onComplete?.(next);
            }}
            className="bevel-btn block w-full rounded-lg px-3 py-2 text-left text-xs"
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}`,
    props: [
      {
        name: "questions",
        type: "ApprovalQuestion[]",
        description: "Sequential decision prompts presented with option rows and index badges.",
      },
      {
        name: "allowCustom",
        type: "boolean",
        defaultValue: "true",
        description: "Shows an inline fallback text input when preset options are skipped.",
      },
      {
        name: "onComplete",
        type: "(answers: Record<number, string>) => void",
        description: "Fires after the user confirms the final step.",
      },
    ],
    relatedSlugs: ["task-rows", "prompt-bar", "button"],
  },
  {
    slug: "tool-chips",
    name: "Tool Chips",
    category: "ai-native",
    subCategory: "Workflow",
    description:
      "Structured agent execution trace with SVG tool indicators and clickable +/- file diff chips.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "tool-chips",
    defaultFill: "surface",
    usageCode: `"use client";

import { ToolChips } from "@/components/compose/tool-chips";

export function DiffTrace() {
  return (
    <ToolChips
      traces={[
        { icon: "edit", label: "Write 204 lines", pill: "SegmentedTabs.tsx" },
        { icon: "term", label: "Verify build", pill: "npm run lint" },
      ]}
      diffs={[
        { file: "globals.css", add: "+13", del: null },
        { file: "SegmentedTabs.tsx", add: "+74", del: "-41" },
      ]}
    />
  );
}`,
    sourceCode: `import { useState } from "react";

export interface DiffChip {
  file: string;
  add?: string | null;
  del?: string | null;
}

export function ToolChips({ diffs }: { diffs: readonly DiffChip[] }) {
  const [selected, setSelected] = useState<string | null>(diffs[0]?.file ?? null);

  return (
    <div className="flex flex-wrap gap-1.5">
      {diffs.map((chip) => (
        <button
          key={chip.file}
          type="button"
          onClick={() => setSelected(chip.file)}
          className={\`bevel-pill cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] \${
            selected === chip.file ? "ring-1 ring-zinc-500/40" : ""
          }\`}
        >
          <span>{chip.file}</span>
          {chip.add && <span className="ml-1.5 text-emerald-600">{chip.add}</span>}
          {chip.del && <span className="ml-1 text-rose-500">{chip.del}</span>}
        </button>
      ))}
    </div>
  );
}`,
    props: [
      {
        name: "traces",
        type: "{ icon: TraceIcon; label: string; pill: string }[]",
        description: "Chronological tool execution lines inside the expandable trace block.",
      },
      {
        name: "diffs",
        type: "DiffChip[]",
        description: "Interactive file pills displaying +/- line deltas and inline hunk previews.",
      },
      {
        name: "defaultExpanded",
        type: "boolean",
        defaultValue: "true",
        description: "Expands the tool log header by default.",
      },
    ],
    relatedSlugs: ["thinking", "task-rows", "prompt-bar"],
  },
  {
    slug: "task-rows",
    name: "Task Rows",
    category: "ai-native",
    subCategory: "Workflow",
    description:
      "Multi-step agent checklist expandable between tactile capsules and clean list rows.",
    updatedAt: "December 2026",
    cliSlug: "task-rows",
    defaultFill: "surface",
    usageCode: `"use client";

import { TaskRows } from "@/components/compose/task-rows";

export function ChecklistExample() {
  return (
    <TaskRows
      view="capsules"
      tasks={[
        { id: "1", title: "Verified token records", status: "Completed" },
        { id: "2", title: "Build AI-native task list", status: "Running" },
      ]}
    />
  );
}`,
    sourceCode: `import { useState } from "react";

export function TaskRows({
  tasks,
  view = "capsules",
}: {
  tasks: readonly { id: string; title: string; status: "Running" | "Completed" }[];
  view?: "capsules" | "list";
}) {
  const [openId, setOpenId] = useState<string | null>(tasks[1]?.id ?? null);

  return (
    <div className={view === "capsules" ? "space-y-2" : "divide-y divide-zinc-200/70"}>
      {tasks.map((task) => (
        <button
          key={task.id}
          type="button"
          onClick={() => setOpenId(openId === task.id ? null : task.id)}
          className="bevel-surface flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs"
        >
          <span>{task.title}</span>
          <span className="font-mono text-[10px] text-zinc-500">{task.status}</span>
        </button>
      ))}
    </div>
  );
}`,
    props: [
      {
        name: "tasks",
        type: "AgentTask[]",
        description: "Ordered steps containing title, status badge, and expandable substeps.",
      },
      {
        name: "view",
        type: '"capsules" | "list"',
        defaultValue: '"capsules"',
        description: "Switches between individual beveled capsules and a connected flat list.",
      },
    ],
    relatedSlugs: ["approval-card", "thinking", "tool-chips"],
  },

  /* ------------------------------------------------------------------------ */
  /* PRIMITIVES (6)                                                           */
  /* ------------------------------------------------------------------------ */
  {
    slug: "button",
    name: "Button",
    category: "primitives",
    subCategory: "Controls",
    description:
      "Tactile primary & secondary beveled triggers with subtle bottom noise illumination.",
    updatedAt: "December 2026",
    cliSlug: "button",
    defaultFill: "surface",
    usageCode: `import { Button } from "@/components/compose/button";

export function ActionRow() {
  return (
    <div className="flex items-center gap-2">
      <Button variant="primary">Trigger</Button>
      <Button variant="secondary">Reset</Button>
    </div>
  );
}`,
    sourceCode: `import type { ButtonHTMLAttributes } from "react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

export function Button({
  variant = "secondary",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const variantClass =
    variant === "primary" ? "bevel-btn-primary" : "bevel-btn text-zinc-800 dark:text-zinc-100";

  return (
    <button
      type="button"
      className={\`relative inline-flex cursor-pointer items-center justify-center rounded-[10px] px-3.5 py-2 text-xs font-medium \${variantClass} \${className}\`}
      {...props}
    >
      {children}
    </button>
  );
}`,
    props: [
      {
        name: "variant",
        type: '"primary" | "secondary"',
        defaultValue: '"secondary"',
        description: "Selects dark obsidian primary fill or crisp brushed light bevel.",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: "Controls horizontal padding and typographic scale.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "Disables pointer interaction and softens specular elevation.",
      },
    ],
    relatedSlugs: ["switch", "segmented-control", "badge"],
  },
  {
    slug: "switch",
    name: "Switch",
    category: "primitives",
    subCategory: "Controls",
    description:
      "Accessible binary toggle with recessed well track and sculpted beveled thumb.",
    updatedAt: "December 2026",
    cliSlug: "switch",
    defaultFill: "surface",
    usageCode: `"use client";

import { useState } from "react";
import { Switch } from "@/components/compose/switch";

export function ToggleDemo() {
  const [enabled, setEnabled] = useState(true);
  return <Switch checked={enabled} onCheckedChange={setEnabled} />;
}`,
    sourceCode: `export function Switch({
  checked,
  onCheckedChange,
  label = "Toggle option",
}: {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onCheckedChange(!checked)}
      className={\`bevel-well relative flex h-7 w-12 cursor-pointer items-center rounded-full p-1 transition-colors duration-200 \${
        checked ? "!bg-zinc-900 dark:!bg-zinc-100" : ""
      }\`}
    >
      <span
        className={\`bevel-btn block h-5 w-5 rounded-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] \${
          checked ? "translate-x-5" : "translate-x-0"
        }\`}
      />
    </button>
  );
}`,
    props: [
      {
        name: "checked",
        type: "boolean",
        defaultValue: "false",
        description: "Controlled checked state of the switch track.",
      },
      {
        name: "onCheckedChange",
        type: "(checked: boolean) => void",
        description: "Callback fired when the user clicks or toggles via keyboard.",
      },
      {
        name: "aria-label",
        type: "string",
        description: "Accessible name announced to assistive technologies.",
      },
    ],
    relatedSlugs: ["segmented-control", "slider", "button"],
  },
  {
    slug: "segmented-control",
    name: "Segmented",
    category: "primitives",
    subCategory: "Controls",
    description:
      "Recessed rail with spring-gliding beveled active thumb and non-overlapping shadow hover pill.",
    updatedAt: "December 2026",
    cliSlug: "segmented-tabs",
    defaultFill: "surface",
    usageCode: `"use client";

import { useState } from "react";
import SegmentedTabs from "@/components/ui/segmented-tabs";

const options = [
  { id: "design", label: "Design" },
  { id: "code", label: "Code" },
  { id: "motion", label: "Motion" },
] as const;

export function ModeTabs() {
  const [mode, setMode] = useState<"design" | "code" | "motion">("design");
  return <SegmentedTabs options={options} value={mode} onChange={setMode} ariaLabel="Mode" />;
}`,
    sourceCode: `import { useEffect, useRef } from "react";

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const btn = tabRefs.current[value];
    const pill = pillRef.current;
    if (!btn || !pill) return;
    pill.style.width = \`\${btn.offsetWidth}px\`;
    pill.style.transform = \`translate3d(\${btn.offsetLeft}px, 0, 0)\`;
  }, [value]);

  return (
    <div role="tablist" aria-label={ariaLabel} className="bevel-well relative inline-flex gap-1 rounded-[10px] p-1">
      <span ref={pillRef} aria-hidden className="bevel-tab-thumb pointer-events-none absolute top-1 bottom-1 left-0 rounded-[7px] transition-all duration-300" />
      {options.map((opt) => (
        <button
          key={opt.id}
          ref={(el) => { tabRefs.current[opt.id] = el; }}
          type="button"
          role="tab"
          aria-selected={value === opt.id}
          onClick={() => onChange(opt.id)}
          className="relative z-10 cursor-pointer rounded-[7px] px-2.5 py-1 text-[11px] font-medium"
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}`,
    props: [
      {
        name: "options",
        type: "readonly { id: T; label: string }[]",
        description: "Ordered tabs rendered inside the recessed segmented well.",
      },
      {
        name: "value",
        type: "T",
        description: "Identifier matching the currently selected tab.",
      },
      {
        name: "onChange",
        type: "(value: T) => void",
        description: "Invoked immediately when a tab is clicked.",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "Accessible role='tablist' description.",
      },
    ],
    relatedSlugs: ["switch", "button", "prompt-bar"],
  },
  {
    slug: "input",
    name: "Input",
    category: "primitives",
    subCategory: "Inputs",
    description:
      "Recessed bevel search and command input with inline tactile keycap shortcut hint.",
    updatedAt: "December 2026",
    cliSlug: "input",
    defaultFill: "surface",
    usageCode: `"use client";

import { useState } from "react";
import { CommandInput } from "@/components/compose/input";

export function SearchField() {
  const [query, setQuery] = useState("");
  return <CommandInput value={query} onChange={setQuery} shortcut="⌘K" />;
}`,
    sourceCode: `export function CommandInput({
  value,
  onChange,
  placeholder = "Search primitives...",
  shortcut = "⌘K",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  shortcut?: string;
}) {
  return (
    <div className="bevel-surface flex w-full items-center gap-2 rounded-[10px] px-2.5 py-1.5">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          className="cursor-pointer font-mono text-[10px] text-zinc-500"
        >
          clear
        </button>
      ) : (
        <kbd className="bevel-btn shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px]">
          {shortcut}
        </kbd>
      )}
    </div>
  );
}`,
    props: [
      {
        name: "value",
        type: "string",
        description: "Current controlled input value.",
      },
      {
        name: "shortcut",
        type: "string",
        defaultValue: '"⌘K"',
        description: "Keycap badge displayed on the trailing edge when empty.",
      },
      {
        name: "placeholder",
        type: "string",
        defaultValue: '"Search primitives..."',
        description: "Muted helper prompt when no query is entered.",
      },
    ],
    relatedSlugs: ["slider", "prompt-bar", "button"],
  },
  {
    slug: "slider",
    name: "Slider",
    category: "primitives",
    subCategory: "Inputs",
    description:
      "Smooth range track with wide beveled squircle thumb and overlapping scale hover feedback.",
    updatedAt: "December 2026",
    cliSlug: "slider",
    defaultFill: "surface",
    usageCode: `"use client";

import { useState } from "react";
import { SquircleSlider } from "@/components/compose/slider";

export function OpacityControl() {
  const [opacity, setOpacity] = useState(64);
  return <SquircleSlider label="opacity" value={opacity} onChange={setOpacity} />;
}`,
    sourceCode: `export function SquircleSlider({
  label = "opacity",
  value,
  onChange,
  min = 0,
  max = 100,
}: {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}) {
  const pct = ((value - min) / (max - min || 1)) * 100;

  return (
    <div className="flex w-full max-w-[220px] flex-col gap-2">
      <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="relative flex h-6 items-center">
        <div className="bevel-well h-2.5 w-full overflow-hidden rounded-full">
          <div
            className="h-full rounded-full bg-zinc-800 dark:bg-zinc-200"
            style={{ width: \`calc(\${pct}% - \${(pct / 100) * 26}px + 13px)\` }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="peer absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
        />
        <span
          aria-hidden="true"
          className="bevel-tab-thumb pointer-events-none absolute z-10 flex h-[18px] w-[26px] items-center justify-center rounded-[6px] transition-transform duration-150 peer-hover:scale-[1.06]"
          style={{ left: \`calc(\${pct}% - \${(pct / 100) * 26}px)\` }}
        >
          <span className="h-2 w-[1.5px] rounded-full bg-zinc-400/70" />
        </span>
      </div>
    </div>
  );
}`,
    props: [
      {
        name: "value",
        type: "number",
        defaultValue: "64",
        description: "Numeric position mapped to track fill and squircle thumb offset.",
      },
      {
        name: "min / max",
        type: "number",
        defaultValue: "0 / 100",
        description: "Lower and upper numeric bounds of the native range input.",
      },
      {
        name: "label",
        type: "string",
        defaultValue: '"opacity"',
        description: "Mono caption shown opposite the tabular numeric readout.",
      },
    ],
    relatedSlugs: ["switch", "input", "sales-goal-gauge"],
  },
  {
    slug: "badge",
    name: "Status Badge",
    category: "primitives",
    subCategory: "Feedback",
    description:
      "Interactive beveled telemetry pill cycling live status indicators with soft glow dots.",
    updatedAt: "December 2026",
    cliSlug: "status-badge",
    defaultFill: "surface",
    usageCode: `"use client";

import { useState } from "react";
import { StatusBadge, type BadgeStatus } from "@/components/compose/status-badge";

export function HealthIndicator() {
  const [status, setStatus] = useState<BadgeStatus>("operational");
  return <StatusBadge status={status} onCycle={setStatus} />;
}`,
    sourceCode: `export type BadgeStatus = "operational" | "syncing" | "idle";

const STATUS_MAP = {
  operational: { label: "Operational", dot: "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.55)]" },
  syncing: { label: "Syncing", dot: "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.55)]" },
  idle: { label: "Idle", dot: "bg-zinc-400" },
} as const;

export function StatusBadge({
  status = "operational",
  onClick,
}: {
  status?: BadgeStatus;
  onClick?: () => void;
}) {
  const item = STATUS_MAP[status];
  return (
    <button
      type="button"
      onClick={onClick}
      className="bevel-pill inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5"
    >
      <span className={\`h-2 w-2 rounded-full \${item.dot}\`} />
      <span className="font-mono text-[11px] font-medium">{item.label}</span>
    </button>
  );
}`,
    props: [
      {
        name: "status",
        type: '"operational" | "syncing" | "idle"',
        defaultValue: '"operational"',
        description: "Controls dot color, glow intensity, and status copy.",
      },
      {
        name: "interactive",
        type: "boolean",
        defaultValue: "true",
        description: "Allows clicking the pill to cycle cleanly through telemetry states.",
      },
    ],
    relatedSlugs: ["button", "loading-state", "task-rows"],
  },

  /* ------------------------------------------------------------------------ */
  /* CHARTS (6)                                                               */
  /* ------------------------------------------------------------------------ */
  {
    slug: "visitor-traffic",
    name: "Visitor Traffic",
    category: "charts",
    subCategory: "Area Chart",
    description:
      "Stacked interactive Recharts area graph with 7d/30d/90d segmented range switcher and gliding tooltip.",
    updatedAt: "December 2026",
    cliSlug: "visitor-area",
    defaultFill: "surface",
    usageCode: `import VisitorArea from "@/app/sections/visitor-area";

export function TrafficCard() {
  return <VisitorArea />;
}`,
    sourceCode: `// Stacked area chart powered by Recharts + ComposeUI SegmentedTabs
import VisitorArea from "@/app/sections/visitor-area";

export { VisitorArea };`,
    props: [
      {
        name: "bare",
        type: "boolean",
        defaultValue: "false",
        description: "Renders only the chart body without the concentric outer bevel card.",
      },
      {
        name: "href",
        type: "string",
        description: "Optional studio deep-link displayed beside the chart heading.",
      },
    ],
    relatedSlugs: ["daily-sessions", "visitors-donut", "segmented-metrics"],
  },
  {
    slug: "daily-sessions",
    name: "Daily sessions",
    category: "charts",
    subCategory: "Bar Chart",
    description:
      "Luminous active-bar chart featuring a live 1 Week Avg. dashed rule and pointer-scrubbing marker.",
    updatedAt: "December 2026",
    cliSlug: "bar-chart",
    defaultFill: "surface",
    usageCode: `import { BarChart } from "@/components/ui/charts";

const week = [
  { label: "Mon", value: 42 },
  { label: "Tue", value: 58 },
  { label: "Wed", value: 46 },
  { label: "Thu", value: 81 },
  { label: "Fri", value: 62 },
  { label: "Sat", value: 71 },
  { label: "Sun", value: 54 },
];

export function SessionsCard() {
  return <BarChart title="Daily sessions" data={week} />;
}`,
    sourceCode: `// Full interactive SVG bar chart with pointer scrubbing & 1 Week Avg. indicator
import { BarChart } from "@/components/ui/charts";

export { BarChart };`,
    props: [
      {
        name: "title",
        type: "string",
        description: "Header label rendered above the large tabular readout.",
      },
      {
        name: "data",
        type: "{ label: string; value: number }[]",
        description: "Daily metric samples mapped into scrubbed rounded bars.",
      },
      {
        name: "formatValue",
        type: "(value: number) => string",
        defaultValue: "String",
        description: "Formatter applied to the active bar metric readout.",
      },
      {
        name: "bare",
        type: "boolean",
        defaultValue: "false",
        description: "Omits the outer concentric card shell for custom studio framing.",
      },
    ],
    relatedSlugs: ["sales-goal-gauge", "hatched-revenue", "visitor-traffic"],
  },
  {
    slug: "visitors-donut",
    name: "Visitors by browser",
    category: "charts",
    subCategory: "Donut Chart",
    description:
      "Sculpted 3D-beveled donut chart with SVG inset lighting, interactive slices, and compact center metric.",
    updatedAt: "December 2026",
    cliSlug: "donut-chart",
    defaultFill: "surface",
    usageCode: `import DonutChartDemo from "@/app/sections/donut-demo";

export function BrowserBreakdown() {
  return <DonutChartDemo />;
}`,
    sourceCode: `// Sculpted 3D SVG bevel filter applied over Recharts PieChart
import { DonutChart } from "@/components/ui/dashboardcn-donut-chart";

export { DonutChart };`,
    props: [
      {
        name: "data",
        type: "{ name: string; value: number; color?: string }[]",
        description: "Browser breakdown slices colored from ComposeUI chart tokens.",
      },
      {
        name: "centerLabel",
        type: "ReactNode",
        description: "Label rendered inside the hollow donut center below the formatted total.",
      },
      {
        name: "showLegend",
        type: "boolean",
        defaultValue: "false",
        description: "Toggles interactive color legend below the chart.",
      },
    ],
    relatedSlugs: ["visitor-traffic", "sales-goal-gauge", "daily-sessions"],
  },
  {
    slug: "sales-goal-gauge",
    name: "Quarterly goal",
    category: "charts",
    subCategory: "Radial Gauge",
    description:
      "Segmented 14-wedge semi-circular progress gauge with crisp pad angles and sculpted 3D bevels.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "sales-goal-gauge",
    defaultFill: "surface",
    usageCode: `import { SalesGoalGauge } from "@/components/ui/extra-charts";

export function QuarterlyGoalCard() {
  return <SalesGoalGauge />;
}`,
    sourceCode: `// Segmented 180° arc gauge built with pure mathematical SVG wedge geometry
import { SalesGoalGauge } from "@/components/ui/extra-charts";

export { SalesGoalGauge };`,
    props: [
      {
        name: "bare",
        type: "boolean",
        defaultValue: "false",
        description: "Renders only the gauge body without the concentric outer card frame.",
      },
      {
        name: "href",
        type: "string",
        description: "Optional documentation link shown in the top-right badge slot.",
      },
    ],
    relatedSlugs: ["daily-sessions", "hatched-revenue", "visitors-donut"],
  },
  {
    slug: "hatched-revenue",
    name: "Monthly revenue",
    category: "charts",
    subCategory: "Hatched Bar",
    description:
      "Dual-segment diagonal-hatched monthly revenue chart with gliding floating tooltip.",
    updatedAt: "December 2026",
    cliSlug: "hatched-revenue-chart",
    defaultFill: "surface",
    usageCode: `import { HatchedRevenueChart } from "@/components/ui/extra-charts";

export function RevenueCard() {
  return <HatchedRevenueChart />;
}`,
    sourceCode: `// Dual-segment SVG pattern hatched bars with animated gliding tooltip
import { HatchedRevenueChart } from "@/components/ui/extra-charts";

export { HatchedRevenueChart };`,
    props: [
      {
        name: "bare",
        type: "boolean",
        defaultValue: "false",
        description: "Omits the outer concentric bevel card wrapper when embedded inside a stage.",
      },
      {
        name: "href",
        type: "string",
        description: "Optional studio deep-link displayed next to the chart title.",
      },
    ],
    relatedSlugs: ["daily-sessions", "segmented-metrics", "sales-goal-gauge"],
  },
  {
    slug: "segmented-metrics",
    name: "Resource allocation & velocity",
    category: "charts",
    subCategory: "Micro-Bar Strip",
    description:
      "Segmented allocation strip paired with dual micro-bar adoption and sales target meters.",
    updatedAt: "December 2026",
    cliSlug: "segmented-metrics-chart",
    defaultFill: "surface",
    usageCode: `import { SegmentedMetricsChart } from "@/components/ui/extra-charts";

export function TelemetryOverview() {
  return <SegmentedMetricsChart />;
}`,
    sourceCode: `// Interactive allocation strip + staggered 34-tick target velocity meters
import { SegmentedMetricsChart } from "@/components/ui/extra-charts";

export { SegmentedMetricsChart };`,
    props: [
      {
        name: "bare",
        type: "boolean",
        defaultValue: "false",
        description: "Omit the concentric card wrapper for custom studio canvases.",
      },
      {
        name: "href",
        type: "string",
        description: "Optional route link rendered beside total allocation readout.",
      },
    ],
    relatedSlugs: ["daily-sessions", "hatched-revenue", "visitor-traffic"],
  },
  {
    slug: "contributions-skyline",
    name: "Contributions skyline",
    category: "charts",
    subCategory: "3D Skyline",
    description:
      "A year of daily activity as a rotatable 3D skyline: drag or use arrow keys to orbit, bars grow out of the floor grid, with per-day tooltips and streak stats.",
    isNew: true,
    updatedAt: "December 2026",
    cliSlug: "contributions-skyline",
    defaultFill: "surface",
    usageCode: `import { ContributionsSkyline } from "@/components/ui/contributions-skyline";

export function ActivityCard({ days }: { days: { date: string; count: number }[] }) {
  return <ContributionsSkyline data={days} />;
}`,
    sourceCode: `// Rotatable 3D contribution skyline drawn on a single canvas with an
// orthographic orbit camera; frames render only while something moves.
import { ContributionsSkyline } from "@/components/ui/contributions-skyline";

export { ContributionsSkyline };`,
    props: [
      {
        name: "data",
        type: "{ date: string; count: number }[]",
        defaultValue: "sample year",
        description: "Daily counts, oldest first (ISO dates). Streaks, busiest day and levels are derived from it.",
      },
      {
        name: "tone",
        type: '"accent" | "mono"',
        defaultValue: '"accent"',
        description: "Accent follows the --chart-1 token (and color presets); mono renders in zinc for monochrome themes.",
      },
      {
        name: "title",
        type: "string",
        defaultValue: '"Contributions"',
        description: "Card heading.",
      },
      {
        name: "bare",
        type: "boolean",
        defaultValue: "false",
        description: "Omit the outer card wrapper when embedding inside a stage.",
      },
      {
        name: "href",
        type: "string",
        description: "Optional link rendered beside the title.",
      },
    ],
    relatedSlugs: ["github-heatmap", "segmented-metrics", "daily-sessions"],
  },
];

export const COMPONENTS_CATALOG: readonly ComponentItem[] = [
  ...SOT_CATALOG,
  ...BASE_PRIMITIVES_CATALOG,
];

export function getComponentBySlug(slug: string): ComponentItem | undefined {
  return COMPONENTS_CATALOG.find((item) => item.slug === slug);
}

export function getRelatedComponents(item: ComponentItem): ComponentItem[] {
  return item.relatedSlugs
    .map((slug) => getComponentBySlug(slug))
    .filter((rel): rel is ComponentItem => Boolean(rel));
}

export function getAdjacentComponents(slug: string): {
  previous: ComponentItem;
  next: ComponentItem;
} {
  const idx = COMPONENTS_CATALOG.findIndex((item) => item.slug === slug);
  const safeIdx = idx === -1 ? 0 : idx;
  const total = COMPONENTS_CATALOG.length;
  return {
    previous: COMPONENTS_CATALOG[(safeIdx - 1 + total) % total],
    next: COMPONENTS_CATALOG[(safeIdx + 1) % total],
  };
}
