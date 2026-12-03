"use client";

import Link from "next/link";
import { useState } from "react";
import {
  PromptBarDemo,
  ThinkingDemo,
  ToolChipsDemo,
} from "@/components/showcase/ai-native-demos";
import {
  AttachmentDemo,
  DataTableDemo,
  MessageScrollerDemo,
  QuestionnaireDemo,
  TabsDemo,
  TraceDemo,
} from "@/components/showcase/primitives-data-ai";
import {
  FieldDemo,
  InputOtpDemo,
  PaginationDemo,
  RadioGroupDemo,
  SelectDemo,
} from "@/components/showcase/primitives-inputs";
import { BreadcrumbDemo } from "@/components/showcase/primitives-layout";
import {
  ProgressDemo,
  SidebarDemo,
  ToastDemo,
} from "@/components/showcase/primitives-overlays";
import { SegmentedMetricsChart } from "./extra-charts";
import FigmaFrame from "./figma-frame";
import { ArrowRightIcon, ArrowUpRightIcon } from "./icons";
import SegmentedTabs from "./segmented-tabs";

type BlockCategory = "all" | "ai" | "forms" | "shell" | "telemetry" | "marketing";

const CATEGORY_OPTIONS: readonly { id: BlockCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "ai", label: "AI Flows" },
  { id: "forms", label: "Forms" },
  { id: "shell", label: "App Shell" },
  { id: "telemetry", label: "Telemetry" },
  { id: "marketing", label: "Marketing" },
];

