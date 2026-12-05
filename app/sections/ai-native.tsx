"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ApprovalCardDemo,
  LoadingStateDemo,
  PromptBarDemo,
  StreamingTextDemo,
  TaskRowsDemo,
  ThinkingDemo,
  ToolChipsDemo,
} from "@/components/showcase/ai-native-demos";
import { AiOrbDemo, CodeDiffDemo } from "@/components/showcase/ai-extras";
import { LiveOrbDemo } from "@/components/showcase/live-orb";
import { InlineCitationsDemo } from "@/components/showcase/inline-citations";
import { CoverageScanner } from "@/components/showcase/motion-text-dev";
import FigmaFrame from "@/components/ui/figma-frame";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import SectionHeader from "./section-header";

type AiCategory = "all" | "voice" | "traces" | "workflow" | "composer";

const categoryTabs: readonly { id: AiCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "voice", label: "Voice" },
  { id: "traces", label: "Traces" },
  { id: "workflow", label: "Workflow" },
  { id: "composer", label: "Composer" },
];

export default function AiNative() {
  const [category, setCategory] = useState<AiCategory>("all");

  const items = [
    {
      index: "",
      slug: "ai-orb",
      title: "AI Orb",
      category: "voice" as const,
      description: "Noisy WebGL gradient orb that listens, thinks and speaks.",
      stage: <AiOrbDemo />,
    },
    {
      index: "",
      slug: "live-orb",
      title: "Live Orb",
      category: "voice" as const,
      description: "Assistant face with pill eyes that blink, wander and follow your cursor.",
      stage: <LiveOrbDemo compact />,
    },
    {
      index: "",
      slug: "coverage-scanner",
      title: "Coverage Scanner",
      category: "traces" as const,
      description: "Scan line that de-blurs results as it sweeps, with a live coverage ring.",
      stage: <CoverageScanner />,
    },
    {
      index: "",
      slug: "code-diff",
      title: "Code Diff",
      category: "workflow" as const,
      description: "Agent edit review with unified/split views, accept and reject.",
      stage: <CodeDiffDemo />,
    },
    {
      index: "01",
      slug: "loading-state",
      title: "Loading State",
      category: "traces" as const,
      description: "Pixel-grid loader with shimmer and elapsed time.",
      stage: <LoadingStateDemo />,
    },
    {
      index: "02",
      slug: "thinking",
      title: "Thinking",
      category: "traces" as const,
      description: "Expandable traces — steps, reasoning, search, coding.",
      stage: <ThinkingDemo />,
    },
    {
      index: "03",
      slug: "inline-citations",
      title: "Inline Citations",
      category: "traces" as const,
      description: "Token-streamed answer with sentence spotlight, multi-source hover card, and replay.",
      stage: <InlineCitationsDemo />,
    },
    {
      index: "04",
      slug: "streaming-text",
      title: "Streaming Text",
      category: "traces" as const,
      description: "Streamed answer with inline sources, actions, and follow-ups.",
      stage: <StreamingTextDemo />,
    },
    {
      index: "04",
      slug: "approval-card",
      title: "Approval Card",
      category: "workflow" as const,
      description: "Human-in-the-loop questions the agent asks before acting.",
      stage: <ApprovalCardDemo />,
    },
    {
      index: "05",
      slug: "tool-chips",
      title: "Tool Chips",
      category: "traces" as const,
      description: "Code edits and tool calls as compact chips.",
      stage: <ToolChipsDemo />,
    },
    {
      index: "06",
      slug: "task-rows",
      title: "Task Rows",
      category: "workflow" as const,
      description: "Live agent task status — running, completed, and substeps.",
      stage: <TaskRowsDemo />,
    },
    {
      index: "07",
      slug: "prompt-bar",
      title: "Prompt Bar",
      category: "composer" as const,
      description: "Composer with @ sources popover, model picker, and dictation.",
      stage: <PromptBarDemo defaultSourcesOpen />,
    },
  ];

  const visibleItems = (
    category === "all"
      ? items
      : items.filter((item) => item.category === category)
  ).map((item, i) => ({ ...item, index: String(i + 1).padStart(2, "0") }));

  return (
    <section
      id="ai-native"
      className="w-full scroll-mt-24 px-4 py-12 sm:px-0"
    >
      <div className="mx-auto max-w-4xl px-0 sm:px-4">
        <SectionHeader
          index="02"
          eyebrow="AI-Native"
          count="agentic"
          title="Built for agent interfaces"
          description="Primitives for AI products: a WebGL voice orb, code diff review, thinking traces, streaming answers, approvals and a prompt bar."
          href="/components?category=ai-native"
          cta="Explore AI components"
        >
          <SegmentedTabs
            options={categoryTabs}
            value={category}
            onChange={setCategory}
            ariaLabel="Filter AI-native primitives"
          />
        </SectionHeader>

        <div className="space-y-5">
          {visibleItems.map((item) => (
            <article
              key={item.slug}
              className="group relative rounded-[14px] border border-black/[0.06] bg-white/75 p-4 backdrop-blur-md transition-[border-color,box-shadow] duration-250 hover:border-black/[0.11] hover:shadow-[0_10px_28px_-14px_rgba(0,0,0,0.12)] dark:border-white/[0.08] dark:bg-zinc-900/65 dark:hover:border-white/[0.14]"
            >
              <FigmaFrame radiusLabel="R 14" showDimensions />

              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                    {item.index}
                  </span>
                  <h3 className="text-[13px] font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
                    {item.title}
                  </h3>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {item.description}
                  </span>
                </div>

                <Link
                  href={`/components/${item.slug}`}
                  className="shrink-0 cursor-pointer text-[11px] font-medium text-zinc-600 underline decoration-zinc-400/80 decoration-dotted underline-offset-[4px] transition-colors duration-200 hover:text-zinc-950 hover:decoration-zinc-950 dark:text-zinc-400 dark:decoration-zinc-500/80 dark:hover:text-zinc-50 dark:hover:decoration-zinc-100"
                >
                  Discover more
                </Link>
              </div>

              <div className="ai-stage mt-3.5 flex min-h-[190px] items-center justify-center rounded-[10px] p-5 sm:p-8">
                {item.stage}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
