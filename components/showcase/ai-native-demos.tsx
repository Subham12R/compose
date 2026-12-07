"use client";

import { useEffect, useRef, useState } from "react";
import { CornerDownLeftIcon } from "@/components/ui/icons";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { useInView } from "@/lib/use-in-view";

/* -------------------------------------------------------------------------- */
/* Shared Constants & Icons (Single Source of Truth with Homepage)            */
/* -------------------------------------------------------------------------- */

type LoaderMode = "drive" | "dots" | "orbit" | "surfer";
type ThinkingMode = "steps" | "reasoning" | "search" | "coding";
type ComposerShape = "rounded" | "pill";
type TaskViewMode = "capsules" | "list";

const loaderModes: readonly { id: LoaderMode; label: string }[] = [
  { id: "drive", label: "Drive" },
  { id: "dots", label: "Dots" },
  { id: "orbit", label: "Orbit" },
  { id: "surfer", label: "Surfer" },
];

const thinkingModes: readonly { id: ThinkingMode; label: string }[] = [
  { id: "steps", label: "Steps" },
  { id: "reasoning", label: "Reasoning" },
  { id: "search", label: "Search" },
  { id: "coding", label: "Coding" },
];

const composerShapes: readonly { id: ComposerShape; label: string }[] = [
  { id: "rounded", label: "Rounded" },
  { id: "pill", label: "Pill" },
];

const taskViewModes: readonly { id: TaskViewMode; label: string }[] = [
  { id: "capsules", label: "Capsules" },
  { id: "list", label: "List" },
];

export const LOADER_FRAMES: Record<LoaderMode, readonly number[][]> = {
  drive: [
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [1, 4, 7],
  ],
  dots: [
    [0, 4, 8],
    [2, 4, 6],
    [1, 4, 7],
    [3, 4, 5],
  ],
  orbit: [
    [0, 1],
    [1, 2],
    [2, 5],
    [5, 8],
    [8, 7],
    [7, 6],
    [6, 3],
    [3, 0],
  ],
  surfer: [
    [6, 3, 0],
    [7, 4, 1],
    [8, 5, 2],
    [5, 4, 3],
  ],
};

const THINKING_DATA: Record<
  ThinkingMode,
  {
    summary: string;
    items: readonly { text: string; meta?: string }[];
  }
> = {
  steps: {
    summary: "Thought for 4 seconds",
    items: [
      { text: "Reading design briefs" },
      { text: "Scanning token lists" },
      { text: "Comparing bevel specs", meta: "6 primitives" },
      { text: "Writing the component report" },
    ],
  },
  reasoning: {
    summary: "Evaluated 3 surface paths",
    items: [
      { text: "Measured inner/outer ring luminance" },
      { text: "Balanced flat card contrast with soft elevation" },
      { text: "Selected 12px / 8px concentric radius pair" },
    ],
  },
  search: {
    summary: "Queried 4 project files",
    items: [
      { text: "Matched bevel-well in app/globals.css", meta: "12 lines" },
      { text: "Indexed SegmentedTabs in components/ui" },
      { text: "Verified dark mode tokens in layout.tsx" },
    ],
  },
  coding: {
    summary: "Drafted motion primitives",
    items: [
      { text: "Added ai-fade-up & ai-token-in keyframes" },
      { text: "Wired CSS grid-row accordion transitions" },
    ],
  },
};

const STREAM_RESPONSES = [
  {
    beforePill:
      "Concentric bevels are your fastest-growing pattern — interaction retention is up 23% this month and contrast beats flat borders by 8 points.",
    sourceDomain: "compose.subham12r.dev",
    afterPill:
      "Minimal translucent surfaces are trending in the same range.",
  },
  {
    beforePill:
      "Dark surfaces retain crisp hierarchy when inner rings catch subtle 1px top specular light against deep zinc wells.",
    sourceDomain: "compose.subham12r.dev",
    afterPill:
      "Paired with staggered spring reveals, transitions feel grounded and calm.",
  },
  {
    beforePill:
      "Concentric 12px outer frames and 8px inner cards eliminate awkward corner gaps while keeping flat layouts airy.",
    sourceDomain: "compose.subham12r.dev",
    afterPill:
      "Shared CSS utilities keep every primitive consistent across themes.",
  },
] as const;

const FOLLOW_UP_PROMPTS = [
  {
    label: "Which primitives work best in dark mode",
    responseIndex: 1,
  },
  {
    label: "Compare concentric bevels and flat borders",
    responseIndex: 2,
  },
] as const;

const STREAM_SOURCES = [
  { name: "Compose Data", domain: "compose.subham12r.dev", color: "bg-emerald-600" },
  { name: "Motion Index", domain: "motion.dev", color: "bg-blue-600" },
  { name: "Token Basket", domain: "tokens.studio", color: "bg-orange-500" },
] as const;

const APPROVAL_QUESTIONS = [
  {
    prompt: "How many variants should we launch?",
    options: ["Three (core line)", "Five (full suite)", "Just one hero"],
  },
  {
    prompt: "Which surface style should we ship?",
    options: ["Soft flat + bevel", "Translucent glass", "Pure hairline"],
  },
  {
    prompt: "Where should generated primitives live?",
    options: ["components/ui/", "app/sections/", "Preview only"],
  },
] as const;

const TOOL_TRACES = [
  { icon: "spark", label: "Thinking", pill: "Planning the motion schedule..." },
  { icon: "edit", label: "Write 204 lines", pill: "SegmentedTabs.tsx" },
  { icon: "term", label: "Rebuild and verify", pill: "npm run lint" },
  { icon: "file", label: "Read image", pill: "design-spec.png" },
] as const;