export default function BlocksDirectory() {
  const [category, setCategory] = useState<BlockCategory>("all");

  const blocks = [
    {
      id: "agent-workspace",
      title: "AI Agent Workspace",
      category: "ai" as const,
      description:
        "Execution trace waterfall, tool diff chips, and @mention prompt composer.",
      href: "/components/prompt-bar",
      content: (
        <div className="bevel-well space-y-4 rounded-[10px] p-4 sm:p-5">
          <div className="flex justify-center">
            <TraceDemo />
          </div>
          <ToolChipsDemo />
          <div className="border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
            <PromptBarDemo defaultSourcesOpen={false} />
          </div>
        </div>
      ),
    },
    {
      id: "human-gate",
      title: "Human-in-the-Loop Gate",
      category: "ai" as const,
      description:
        "Reasoning trace paired with interactive multi-option intake confirmation.",
      href: "/components/questionnaire",
      content: (
        <div className="bevel-well space-y-5 rounded-[10px] p-4 sm:p-5">
          <ThinkingDemo />
          <div className="flex justify-center border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
            <QuestionnaireDemo />
          </div>
        </div>
      ),
    },
    {
      id: "live-chat-thread",
      title: "Live Chat Thread",
      category: "ai" as const,
      description:
        "Scrollable message viewport paired with removable composer attachments.",
      href: "/components/message-scroller",
      content: (
        <div className="bevel-well flex flex-col items-center gap-4 rounded-[10px] p-4 sm:p-5">
          <MessageScrollerDemo />
          <AttachmentDemo />
        </div>
      ),
    },
    {
      id: "auth-otp",
      title: "Auth & OTP Verification",
      category: "forms" as const,
      description:
        "Validated username field paired with 6-digit OTP entry and confirmation toast.",
      href: "/components/input-otp",
      content: (
        <div className="bevel-well flex flex-col items-center gap-4 rounded-[10px] p-4 sm:p-5">
          <FieldDemo />
          <InputOtpDemo />
          <ToastDemo />
        </div>
      ),
    },
    {
      id: "preferences-panel",
      title: "Preferences & Controls Panel",
      category: "forms" as const,
      description:
        "Tabbed settings view combining runtime dropdown select and tier radio cards.",
      href: "/components/tabs",
      content: (
        <div className="bevel-well flex flex-col items-center gap-4 rounded-[10px] p-4 sm:p-5">
          <TabsDemo />
          <div className="flex flex-wrap justify-center gap-4">
            <SelectDemo />
            <RadioGroupDemo />
          </div>
        </div>
      ),
    },
    {
      id: "app-shell-table",
      title: "App Sidebar & Data Table",
      category: "shell" as const,
      description:
        "Collapsible workspace rail paired with breadcrumb trail, filterable table, and pagination.",
      href: "/components/data-table",
      content: (
        <div className="bevel-well flex flex-col items-center gap-4 rounded-[10px] p-4 sm:p-5">
          <BreadcrumbDemo />
          <div className="flex w-full flex-col items-center gap-4 sm:flex-row sm:items-start sm:justify-center">
            <SidebarDemo />
            <DataTableDemo />
          </div>
          <PaginationDemo />
        </div>
      ),
    },
    {
      id: "telemetry-strip",
      title: "Resource Telemetry Block",
      category: "telemetry" as const,
      description:
        "Flat budget allocation strip paired with live bundle build progress meter.",
      href: "/components/segmented-metrics",
      content: (
        <div className="bevel-well flex flex-col items-center gap-5 rounded-[10px] p-4">
          <SegmentedMetricsChart bare />
          <ProgressDemo />
        </div>
      ),
    },
    {
      id: "sponsor-wall",
      title: "Sponsor Slot Wall",
      category: "marketing" as const,
      description:
        "Empty interactive dashed squircle slots with expandable concentric booking drawer.",
      href: "/#sponsors",
      content: (
        <div className="bevel-well rounded-[10px] p-4 sm:p-5">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {["Slot 01", "Slot 02", "Slot 03", "Slot 04", "Slot 05", "Add yours"].map(
              (label) => (
                <Link
                  key={label}
                  href="/#sponsors"
                  className="group/slot flex flex-col items-center gap-1.5 text-center"
                >
                  <span className="flex aspect-square w-full items-center justify-center rounded-[14px] border-[1.5px] border-dashed border-zinc-300 bg-white/60 text-zinc-400 transition-all duration-200 group-hover/slot:-translate-y-0.5 group-hover/slot:border-zinc-500 group-hover/slot:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-500 dark:group-hover/slot:border-zinc-400 dark:group-hover/slot:text-zinc-100">
                    <span className="font-mono text-base leading-none">+</span>
                  </span>
                  <span className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                    {label}
                  </span>
                </Link>
              )
            )}
          </div>
        </div>
      ),
    },
  ];

  const visibleBlocks =
    category === "all"
      ? blocks
      : blocks.filter((b) => b.category === category);

  return (
    <div className="mx-auto max-w-2xl px-4 pt-12 pb-20 sm:pt-16">
      <header className="space-y-4">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="bevel-pill rounded-full px-2.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
              {blocks.length} page sections
            </span>
            <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
              drop-in blocks
            </span>
          </div>
          <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[34px] dark:text-zinc-50">
            Blocks
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Multi-component workflows and page sections composed from ComposeUI
            primitives.
          </p>
        </div>

        <SegmentedTabs
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={setCategory}
          ariaLabel="Filter page blocks"
          className="self-start"
        />
      </header>

      <div className="mt-8 space-y-6">
        {visibleBlocks.map((block, idx) => (
          <article
            key={`${category}-${block.id}`}
            style={{ animationDelay: `${idx * 40}ms` }}
            className="ai-fade-up bevel-frame-outer group relative rounded-[14px] p-1"
          >
            <FigmaFrame radiusLabel="R 14" showDimensions />
            <div className="bevel-frame-inner rounded-[10px] p-4">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                      {block.title}
                    </h2>
                    <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                      {block.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    {block.description}
                  </p>
                </div>

                <Link
                  href={block.href}
                  className="bevel-btn inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
                >
                  <span>Inspect</span>
                  <ArrowUpRightIcon className="h-3 w-3" />
                </Link>
              </div>

              {block.content}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-10 flex items-center justify-between border-t border-black/[0.06] pt-6 text-xs dark:border-white/[0.08]">
        <span className="text-zinc-500 dark:text-zinc-400">
          Looking for individual primitives?
        </span>
        <Link
          href="/components"
          className="inline-flex items-center gap-1 font-medium text-zinc-900 underline decoration-zinc-400/70 decoration-dotted underline-offset-[4px] hover:text-zinc-950 dark:text-zinc-100"
        >
          <span>Browse all 80 components</span>
          <ArrowRightIcon className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
