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
import FigmaFrame from "@/components/ui/figma-frame";
import SegmentedTabs from "@/components/ui/segmented-tabs";

type AiCategory = "all" | "traces" | "workflow" | "composer";

const categoryTabs: readonly { id: AiCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "traces", label: "Traces" },
  { id: "workflow", label: "Workflow" },
  { id: "composer", label: "Composer" },
];

export default function AiNative() {
  const [category, setCategory] = useState<AiCategory>("all");

  const items = [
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

  const visibleItems =
    category === "all"
      ? items
      : items.filter((item) => item.category === category);

  return (
    <section
      id="ai-native"
      className="w-full scroll-mt-24 px-4 py-10 sm:px-0"
    >
      <div className="mx-auto max-w-4xl px-0 sm:px-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                AI-Native
              </h2>
              <span className="bevel-pill rounded-full px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
                agentic
              </span>
            </div>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Clean, slightly flat primitives with calm motion for AI
              interfaces.
            </p>
          </div>

          <SegmentedTabs
            options={categoryTabs}
            value={category}
            onChange={setCategory}
            ariaLabel="Filter AI-native primitives"
            className="self-start sm:self-auto"
          />
        </div>

        <div className="mt-6 space-y-5">
          {visibleItems.map((item) => (
            <article
              key={item.index}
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