const DIFF_CHIPS = [
  {
    file: "globals.css",
    add: "+13",
    del: null,
    meter: ["add", "add", "neutral"] as const,
    addedLine: "+ .ai-shimmer-text { animation: ai-shimmer 2.4s linear infinite; }",
    removedLine: null,
  },
  {
    file: "SegmentedTabs.tsx",
    add: "+74",
    del: "-41",
    meter: ["add", "add", "del"] as const,
    addedLine: "+ pill.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;",
    removedLine: "- pill.style.left = `${btn.offsetLeft}px`;",
  },
  {
    file: "navbar.tsx",
    add: "+8",
    del: "-2",
    meter: ["add", "del", "neutral"] as const,
    addedLine:
      "+ const figmaOp = smoothstep(0.04, 0.18, p) * (1 - smoothstep(0.88, 0.99, p));",
    removedLine: "- const figmaOp = p > 0.1 ? 1 : 0;",
  },
] as const;

const EXTRA_DIFF_CHIPS = [
  {
    file: "hero.tsx",
    add: "+18",
    del: "-4",
    meter: ["add", "add", "del"] as const,
    addedLine: '+ <FigmaFrame radiusLabel="R 12" showDimensions />',
    removedLine: '- <div className="border-t border-black/[0.06]" />',
  },
  {
    file: "ai-native.tsx",
    add: "+312",
    del: null,
    meter: ["add", "add", "add"] as const,
    addedLine: "+ export default function AiNative() { /* 7 interactive primitives */ }",
    removedLine: null,
  },
] as const;

const AGENT_TASKS = [
  {
    id: "vendors",
    step: 1,
    title: "Verified token records",
    meta: "12 primitives",
    status: "Completed" as const,
    substeps: [
      { label: "Matched light and dark contrast IDs", value: "12/12" },
      { label: "Flagged stale utilities", value: "0" },
    ],
  },
  {
    id: "build",
    step: 2,
    title: "Build AI-native task list",
    meta: "7 modules",
    status: "Running" as const,
    substeps: [
      { label: "Reading design export", value: "3 files" },
      { label: "Scoring motion smoothness", value: "68%" },
    ],
  },
  {
    id: "emails",
    step: 3,
    title: "Draft manual snippets",
    meta: "2 messages",
    status: "Completed" as const,
    substeps: [
      { label: "Quick-start CLI command", value: "ready" },
      { label: "Component usage snippet", value: "ready" },
    ],
  },
] as const;

const SOURCE_MENU_ITEMS = [
  { id: "photos", label: "Add photos & files", hint: "Upload from your computer", badge: null, kind: "clip" as const },
  { id: "metrics", label: "Token Metrics", hint: "Motion & contrast metrics", badge: null, kind: "chart" as const },
  { id: "records", label: "Component records", hint: "26 primitives, tags, links", badge: null, kind: "layers" as const },
  { id: "web", label: "Web search", hint: "Real-time docs and specs", badge: null, kind: "globe" as const },
  { id: "figma", label: "Figma", hint: "Design-to-code workflows", badge: null, kind: "figma" as const },
  { id: "slack", label: "Slack", hint: "Read and manage Slack", badge: null, kind: "slack" as const },
  { id: "gmail", label: "Gmail", hint: "Read and manage Gmail", badge: "Connected", kind: "gmail" as const },
] as const;

const MODELS = [
  { id: "compose-1", name: "Compose 1", hint: "Balanced default", context: "128k" },
  { id: "compose-pro", name: "Compose Pro", hint: "Deep reasoning", context: "200k" },
  { id: "compose-fast", name: "Compose Fast", hint: "Low latency", context: "64k" },
] as const;

