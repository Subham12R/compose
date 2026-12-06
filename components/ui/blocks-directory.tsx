"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import DonutChartDemo from "@/app/sections/donut-demo";
import VisitorArea from "@/app/sections/visitor-area";
import AiChatBlock from "@/components/blocks/ai-chat-block";
import LoginBlock from "@/components/blocks/login-block";
import OtpBlock from "@/components/blocks/otp-block";
import SidebarBlock from "@/components/blocks/sidebar-block";
import TableBlock from "@/components/blocks/table-block";
import { HairlineBarChart3D } from "@/components/showcase/hairline-bar-chart-3d";
import { AutoFit } from "@/components/showcase/mockup-kit";
import { SqueezeCarouselBlock } from "@/components/showcase/squeeze-block";
import { TestimonialSpotlight } from "@/components/showcase/motion-text-dev";
import { COMPONENTS_CATALOG } from "@/lib/components-catalog";
import { tactile } from "@/lib/tactile-sound";
import { cn } from "@/lib/utils";
import { BarChart } from "./charts";
import { ContributionsSkyline } from "./contributions-skyline";
import {
  HatchedRevenueChart,
  SalesGoalGauge,
  SegmentedMetricsChart,
} from "./extra-charts";
import FaqAccordion from "./faq-section";
import GithubHeatmap from "./github-heatmap";
import { ArrowRightIcon, CheckIcon } from "./icons";
import InsightsBlock from "./insights-block";
import { BlurSweepLogosDemo } from "./logo-cloud";
import SegmentedTabs from "./segmented-tabs";

type BlockCategory =
  | "all"
  | "charts"
  | "sidebar"
  | "ai"
  | "auth"
  | "data"
  | "analytics"
  | "marketing";

type ViewportSize = "desktop" | "tablet" | "mobile";

interface BlockSpec {
  id: string;
  title: string;
  category: Exclude<BlockCategory, "all">;
  description: string;
  render: () => React.ReactNode;
}

const CHART_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const weekData = (values: number[]) =>
  values.map((value, i) => ({ label: CHART_DAYS[i], value }));

const CATEGORY_OPTIONS: readonly { id: BlockCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "charts", label: "Charts" },
  { id: "sidebar", label: "Sidebar" },
  { id: "ai", label: "AI Chat" },
  { id: "auth", label: "Auth" },
  { id: "data", label: "Data Table" },
  { id: "analytics", label: "Analytics" },
  { id: "marketing", label: "Marketing" },
];