function ToolTraceIcon({
  kind,
}: {
  kind: (typeof TOOL_TRACES)[number]["icon"];
}) {
  if (kind === "spark") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <path
          d="M8 2L9.3 6.7L14 8L9.3 9.3L8 14L6.7 9.3L2 8L6.7 6.7L8 2Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  if (kind === "edit") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <path
          d="M11.2 2.6a1.4 1.4 0 0 1 2 2l-7.2 7.2-2.7.7.7-2.7 7.2-7.2Z"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="m9.8 4 2.2 2.2" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "term") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
        <path
          d="m3.5 5 3 3-3 3M8 11h4.5"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
      <path
        d="M4 2.5h5.2l2.8 2.8V13.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M9 2.5v3h3"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SourceIcon({ kind }: { kind: (typeof SOURCE_MENU_ITEMS)[number]["kind"] }) {
  let glyph: React.ReactNode;

  if (kind === "figma") {
    glyph = (
      <svg aria-hidden="true" viewBox="0 0 16 16" className="h-[13px] w-[13px]">
        <path d="M5.5 2H8v4H5.5a2 2 0 1 1 0-4Z" fill="#F24E1E" />
        <path d="M8 2h2.5a2 2 0 1 1 0 4H8V2Z" fill="#FF7262" />
        <path d="M5.5 6H8v4H5.5a2 2 0 1 1 0-4Z" fill="#A259FF" />
        <circle cx="10" cy="8" r="2" fill="#1ABCFE" />
        <path d="M5.5 10H8v2a2 2 0 1 1-2.5-2Z" fill="#0ACF83" />
      </svg>
    );
  } else if (kind === "slack") {
    glyph = (
      <svg aria-hidden="true" viewBox="0 0 16 16" className="h-[13px] w-[13px]">
        <path d="M4.3 9.7a1.1 1.1 0 1 1-1.1-1.1h1.1v1.1Zm.6 0a1.1 1.1 0 1 1 2.2 0v2.8a1.1 1.1 0 1 1-2.2 0V9.7Z" fill="#E01E5A" />
        <path d="M6.3 4.3a1.1 1.1 0 1 1 1.1-1.1v1.1H6.3Zm0 .6a1.1 1.1 0 1 1 0 2.2H3.5a1.1 1.1 0 1 1 0-2.2h2.8Z" fill="#36C5F0" />
        <path d="M11.7 6.3a1.1 1.1 0 1 1 1.1 1.1h-1.1V6.3Zm-.6 0a1.1 1.1 0 1 1-2.2 0V3.5a1.1 1.1 0 1 1 2.2 0v2.8Z" fill="#2EB67D" />
        <path d="M9.7 11.7a1.1 1.1 0 1 1-1.1 1.1v-1.1h1.1Zm0-.6a1.1 1.1 0 1 1 0-2.2h2.8a1.1 1.1 0 1 1 0 2.2H9.7Z" fill="#ECB22E" />
      </svg>
    );
  } else if (kind === "gmail") {
    glyph = (
      <svg aria-hidden="true" viewBox="0 0 16 16" className="h-[13px] w-[13px]">
        <path d="M1.8 4.8v6.9c0 .44.36.8.8.8H4V7.2L1.8 5.5v-.7Z" fill="#4285F4" />
        <path d="M14.2 4.8v6.9a.8.8 0 0 1-.8.8H12V7.2l2.2-1.7v-.7Z" fill="#34A853" />
        <path d="M12 7.2V3.8l-4 3-4-3v3.4l4 3 4-3Z" fill="#EA4335" />
        <path d="M1.8 4.8V4a1 1 0 0 1 1.6-.8L4 3.8v3.4L1.8 5.5v-.7Z" fill="#C5221F" />
        <path d="M14.2 4.8V4a1 1 0 0 0-1.6-.8L12 3.8v3.4l2.2-1.7v-.7Z" fill="#FBBC05" />
      </svg>
    );
  } else if (kind === "clip") {
    glyph = (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-[13px] w-[13px] text-zinc-600 dark:text-zinc-300">
        <path d="M11.5 5.5 6.8 10.2a1.75 1.75 0 1 1-2.48-2.48l5.3-5.3a2.75 2.75 0 0 1 3.89 3.89l-5.6 5.6a3.75 3.75 0 0 1-5.3-5.3l4.6-4.6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      </svg>
    );
  } else if (kind === "chart") {
    glyph = (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-[13px] w-[13px] text-zinc-600 dark:text-zinc-300">
        <path d="M2.5 13.5h11M4.5 11V7M8 11V4M11.5 11V8.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      </svg>
    );
  } else if (kind === "layers") {
    glyph = (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-[13px] w-[13px] text-zinc-600 dark:text-zinc-300">
        <path d="m8 2.5 5.5 3-5.5 3-5.5-3 5.5-3ZM2.5 8.5 8 11.5l5.5-3M2.5 11.2 8 14l5.5-2.8" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  } else {
    glyph = (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-[13px] w-[13px] text-zinc-600 dark:text-zinc-300">
        <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.35" />
        <path d="M2.8 8h10.4M8 2.5c1.6 1.5 1.6 9.5 0 11M8 2.5c-1.6 1.5-1.6 9.5 0 11" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    );
  }

  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] border border-black/[0.06] bg-gradient-to-b from-white to-zinc-100/80 shadow-[0_1px_2px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-white/[0.08] dark:from-zinc-800 dark:to-zinc-900/90 dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.12)]">
      {glyph}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* 01 Loading State                                                           */
/* -------------------------------------------------------------------------- */

export function LoadingStateDemo() {
  const [loaderMode, setLoaderMode] = useState<LoaderMode>("drive");
  const [tick, setTick] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(rootRef);

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const id = window.setInterval(() => {
      setTick((t) => (t + 1) % 600);
    }, 120);
    return () => window.clearInterval(id);
  }, [inView]);

  const loaderPattern = LOADER_FRAMES[loaderMode];
  const activeCells = loaderPattern[tick % loaderPattern.length];
  const elapsedSeconds = ((tick % 100) * 0.12).toFixed(1);

  return (
    <div ref={rootRef} className="flex flex-col items-center justify-between gap-6 py-4">
      <div className="flex items-center gap-3 py-4" role="status">
        <div aria-hidden="true" className="grid h-4 w-4 grid-cols-3 gap-[2px]">
          {Array.from({ length: 9 }, (_, i) => {
            const lit = activeCells.includes(i);
            return (
              <span
                key={i}
                style={lit ? { background: "var(--comp-solid)" } : undefined}
                className={`rounded-[1px] transition-all duration-150 ${
                  lit
                    ? "scale-100"
                    : "scale-75 bg-zinc-300/60 dark:bg-zinc-700/60"
                }`}
              />
            );
          })}
        </div>
        <span className="ai-shimmer-text text-xs font-medium tracking-tight">
          Churning
        </span>
        <span className="font-mono text-[11px] text-zinc-500 tabular-nums dark:text-zinc-400">
          {elapsedSeconds}s
        </span>
      </div>

      <SegmentedTabs
        options={loaderModes}
        value={loaderMode}
        onChange={setLoaderMode}
        ariaLabel="Loader animation pattern"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 02 Thinking                                                                */
/* -------------------------------------------------------------------------- */

export function ThinkingDemo() {
  const [thinkingOpen, setThinkingOpen] = useState(true);
  const [thinkingMode, setThinkingMode] = useState<ThinkingMode>("steps");

  return (
    <div className="flex w-full flex-col items-center gap-5 py-2">
      <div className="w-full max-w-sm">
        <button
          type="button"
          onClick={() => setThinkingOpen((prev) => !prev)}
          aria-expanded={thinkingOpen}
          className="group/think flex cursor-pointer items-center gap-2.5 text-left text-xs font-medium transition-opacity hover:opacity-85"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform duration-300 group-hover/think:rotate-45 dark:text-zinc-500"
          >
            <path
              d="M8 1.5L9.5 6.5L14.5 8L9.5 9.5L8 14.5L6.5 9.5L1.5 8L6.5 6.5L8 1.5Z"
              fill="currentColor"
            />
          </svg>
          <span className="ai-shimmer-text font-medium">
            {THINKING_DATA[thinkingMode].summary}
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className={`h-3 w-3 text-zinc-400 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] dark:text-zinc-500 ${
              thinkingOpen ? "rotate-180" : "rotate-0"
            }`}
          >
            <path
              d="M4 6L8 10L12 6"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            thinkingOpen
              ? "mt-3 grid-rows-[1fr] opacity-100"
              : "mt-0 grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <ul
              key={thinkingMode}
              className="ml-[6px] space-y-2 border-l border-zinc-200/90 pl-4 dark:border-zinc-800"
            >
              {THINKING_DATA[thinkingMode].items.map((row, idx) => (
                <li
                  key={row.text}
                  style={{ animationDelay: `${idx * 60}ms` }}
                  className="ai-fade-up flex items-center gap-2 text-xs text-zinc-800 dark:text-zinc-200"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className="h-3 w-3 shrink-0 text-zinc-400 dark:text-zinc-500"
                  >
                    <path
                      d="M3.5 8.5L6.5 11.5L12.5 5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{row.text}</span>
                  {row.meta && (
                    <span className="text-zinc-400 dark:text-zinc-500">
                      {row.meta}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <SegmentedTabs
        options={thinkingModes}
        value={thinkingMode}
        onChange={(mode) => {
          setThinkingMode(mode);
          setThinkingOpen(true);
        }}
        ariaLabel="Thinking trace mode"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 03 Streaming Text                                                          */
/* -------------------------------------------------------------------------- */

export function StreamingTextDemo() {
  const [streamIndex, setStreamIndex] = useState(0);
  const [streamRun, setStreamRun] = useState(0);
  const [visibleWords, setVisibleWords] = useState(999);
  const [streamCopied, setStreamCopied] = useState(false);
  const [feedbackVote, setFeedbackVote] = useState<"up" | "down" | null>(null);
  const [showSources, setShowSources] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const activeStream = STREAM_RESPONSES[streamIndex];
  const beforeWords = activeStream.beforePill.split(" ");
  const afterWords = activeStream.afterPill.split(" ");
  const totalWords = beforeWords.length + afterWords.length;

  useEffect(() => {
    if (streamRun === 0) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const id = window.setInterval(() => {
      setVisibleWords((count) => {
        if (count >= totalWords) {
          window.clearInterval(id);
          return count;
        }
        return count + 1;
      });
    }, 45);
    return () => window.clearInterval(id);
  }, [streamRun, totalWords]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  function triggerStream(nextIndex: number) {
    setStreamIndex(nextIndex);
    setVisibleWords(1);
    setStreamRun((r) => r + 1);
    setFeedbackVote(null);
  }

  async function handleCopyStream() {
    const full = `${activeStream.beforePill} (${activeStream.sourceDomain}) ${activeStream.afterPill}`;
    try {
      await navigator.clipboard.writeText(full);
      setStreamCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setStreamCopied(false);
      }, 1500);
    } catch {
      setStreamCopied(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-4 py-1">
      <p className="text-[13px] leading-[1.65] text-zinc-900 dark:text-zinc-100">
        {beforeWords.slice(0, visibleWords).map((word, idx) => (
          <span
            key={`${streamRun}-b-${idx}`}
            className={streamRun > 0 ? "ai-token-in inline" : "inline"}
          >
            {word}{" "}
          </span>
        ))}
        {visibleWords >= beforeWords.length && (
          <>
            <span className="bevel-pill inline-flex translate-y-[1px] items-center gap-1.5 rounded-md px-1.5 py-[1px] align-baseline font-mono text-[11px] text-zinc-700 dark:text-zinc-200">
              <span className="inline-block h-2 w-2 rounded-xs bg-emerald-600" />
              <span>{activeStream.sourceDomain}</span>
            </span>{" "}
          </>
        )}
        {visibleWords > beforeWords.length &&
          afterWords
            .slice(0, visibleWords - beforeWords.length)
            .map((word, idx) => (
              <span
                key={`${streamRun}-a-${idx}`}
                className={streamRun > 0 ? "ai-token-in inline" : "inline"}
              >
                {word}{" "}
              </span>
            ))}
      </p>

      <div className="flex flex-wrap items-center gap-3 text-zinc-400 dark:text-zinc-500">
        <button
          type="button"
          onClick={handleCopyStream}
          aria-label="Copy response"
          className="cursor-pointer rounded p-1 transition-colors hover:bg-black/[0.04] hover:text-zinc-800 dark:hover:bg-white/[0.06] dark:hover:text-zinc-200"
        >
          {streamCopied ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
            >
              <path
                d="M3.5 8.5L6.5 11.5L12.5 5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
              <rect
                x="5.5"
                y="5.5"
                width="7.5"
                height="7.5"
                rx="1.5"
                stroke="currentColor"
                strokeWidth="1.3"
              />
              <path
                d="M10.5 3.5H4.5C3.67 3.5 3 4.17 3 5V11"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>

        <button
          type="button"
          onClick={() => triggerStream((streamIndex + 1) % STREAM_RESPONSES.length)}
          aria-label="Regenerate response"
          className="group/regen cursor-pointer rounded p-1 transition-colors hover:bg-black/[0.04] hover:text-zinc-800 dark:hover:bg-white/[0.06] dark:hover:text-zinc-200"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover/regen:rotate-90"
          >
            <path
              d="M13 8a5 5 0 1 1-1.35-3.42M13 2.75v2.4h-2.4"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => setFeedbackVote((v) => (v === "up" ? null : "up"))}
          aria-label="Helpful"
          aria-pressed={feedbackVote === "up"}
          className={`cursor-pointer rounded p-1 transition-all hover:bg-black/[0.04] active:scale-90 dark:hover:bg-white/[0.06] ${
            feedbackVote === "up"
              ? "text-zinc-950 dark:text-zinc-100"
              : "hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
            <path
              d="M5.5 7.5 7.7 2.8a1.2 1.2 0 0 1 2.2.7V6h2.7a1.2 1.2 0 0 1 1.18 1.44l-.75 4A1.5 1.5 0 0 1 11.55 12.6H5.5m0-5.1v5.1m0-5.1H3.4a.9.9 0 0 0-.9.9v3.3a.9.9 0 0 0 .9.9h2.1"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => setFeedbackVote((v) => (v === "down" ? null : "down"))}
          aria-label="Not helpful"
          aria-pressed={feedbackVote === "down"}
          className={`cursor-pointer rounded p-1 transition-all hover:bg-black/[0.04] active:scale-90 dark:hover:bg-white/[0.06] ${
            feedbackVote === "down"
              ? "text-zinc-950 dark:text-zinc-100"
              : "hover:text-zinc-800 dark:hover:text-zinc-200"
          }`}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
            <path
              d="M5.5 8.5 7.7 13.2a1.2 1.2 0 0 0 2.2-.7V10h2.7a1.2 1.2 0 0 0 1.18-1.44l-.75-4A1.5 1.5 0 0 0 11.55 3.4H5.5m0 5.1V3.4m0 5.1H3.4a.9.9 0 0 1-.9-.9V4.3a.9.9 0 0 1 .9-.9h2.1"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => setShowSources((s) => !s)}
          className="flex cursor-pointer items-center gap-2 rounded-full py-0.5 pr-1.5 pl-0.5 transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
        >
          <span className="flex -space-x-1.5">
            {STREAM_SOURCES.map((src) => (
              <span
                key={src.name}
                className={`h-4 w-4 rounded-full border-[1.5px] border-zinc-100 dark:border-zinc-900 ${src.color}`}
              />
            ))}
          </span>
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            10 sources
          </span>
        </button>
      </div>

      {showSources && (
        <div className="ai-fade-up flex flex-wrap gap-1.5">
          {STREAM_SOURCES.map((src) => (
            <span
              key={src.name}
              className="ai-card inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] text-zinc-700 dark:text-zinc-300"
            >
              <span className={`h-2 w-2 rounded-full ${src.color}`} />
              <span className="font-medium">{src.name}</span>
              <span className="font-mono text-[10px] text-zinc-400">
                {src.domain}
              </span>
            </span>
          ))}
        </div>
      )}

      <div className="space-y-1.5 pt-1">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Follow-ups
        </p>
        <div className="space-y-1">
          {FOLLOW_UP_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => triggerStream(item.responseIndex)}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs text-zinc-800 transition-all duration-200 hover:translate-x-0.5 hover:bg-black/[0.035] dark:text-zinc-200 dark:hover:bg-white/[0.05]"
            >
              <span className="shrink-0 text-zinc-400 dark:text-zinc-500">
                <CornerDownLeftIcon className="h-3 w-3" />
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 04 Approval Card                                                           */
/* -------------------------------------------------------------------------- */

export function ApprovalCardDemo() {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [customInput, setCustomInput] = useState("");
  const [approved, setApproved] = useState(false);

  const currentQuestion = APPROVAL_QUESTIONS[stepIndex];
  const currentAnswer = answers[stepIndex] ?? "";
  const hasAnswer = Boolean(currentAnswer.trim());

  return (
    <div className="mx-auto w-full max-w-sm py-2">
      <div className="bevel-frame-outer rounded-[14px] p-1">
        <div className="bevel-frame-inner rounded-[10px] p-4">
          {approved ? (
            <div className="ai-fade-up flex flex-col items-start gap-2.5 py-1">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900 text-[10px] text-white dark:bg-zinc-100 dark:text-zinc-950">
                  ✓
                </span>
                <span className="text-[13px] font-medium text-zinc-950 dark:text-zinc-50">
                  Preferences confirmed
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {Object.values(answers).join(" · ") || "Default configuration"}
              </p>
              <button
                type="button"
                onClick={() => {
                  setApproved(false);
                  setStepIndex(0);
                  setAnswers({});
                  setCustomInput("");
                }}
                className="bevel-btn mt-1 cursor-pointer rounded-[8px] px-3 py-1 text-xs font-medium"
              >
                Reset
              </button>
            </div>
          ) : (
            <div key={stepIndex} className="ai-fade-up">
              <div className="flex items-start justify-between gap-3">
                <h4 className="text-[14px] font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
                  {currentQuestion.prompt}
                </h4>
                <button
                  type="button"
                  onClick={() => setApproved(true)}
                  aria-label="Dismiss approval prompt"
                  className="cursor-pointer rounded p-0.5 text-zinc-400 transition-colors hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200"
                >
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                    <path
                      d="M4.5 4.5l7 7m0-7-7 7"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>

              <div className="mt-3.5 space-y-2">
                {currentQuestion.options.map((opt) => {
                  const selected = currentAnswer === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [stepIndex]: opt,
                        }))
                      }
                      className="group/opt flex w-full cursor-pointer items-center gap-2.5 py-0.5 text-left text-[13px] transition-colors"
                    >
                      <span
                        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors duration-150 ${
                          selected
                            ? "border-zinc-900 dark:border-zinc-100"
                            : "border-zinc-300 group-hover/opt:border-zinc-500 dark:border-zinc-700 dark:group-hover/opt:border-zinc-500"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full bg-zinc-900 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-zinc-100 ${
                            selected ? "scale-100" : "scale-0"
                          }`}
                        />
                      </span>
                      <span
                        className={
                          selected
                            ? "font-medium text-zinc-950 dark:text-zinc-50"
                            : "text-zinc-600 group-hover/opt:text-zinc-950 dark:text-zinc-400 dark:group-hover/opt:text-zinc-100"
                        }
                      >
                        {opt}
                      </span>
                    </button>
                  );
                })}

                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomInput(val);
                    if (val.trim()) {
                      setAnswers((prev) => ({
                        ...prev,
                        [stepIndex]: val,
                      }));
                    }
                  }}
                  placeholder="Something else..."
                  aria-label="Custom approval answer"
                  className="mt-1 w-full bg-transparent pl-[28px] text-[13px] text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
              </div>

              <div className="mt-5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-zinc-400 dark:text-zinc-500">
                  <button
                    type="button"
                    disabled={stepIndex === 0}
                    onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                    aria-label="Previous question"
                    className="cursor-pointer rounded p-1 transition-colors hover:text-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-zinc-200"
                  >
                    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3">
                      <path
                        d="M4 10l4-4 4 4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                  <span className="font-mono text-[11px] font-medium text-zinc-500 tabular-nums dark:text-zinc-400">
                    {stepIndex + 1}/{APPROVAL_QUESTIONS.length}
                  </span>
                  <button
                    type="button"
                    disabled={stepIndex === APPROVAL_QUESTIONS.length - 1}
                    onClick={() =>
                      setStepIndex((i) => Math.min(APPROVAL_QUESTIONS.length - 1, i + 1))
                    }
                    aria-label="Next question"
                    className="cursor-pointer rounded p-1 transition-colors hover:text-zinc-700 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-zinc-200"
                  >
                    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3">
                      <path
                        d="M4 6l4 4 4-4"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (stepIndex < APPROVAL_QUESTIONS.length - 1) {
                        setStepIndex((i) => i + 1);
                      } else {
                        setApproved(true);
                      }
                    }}
                    className="bevel-btn cursor-pointer rounded-[9px] px-3 py-1.5 text-xs font-medium"
                  >
                    Skip
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (stepIndex < APPROVAL_QUESTIONS.length - 1) {
                        setStepIndex((i) => i + 1);
                      } else {
                        setApproved(true);
                      }
                    }}
                    className={`bevel-btn-primary cursor-pointer rounded-[9px] px-3.5 py-1.5 text-xs font-medium ${
                      hasAnswer ? "opacity-100" : "opacity-85"
                    }`}
                  >
                    Continue
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 05 Tool Chips                                                              */
/* -------------------------------------------------------------------------- */

export function ToolChipsDemo() {
  const [toolsExpanded, setToolsExpanded] = useState(true);
  const [showMoreDiffs, setShowMoreDiffs] = useState(false);
  const [selectedDiffFile, setSelectedDiffFile] = useState<string | null>(
    DIFF_CHIPS[1].file
  );

  return (
    <div className="mx-auto w-full max-w-md py-1">
      <button
        type="button"
        aria-expanded={toolsExpanded}
        onClick={() => setToolsExpanded((prev) => !prev)}
        className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        <span className="flex h-4 w-4 shrink-0 items-center justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className={`h-3 w-3 transition-transform duration-200 ${
              toolsExpanded ? "rotate-0" : "-rotate-90"
            }`}
          >
            <path
              d="M4 6l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span>4 tool calls, 2 messages</span>
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          toolsExpanded
            ? "mt-3 grid-rows-[1fr] opacity-100"
            : "mt-0 grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-2">
            {TOOL_TRACES.map((row, idx) => (
              <div
                key={row.label}
                style={{ animationDelay: `${idx * 55}ms` }}
                className="ai-fade-up flex items-center gap-2.5 text-xs"
              >
                <span className="flex h-4 w-4 shrink-0 items-center justify-center text-zinc-400 dark:text-zinc-500">
                  <ToolTraceIcon kind={row.icon} />
                </span>
                <span className="shrink-0 font-medium text-zinc-900 dark:text-zinc-100">
                  {row.label}
                </span>
                <span className="truncate rounded-md border border-black/[0.05] bg-black/[0.025] px-2 py-0.5 font-mono text-[11px] text-zinc-500 dark:border-white/[0.07] dark:bg-white/[0.04] dark:text-zinc-400">
                  {row.pill}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3.5 border-t border-black/[0.06] pt-3 dark:border-white/[0.07]">
            <div className="flex flex-wrap items-center gap-2">
              {[...DIFF_CHIPS, ...(showMoreDiffs ? EXTRA_DIFF_CHIPS : [])].map(
                (chip, idx) => {
                  const isSelected = selectedDiffFile === chip.file;
                  return (
                    <button
                      key={chip.file}
                      type="button"
                      onClick={() =>
                        setSelectedDiffFile((prev) =>
                          prev === chip.file ? null : chip.file
                        )
                      }
                      style={{ animationDelay: `${idx * 45}ms` }}
                      className={`ai-fade-up inline-flex cursor-pointer items-center gap-2 rounded-[9px] px-2.5 py-1.5 font-mono text-[11px] transition-all ${
                        isSelected
                          ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                          : "bevel-btn text-zinc-800 dark:text-zinc-200"
                      }`}
                    >
                      <ToolTraceIcon kind="file" />
                      <span>{chip.file}</span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {chip.add}
                      </span>
                      {chip.del && (
                        <span className="text-rose-500 dark:text-rose-400">
                          {chip.del}
                        </span>
                      )}
                      <span aria-hidden="true" className="ml-0.5 flex items-center gap-[2px]">
                        {chip.meter.map((block, bIdx) => (
                          <span
                            key={bIdx}
                            className={`h-[4px] w-[4px] rounded-[1px] ${
                              block === "add"
                                ? "bg-emerald-500"
                                : block === "del"
                                  ? "bg-rose-500"
                                  : "bg-zinc-300 dark:bg-zinc-700"
                            }`}
                          />
                        ))}
                      </span>
                    </button>
                  );
                }
              )}

              <button
                type="button"
                onClick={() => setShowMoreDiffs((m) => !m)}
                className="cursor-pointer px-1.5 py-1 font-mono text-[11px] text-zinc-500 underline decoration-zinc-400/70 decoration-dotted underline-offset-[4px] transition-colors hover:text-zinc-950 hover:decoration-zinc-950 dark:text-zinc-400 dark:decoration-zinc-500/70 dark:hover:text-zinc-100 dark:hover:decoration-zinc-100"
              >
                {showMoreDiffs ? "show less" : "+2 more"}
              </button>
            </div>

            {selectedDiffFile && (
              <div
                key={selectedDiffFile}
                className="bevel-well ai-fade-up mt-2.5 space-y-1 rounded-[8px] px-3 py-2 font-mono text-[10px]"
              >
                {(() => {
                  const activeChip = [...DIFF_CHIPS, ...EXTRA_DIFF_CHIPS].find(
                    (c) => c.file === selectedDiffFile
                  );
                  if (!activeChip) return null;
                  return (
                    <>
                      {activeChip.removedLine && (
                        <div className="truncate text-rose-600 dark:text-rose-400">
                          {activeChip.removedLine}
                        </div>
                      )}
                      <div className="truncate text-emerald-700 dark:text-emerald-400">
                        {activeChip.addedLine}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 06 Task Rows                                                               */
/* -------------------------------------------------------------------------- */

export function TaskRowsDemo() {
  const [expandedTask, setExpandedTask] = useState<string>(AGENT_TASKS[1].id);
  const [taskView, setTaskView] = useState<TaskViewMode>("capsules");

  return (
    <div className="flex w-full flex-col items-center gap-4 py-1">
      <div
        className={`w-full max-w-md transition-all duration-300 ${
          taskView === "capsules"
            ? "space-y-2.5"
            : "ai-card divide-y divide-black/[0.06] rounded-2xl dark:divide-white/[0.07]"
        }`}
      >
        {AGENT_TASKS.map((task) => {
          const isOpen = expandedTask === task.id;
          return (
            <div
              key={task.id}
              className={
                taskView === "capsules" ? "bevel-surface rounded-[20px] px-4 py-3" : "px-4 py-3"
              }
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                  setExpandedTask((prev) => (prev === task.id ? "" : task.id))
                }
                className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {task.status === "Completed" ? (
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3">
                        <path
                          d="M3.5 8.5L6.5 11.5L12.5 5"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  ) : (
                    <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        className="ai-ring-spin absolute inset-0 h-5 w-5"
                      >
                        <circle
                          cx="10"
                          cy="10"
                          r="8.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          className="text-zinc-200 dark:text-zinc-800"
                        />
                        <path
                          d="M10 1.5A8.5 8.5 0 0 1 18.5 10"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          className="text-zinc-700 dark:text-zinc-200"
                        />
                      </svg>
                      <span className="text-[10px] font-medium text-zinc-700 dark:text-zinc-200">
                        {task.step}
                      </span>
                    </span>
                  )}

                  <span className="truncate text-[13px] font-medium text-zinc-950 dark:text-zinc-50">
                    {task.title}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {task.meta}
                  </span>
                  {task.status === "Completed" && (
                    <span className="bevel-pill rounded-full px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                      Completed
                    </span>
                  )}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className={`h-3 w-3 text-zinc-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                  >
                    <path
                      d="M4 6l4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </button>

              <div
                className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen
                    ? "mt-3 grid-rows-[1fr] opacity-100"
                    : "mt-0 grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="ml-[9px] space-y-2 border-l border-zinc-200 pl-4 dark:border-zinc-800">
                    {task.substeps.map((sub) => (
                      <div
                        key={sub.label}
                        className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400"
                      >
                        <span>{sub.label}</span>
                        <span className="font-mono text-[11px]">{sub.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <SegmentedTabs
        options={taskViewModes}
        value={taskView}
        onChange={setTaskView}
        ariaLabel="Task row layout mode"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 07 Prompt Bar                                                              */
/* -------------------------------------------------------------------------- */

export function PromptBarDemo({
  defaultSourcesOpen = true,
}: {
  defaultSourcesOpen?: boolean;
}) {
  const [promptText, setPromptText] = useState("@");
  const [sourcesOpen, setSourcesOpen] = useState(defaultSourcesOpen);
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [modelIdx, setModelIdx] = useState(1);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [dictating, setDictating] = useState(false);
  const [composerShape, setComposerShape] = useState<ComposerShape>("rounded");
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const modelDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!modelMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        modelDropdownRef.current &&
        !modelDropdownRef.current.contains(event.target as Node)
      ) {
        setModelMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModelMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [modelMenuOpen]);

  const atQuery = promptText.startsWith("@")
    ? promptText.slice(1).trim().toLowerCase()
    : "";
  const filteredSources = atQuery
    ? SOURCE_MENU_ITEMS.filter(
        (s) =>
          s.label.toLowerCase().includes(atQuery) ||
          s.hint.toLowerCase().includes(atQuery)
      )
    : SOURCE_MENU_ITEMS;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-3 py-1">
      {/* Floating @ sources popover */}
      <div
        className={`w-full origin-bottom transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          sourcesOpen
            ? "max-h-[380px] translate-y-0 scale-100 opacity-100"
            : "pointer-events-none max-h-0 translate-y-2 scale-[0.98] overflow-hidden opacity-0"
        }`}
      >
        <div className="bevel-frame-outer rounded-[12px] p-1">
          <div className="bevel-frame-inner rounded-[8px] p-1.5">
            <div className="space-y-0.5">
              {filteredSources.map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => {
                    setSelectedSources((prev) =>
                      prev.includes(src.label) ? prev : [...prev, src.label]
                    );
                    setPromptText("");
                    setSourcesOpen(false);
                  }}
                  className="group/row flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2 py-1.5 text-left transition-all duration-150 hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <SourceIcon kind={src.kind} />
                    <span className="shrink-0 text-xs font-medium text-zinc-900 dark:text-zinc-100">
                      {src.label}
                    </span>
                    <span className="truncate text-xs text-zinc-400 dark:text-zinc-500">
                      {src.hint}
                    </span>
                  </div>
                  {src.badge ? (
                    <span className="bevel-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>{src.badge}</span>
                    </span>
                  ) : (
                    <kbd className="bevel-pill inline-flex shrink-0 items-center justify-center rounded-[4px] px-1.5 py-[2px] text-zinc-400 opacity-0 transition-opacity duration-150 group-hover/row:opacity-100 dark:text-zinc-500">
                      <CornerDownLeftIcon className="h-2.5 w-2.5" />
                    </kbd>
                  )}
                </button>
              ))}
            </div>
            <div className="mt-1.5 border-t border-black/[0.05] px-2 pt-2 pb-1 text-[11px] text-zinc-400 dark:border-white/[0.06] dark:text-zinc-500">
              Type to search sources &amp; files
            </div>
          </div>
        </div>
      </div>

      {/* Composer bar */}
      <div className="w-full">
        <div
          className={`bevel-frame-outer p-1 transition-all duration-250 ${
            composerShape === "pill" ? "rounded-full" : "rounded-[12px]"
          }`}
        >
          <div
            className={`bevel-frame-inner flex flex-col gap-1.5 p-1.5 transition-all duration-250 ${
              composerShape === "pill" ? "rounded-full" : "rounded-[8px]"
            }`}
          >
            {selectedSources.length > 0 && (
              <div className="flex flex-wrap gap-1 px-2 pt-0.5">
                {selectedSources.map((src) => (
                  <span
                    key={src}
                    className="bevel-pill inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    <span>@{src}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedSources((prev) => prev.filter((item) => item !== src))
                      }
                      aria-label={`Remove ${src}`}
                      className="cursor-pointer text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSourcesOpen((o) => {
                    const next = !o;
                    if (next) setModelMenuOpen(false);
                    return next;
                  });
                }}
                aria-label="Toggle sources popover"
                aria-expanded={sourcesOpen}
                className={`bevel-btn flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center ${
                  composerShape === "pill" ? "rounded-full" : "rounded-[7px]"
                }`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    sourcesOpen ? "rotate-45" : "rotate-0"
                  }`}
                >
                  <path
                    d="M8 3.5v9M3.5 8h9"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>

              <input
                type="text"
                value={promptText}
                onChange={(e) => {
                  const val = e.target.value;
                  setPromptText(val);
                  if (val.startsWith("@")) {
                    setSourcesOpen(true);
                    setModelMenuOpen(false);
                  }
                }}
                placeholder="Write a message…"
                aria-label="AI prompt composer"
                className="min-w-0 flex-1 bg-transparent px-1.5 text-xs text-zinc-950 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-50 dark:placeholder:text-zinc-500"
              />

              <div ref={modelDropdownRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setModelMenuOpen((open) => {
                      const next = !open;
                      if (next) setSourcesOpen(false);
                      return next;
                    });
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={modelMenuOpen}
                  aria-label="Select model"
                  className={`bevel-btn flex h-7 cursor-pointer items-center gap-1.5 px-2.5 text-[11px] font-medium ${
                    composerShape === "pill" ? "rounded-full" : "rounded-[7px]"
                  }`}
                >
                  <span className="leading-none">{MODELS[modelIdx].name}</span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className={`h-3 w-3 shrink-0 text-zinc-400 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] dark:text-zinc-500 ${
                      modelMenuOpen ? "rotate-180" : "rotate-0"
                    }`}
                  >
                    <path
                      d="M4 6l4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                <div
                  role="listbox"
                  aria-label="Available models"
                  className={`absolute right-0 bottom-full z-30 mb-2 w-48 origin-bottom-right transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    modelMenuOpen
                      ? "translate-y-0 scale-100 opacity-100"
                      : "pointer-events-none translate-y-1 scale-95 opacity-0"
                  }`}
                >
                  <div className="bevel-frame-outer rounded-[12px] p-1">
                    <div className="bevel-frame-inner space-y-0.5 rounded-[8px] p-1">
                      {MODELS.map((model, idx) => {
                        const selected = modelIdx === idx;
                        return (
                          <button
                            key={model.id}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => {
                              setModelIdx(idx);
                              setModelMenuOpen(false);
                            }}
                            className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2 py-1.5 text-left transition-colors duration-150 ${
                              selected
                                ? "bg-black/[0.05] dark:bg-white/[0.08]"
                                : "hover:bg-black/[0.035] dark:hover:bg-white/[0.05]"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-medium text-zinc-950 dark:text-zinc-50">
                                  {model.name}
                                </span>
                                <span className="font-mono text-[9px] text-zinc-400 dark:text-zinc-500">
                                  {model.context}
                                </span>
                              </div>
                              <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                                {model.hint}
                              </p>
                            </div>

                            <svg
                              aria-hidden="true"
                              viewBox="0 0 16 16"
                              fill="none"
                              className={`h-3.5 w-3.5 shrink-0 text-zinc-900 transition-opacity duration-150 dark:text-zinc-100 ${
                                selected ? "opacity-100" : "opacity-0"
                              }`}
                            >
                              <path
                                d="M3.5 8.5L6.5 11.5L12.5 5"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDictating((d) => !d)}
                aria-label="Toggle dictation"
                aria-pressed={dictating}
                className={`bevel-btn flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center ${
                  composerShape === "pill" ? "rounded-full" : "rounded-[7px]"
                } ${dictating ? "!text-emerald-600 dark:!text-emerald-400" : ""}`}
              >
                {dictating ? (
                  <span className="flex h-3 items-center gap-[2px]">
                    <span
                      className="ai-wave-bar h-full w-[2px] rounded-full bg-current"
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className="ai-wave-bar h-full w-[2px] rounded-full bg-current"
                      style={{ animationDelay: "180ms" }}
                    />
                    <span
                      className="ai-wave-bar h-full w-[2px] rounded-full bg-current"
                      style={{ animationDelay: "360ms" }}
                    />
                  </span>
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                    <rect
                      x="6"
                      y="2.5"
                      width="4"
                      height="7"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="1.35"
                    />
                    <path
                      d="M4 8.5a4 4 0 0 0 8 0M8 12.5v1.5"
                      stroke="currentColor"
                      strokeWidth="1.35"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  const msg =
                    promptText.trim() && promptText.trim() !== "@"
                      ? promptText.trim()
                      : "Generate beveled component";
                  setSentMessage(msg);
                  setPromptText("");
                  setSourcesOpen(false);
                }}
                aria-label="Send prompt"
                className={`bevel-btn-primary flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center ${
                  composerShape === "pill" ? "rounded-full" : "rounded-[7px]"
                }`}
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                  <path
                    d="M8 12.5V3.5M8 3.5L4.5 7M8 3.5L11.5 7"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {sentMessage && (
          <p className="ai-fade-up mt-2 px-1 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
            dispatched to {MODELS[modelIdx].name}: &ldquo;{sentMessage}&rdquo;
          </p>
        )}
      </div>

      <SegmentedTabs
        options={composerShapes}
        value={composerShape}
        onChange={setComposerShape}
        ariaLabel="Composer corner style"
      />
    </div>
  );
}