const BLOCKS: readonly BlockSpec[] = [
  {
    id: "testimonial-01",
    title: "Testimonial Spotlight",
    category: "marketing",
    description:
      "Autoplaying quote with word-by-word blur swaps, springing quote marks and an expanding avatar pill.",
    render: () => (
      <div className="rounded-[12px] border border-black/[0.06] bg-white p-6 sm:p-10 dark:border-white/[0.08] dark:bg-[#111111]">
        <TestimonialSpotlight />
      </div>
    ),
  },
  {
    id: "carousel-01",
    title: "Squeeze Carousel",
    category: "marketing",
    description:
      "Changelog row where the open panel squeezes its neighbours into slats, with hover-grow, autoplay and an icon CTA.",
    render: () => (
      <div className="rounded-[12px] border border-black/[0.06] bg-white p-4 sm:p-6 dark:border-white/[0.08] dark:bg-[#111111]">
        <SqueezeCarouselBlock />
      </div>
    ),
  },
  {
    id: "sidebar-01",
    title: "Workspace Sidebar",
    category: "sidebar",
    description:
      "Standalone sidebar with connected routes, a workspace switcher, route search, and compact flyouts.",
    render: () => <SidebarBlock />,
  },
  {
    id: "chat-01",
    title: "AI Chat Interface",
    category: "ai",
    description:
      "Chat demo with streamed replies, source links, model selection, and a docked composer.",
    render: () => <AiChatBlock />,
  },
  {
    id: "otp-01",
    title: "OTP Verification",
    category: "auth",
    description:
      "Focused 6-digit verification card supporting auto-advance focus, full paste, and resend timer.",
    render: () => <OtpBlock />,
  },
  {
    id: "login-01",
    title: "Sign In",
    category: "auth",
    description:
      "Authentication card with OAuth providers, password visibility toggle, and email sign-in state.",
    render: () => <LoginBlock />,
  },
  {
    id: "table-01",
    title: "Deployments Data Table",
    category: "data",
    description:
      "Searchable, sortable, and paginated table with status filters and multi-row selection.",
    render: () => <TableBlock />,
  },
  {
    id: "insights-01",
    title: "Analytics Insights",
    category: "analytics",
    description:
      "Cookie-free traffic overview paired with a monotonic cubic dual-series scrubbing chart.",
    render: () => (
      <div className="rounded-[12px] border border-black/[0.06] bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#111111]">
        <InsightsBlock bare />
      </div>
    ),
  },
  {
    id: "github-01",
    title: "Contribution Heatmap",
    category: "analytics",
    description:
      "52-week activity calendar with interactive gooey hover tooltip, glow lights, and twinkle mode.",
    render: () => (
      <div className="overflow-visible rounded-[12px] border border-black/[0.06] bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#111111]">
        <GithubHeatmap bare />
      </div>
    ),
  },
  {
    id: "logos-01",
    title: "Blur Sweeping Logo Cloud",
    category: "marketing",
    description:
      "Social-proof partner strip over a faded dot matrix with staggered left-to-right blur sweep.",
    render: () => (
      <div className="rounded-[12px] border border-black/[0.06] bg-white p-4 dark:border-white/[0.08] dark:bg-[#111111]">
        <BlurSweepLogosDemo bare />
      </div>
    ),
  },
  {
    id: "faq-01",
    title: "FAQ Section",
    category: "marketing",
    description:
      "Accessible single-open accordion section with smooth height expansion and rotating plus triggers.",
    render: () => (
      <div className="rounded-[12px] border border-black/[0.06] bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#111111]">
        <FaqAccordion bare />
      </div>
    ),
  },
  {
    id: "visitor-traffic",
    title: "Visitor Traffic",
    category: "charts",
    description:
      "Smooth dual-series area chart with gradient fills, scrubbing tooltips, and ComposeUI chart tokens.",
    render: () => <VisitorArea />,
  },
  {
    id: "daily-sessions",
    title: "Daily Sessions",
    category: "charts",
    description:
      "Interactive weekly bar chart with sculpted rounded columns and hover readouts.",
    render: () => (
      <BarChart
        title="Daily sessions"
        data={weekData([42, 58, 46, 81, 62, 71, 54])}
      />
    ),
  },
  {
    id: "visitors-donut",
    title: "Visitors by Browser",
    category: "charts",
    description:
      "Interactive donut breakdown with active slice elevation and live center readout.",
    render: () => (
      <div className="rounded-[12px] border border-black/[0.06] bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#111111]">
        <DonutChartDemo />
      </div>
    ),
  },
  {
    id: "sales-goal-gauge",
    title: "Quarterly Goal Gauge",
    category: "charts",
    description:
      "Radial progress gauge with animated arc sweep and live target percentage.",
    render: () => <SalesGoalGauge />,
  },
  {
    id: "hatched-revenue",
    title: "Monthly Revenue",
    category: "charts",
    description:
      "Hatched-pattern bar chart pairing actuals against projected revenue targets.",
    render: () => <HatchedRevenueChart />,
  },
  {
    id: "segmented-metrics",
    title: "Resource Allocation & Velocity",
    category: "charts",
    description:
      "Segmented micro-bar strip for comparing proportional usage across categories.",
    render: () => <SegmentedMetricsChart />,
  },
  {
    id: "contributions-skyline",
    title: "Contributions Skyline",
    category: "charts",
    description:
      "Isometric 3D activity skyline built in SVG with interactive hover highlights.",
    render: () => <ContributionsSkyline />,
  },
  {
    id: "hairline-bar-chart-3d",
    title: "Hairline Bar Chart 3D",
    category: "charts",
    description:
      "Precision hairline 3D isometric bar visualization with responsive autofit scaling.",
    render: () => (
      <div className="flex justify-center rounded-[12px] border border-black/[0.06] bg-white p-5 sm:p-6 dark:border-white/[0.08] dark:bg-[#111111]">
        <AutoFit>
          <HairlineBarChart3D width={600} height={320} />
        </AutoFit>
      </div>
    ),
  },
];

function ViewportIcon({ mode }: { mode: ViewportSize }) {
  if (mode === "desktop") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <rect x="1.75" y="2.75" width="12.5" height="8.5" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
        <path d="M5.5 13.25h5M8 11.25v2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (mode === "tablet") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <rect x="3" y="1.75" width="10" height="12.5" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
        <path d="M7.25 12h1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
      <rect x="4.5" y="1.75" width="7" height="12.5" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M7.25 12h1.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function BlockShowcaseCard({
  block,
  index,
}: {
  block: BlockSpec;
  index: number;
}) {
  const [viewport, setViewport] = useState<ViewportSize>("desktop");
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const cliCommand = `npx compose-ui-cli add ${block.id}`;

  async function handleCopyCli() {
    try {
      await navigator.clipboard.writeText(cliCommand);
      tactile.chime();
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  const widthClass =
    viewport === "mobile"
      ? "max-w-[390px]"
      : viewport === "tablet"
        ? "max-w-[680px]"
        : "max-w-full";

  return (
    <article
      id={block.id}
      style={{ animationDelay: `${index * 45}ms` }}
      className="ai-fade-up flat-card group relative rounded-[18px]"
    >
      <div className="p-4 sm:p-5">
        {/* Block Header Toolbar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bevel-pill rounded-md px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-700 dark:text-zinc-200">
                {block.id}
              </span>
              <h2 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                {block.title}
              </h2>
            </div>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {block.description}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Viewport Width Switcher */}
            <div className="bevel-well hidden items-center gap-0.5 rounded-full p-0.5 md:inline-flex">
              {(["desktop", "tablet", "mobile"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    tactile.tick(mode === "mobile" ? 0.2 : mode === "tablet" ? 0.55 : 0.9, 28);
                    setViewport(mode);
                  }}
                  aria-label={`Preview ${mode} width`}
                  title={
                    mode === "desktop"
                      ? "Desktop (100%)"
                      : mode === "tablet"
                        ? "Tablet (680px)"
                        : "Mobile (390px)"
                  }
                  className={cn(
                    "flex h-6 w-7 cursor-pointer items-center justify-center rounded-full transition-[color,transform] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.94]",
                    viewport === mode
                      ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                      : "text-zinc-400 hover:text-zinc-800 dark:text-zinc-500 dark:hover:text-zinc-200"
                  )}
                >
                  <ViewportIcon mode={mode} />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopyCli}
              className="bevel-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[10px] font-medium text-zinc-700 dark:text-zinc-200"
            >
              {copied ? (
                <>
                  <CheckIcon className="h-3 w-3 text-emerald-500" />
                  <span>Copied</span>
                </>
              ) : (
                <span>{cliCommand}</span>
              )}
            </button>
          </div>
        </div>

        {/* Full-Scale Responsive Block Viewport */}
        <div className="flat-well flex justify-center overflow-visible rounded-[12px] p-3 sm:p-5">
          <div
            className={cn(
              "w-full transition-[max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
              widthClass
            )}
          >
            {block.render()}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function BlocksDirectory() {
  const [category, setCategory] = useState<BlockCategory>("all");

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("category");
    const match = CATEGORY_OPTIONS.find((option) => option.id === requested);
    if (match) setCategory(match.id); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  const visibleBlocks =
    category === "all"
      ? BLOCKS
      : BLOCKS.filter((b) => b.category === category);

  const componentCount = COMPONENTS_CATALOG.filter(
    (item) =>
      item.category !== "charts" &&
      item.slug !== "insights-block" &&
      item.slug !== "github-heatmap" &&
      item.slug !== "logo-cloud" &&
      item.slug !== "testimonial"
  ).length;

  return (
    <div className="mx-auto max-w-4xl px-4 pt-12 pb-20 sm:pt-16">
      <header className="space-y-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[34px] dark:text-zinc-50">
            Blocks
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Ready-to-ship page sections, interactive charts, and full-screen
            application layouts built with ComposeUI. Switch desktop, tablet, or
            mobile widths live.
          </p>
        </div>

        <SegmentedTabs
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={setCategory}
          ariaLabel="Filter UI blocks"
          className="self-start"
        />
      </header>

      <div className="mt-8 space-y-8">
        {visibleBlocks.map((block, idx) => (
          <BlockShowcaseCard
            key={`${category}-${block.id}`}
            block={block}
            index={idx}
          />
        ))}
      </div>

      <div className="mt-12 flex items-center justify-between border-t border-black/[0.06] pt-6 text-xs dark:border-white/[0.08]">
        <span className="text-zinc-500 dark:text-zinc-400">
          Looking for individual primitives?
        </span>
        <Link
          href="/components"
          className="inline-flex items-center gap-1 font-medium text-zinc-900 underline decoration-zinc-400/70 decoration-dotted underline-offset-[4px] hover:text-zinc-950 dark:text-zinc-100"
        >
          <span>Browse all {componentCount} components</span>
          <ArrowRightIcon className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
