"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ComponentItem } from "@/lib/components-catalog";
import ComponentPreview, { type StudioStroke } from "./component-preview";
import CopyButton from "./copy-button";
import FigmaFrame from "./figma-frame";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronDownIcon,
} from "./icons";
import SegmentedTabs from "./segmented-tabs";

type StageMode = "preview" | "code";
type CodeTab = "usage" | "code";
type InstallMode = "cli" | "manual";
type PackageManager = "bun" | "npm" | "pnpm" | "yarn";
type StudioFill = "surface" | "dark" | "light";

const STAGE_MODE_OPTIONS: readonly { id: StageMode; label: string }[] = [
  { id: "preview", label: "Preview" },
  { id: "code", label: "Code" },
];

const CODE_TAB_OPTIONS: readonly { id: CodeTab; label: string }[] = [
  { id: "usage", label: "Usage" },
  { id: "code", label: "Code" },
];

const INSTALL_MODE_OPTIONS: readonly { id: InstallMode; label: string }[] = [
  { id: "cli", label: "CLI" },
  { id: "manual", label: "Manual" },
];

const PM_OPTIONS: readonly { id: PackageManager; label: string }[] = [
  { id: "bun", label: "bun" },
  { id: "npm", label: "npm" },
  { id: "pnpm", label: "pnpm" },
  { id: "yarn", label: "yarn" },
];

const FILL_OPTIONS: readonly { id: StudioFill; label: string; dot: string }[] = [
  { id: "surface", label: "Surface", dot: "bg-zinc-400" },
  { id: "dark", label: "Dark", dot: "bg-zinc-900 dark:bg-zinc-200" },
  { id: "light", label: "Light", dot: "bg-white border border-black/20" },
];

const STROKE_OPTIONS: readonly { id: StudioStroke; label: string }[] = [
  { id: "bevel", label: "Bevel" },
  { id: "flat", label: "Flat" },
  { id: "figma", label: "Figma" },
];

/* -------------------------------------------------------------------------- */
/* Persistent Local Bench Store (SSR-safe useSyncExternalStore)               */
/* -------------------------------------------------------------------------- */

const BENCH_STORAGE_KEY = "composeui-bench";
const EMPTY_BENCH: readonly string[] = [];
const benchListeners = new Set<() => void>();
let cachedBenchRaw: string | null = null;
let cachedBenchList: readonly string[] = EMPTY_BENCH;

function readBenchSnapshot(): readonly string[] {
  if (typeof window === "undefined") return EMPTY_BENCH;
  try {
    const raw = window.localStorage.getItem(BENCH_STORAGE_KEY);
    if (raw === cachedBenchRaw) return cachedBenchList;
    cachedBenchRaw = raw;
    if (!raw) {
      cachedBenchList = EMPTY_BENCH;
      return cachedBenchList;
    }
    const parsed: unknown = JSON.parse(raw);
    cachedBenchList = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : EMPTY_BENCH;
    return cachedBenchList;
  } catch {
    return EMPTY_BENCH;
  }
}

function subscribeBench(callback: () => void) {
  benchListeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === BENCH_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    benchListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function toggleBenchSlug(slug: string) {
  const current = readBenchSnapshot();
  const next = current.includes(slug)
    ? current.filter((item) => item !== slug)
    : [...current, slug];
  const serialized = JSON.stringify(next);
  try {
    window.localStorage.setItem(BENCH_STORAGE_KEY, serialized);
    cachedBenchRaw = serialized;
    cachedBenchList = next;
  } catch {
    cachedBenchList = next;
  }
  benchListeners.forEach((listener) => listener());
}

/* -------------------------------------------------------------------------- */
/* Lightweight Pure-TS Syntax Tinter                                          */
/* -------------------------------------------------------------------------- */

const TOKEN_PATTERN =
  /(\/\/[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b(?:import|from|export|default|function|return|const|let|interface|type|extends|async|await|if|else|true|false|null|undefined)\b|<\/?[A-Za-z][A-Za-z0-9.]*|\b\d+(?:\.\d+)?\b)/.source;

function SyntaxHighlightedCode({ code }: { code: string }) {
  const lines = code.split("\n");

  return (
    <pre className="w-full overflow-x-auto font-mono text-[12px] leading-[1.7] text-zinc-800 dark:text-zinc-200">
      <code>
        {lines.map((line, lineIdx) => {
          const parts: React.ReactNode[] = [];
          let lastIndex = 0;
          const regex = new RegExp(TOKEN_PATTERN, "g");

          let match: RegExpExecArray | null;
          while ((match = regex.exec(line)) !== null) {
            if (match.index > lastIndex) {
              parts.push(line.slice(lastIndex, match.index));
            }
            const token = match[0];
            let tokenClass = "";
            if (token.startsWith("//")) {
              tokenClass = "text-zinc-400 italic dark:text-zinc-500";
            } else if (
              token.startsWith('"') ||
              token.startsWith("'") ||
              token.startsWith("`")
            ) {
              tokenClass = "text-sky-700 dark:text-sky-300";
            } else if (token.startsWith("<")) {
              tokenClass = "text-emerald-700 dark:text-emerald-300";
            } else if (/^\d/.test(token)) {
              tokenClass = "text-amber-700 dark:text-amber-300";
            } else {
              tokenClass = "text-rose-600 dark:text-rose-400";
            }

            parts.push(
              <span key={`${lineIdx}-${match.index}`} className={tokenClass}>
                {token}
              </span>
            );
            lastIndex = match.index + token.length;
          }

          if (lastIndex < line.length) {
            parts.push(line.slice(lastIndex));
          }

          return (
            <span key={lineIdx} className="block">
              {parts.length > 0 ? parts : " "}
            </span>
          );
        })}
      </code>
    </pre>
  );
}

/* -------------------------------------------------------------------------- */
/* Main Studio Workbench Component                                            */
/* -------------------------------------------------------------------------- */

interface ComponentWorkbenchProps {
  item: ComponentItem;
  related: readonly ComponentItem[];
  previous: ComponentItem;
  next: ComponentItem;
}

export default function ComponentWorkbench({
  item,
  related,
  previous,
  next,
}: ComponentWorkbenchProps) {
  const [stageMode, setStageMode] = useState<StageMode>("preview");
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [fill, setFill] = useState<StudioFill>(item.defaultFill ?? "surface");
  const [stroke, setStroke] = useState<StudioStroke>("bevel");
  const [scale, setScale] = useState(100);
  const [replayKey, setReplayKey] = useState(0);

  const [codeTab, setCodeTab] = useState<CodeTab>("usage");
  const [codeExpanded, setCodeExpanded] = useState(false);
  const [installMode, setInstallMode] = useState<InstallMode>("cli");
  const [pm, setPm] = useState<PackageManager>("bun");

  const [linkCopied, setLinkCopied] = useState(false);
  const [promptCopied, setPromptCopied] = useState(false);
  const [usageCopied, setUsageCopied] = useState(false);
  const linkTimerRef = useRef<number | null>(null);
  const promptTimerRef = useRef<number | null>(null);
  const usageTimerRef = useRef<number | null>(null);

  const bench = useSyncExternalStore(
    subscribeBench,
    readBenchSnapshot,
    () => EMPTY_BENCH
  );
  const isInBench = bench.includes(item.slug);

  useEffect(() => {
    return () => {
      if (linkTimerRef.current !== null) {
        window.clearTimeout(linkTimerRef.current);
      }
      if (promptTimerRef.current !== null) {
        window.clearTimeout(promptTimerRef.current);
      }
      if (usageTimerRef.current !== null) {
        window.clearTimeout(usageTimerRef.current);
      }
    };
  }, []);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      if (linkTimerRef.current !== null) {
        window.clearTimeout(linkTimerRef.current);
      }
      linkTimerRef.current = window.setTimeout(() => {
        setLinkCopied(false);
      }, 1600);
    } catch {
      setLinkCopied(false);
    }
  }

  async function handleCopyPrompt() {
    const aiPrompt = `Build the ComposeUI "${item.name}" component (${item.description}).\n\nInstall:\nnpx compose-ui add ${item.cliSlug}\n\nUsage:\n${item.usageCode}\n\nSource:\n${item.sourceCode}`;
    try {
      await navigator.clipboard.writeText(aiPrompt);
      setPromptCopied(true);
      if (promptTimerRef.current !== null) {
        window.clearTimeout(promptTimerRef.current);
      }
      promptTimerRef.current = window.setTimeout(() => {
        setPromptCopied(false);
      }, 1600);
    } catch {
      setPromptCopied(false);
    }
  }

  async function handleCopyUsage() {
    try {
      await navigator.clipboard.writeText(item.usageCode);
      setUsageCopied(true);
      if (usageTimerRef.current !== null) {
        window.clearTimeout(usageTimerRef.current);
      }
      usageTimerRef.current = window.setTimeout(() => {
        setUsageCopied(false);
      }, 1600);
    } catch {
      setUsageCopied(false);
    }
  }

  const cliCommandMap: Record<PackageManager, { prefix: string; args: string }> = {
    bun: { prefix: "bunx --bun", args: `compose-ui add ${item.cliSlug}` },
    npm: { prefix: "npx", args: `compose-ui add ${item.cliSlug}` },
    pnpm: { prefix: "pnpm dlx", args: `compose-ui add ${item.cliSlug}` },
    yarn: { prefix: "yarn dlx", args: `compose-ui add ${item.cliSlug}` },
  };
  const activeCli = cliCommandMap[pm];
  const fullCliCommand = `${activeCli.prefix} ${activeCli.args}`;

  const displayedCode = codeTab === "usage" ? item.usageCode : item.sourceCode;
  const lineCount = displayedCode.split("\n").length;
  const scalePct = ((scale - 85) / 30) * 100;
  const activeFillMeta = FILL_OPTIONS.find((f) => f.id === fill) ?? FILL_OPTIONS[0];

  const stageFillClass =
    fill === "dark"
      ? "dark bg-[#101012] text-zinc-100"
      : fill === "light"
        ? "bg-[#fafafa] text-zinc-950"
        : "bevel-well";

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 pb-20 sm:pt-10">
      {/* ==================================================================== */}
      {/* 1. Studio Workbench (Crisp width + Zero Horizontal Overflow)         */}
      {/* ==================================================================== */}
      <section aria-label={`${item.name} interactive workbench`}>
        <div className="bevel-frame-outer rounded-[16px] p-1">
          <div className="bevel-frame-inner flex flex-col overflow-hidden rounded-[12px] md:flex-row">
            {/* Left Main Stage (min-w-0 + overflow-hidden prevents code overflow) */}
            <div
              className={`relative flex min-h-[380px] min-w-0 flex-1 flex-col justify-between overflow-hidden p-4 sm:min-h-[430px] sm:p-5 ${stageFillClass}`}
            >
              {/* Stage Top Chrome: Back Arrow, Preview | Code Switcher, Inspector Toggle */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <Link
                  href="/components"
                  aria-label="Back to components"
                  className="bevel-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-700 transition-transform duration-150 hover:-translate-x-0.5 dark:text-zinc-200"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className="h-3.5 w-3.5"
                  >
                    <path
                      d="M10 3.5 5.5 8l4.5 4.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>

                <SegmentedTabs
                  options={STAGE_MODE_OPTIONS}
                  value={stageMode}
                  onChange={setStageMode}
                  ariaLabel="Workbench view mode"
                />

                {!inspectorOpen ? (
                  <button
                    type="button"
                    onClick={() => setInspectorOpen(true)}
                    aria-label="Open inspector panel"
                    className="bevel-btn micro-pop flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-600 dark:text-zinc-300"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="h-3.5 w-3.5"
                    >
                      <rect
                        x="2"
                        y="2.5"
                        width="12"
                        height="11"
                        rx="2"
                        stroke="currentColor"
                        strokeWidth="1.3"
                      />
                      <path
                        d="M10 2.5v11"
                        stroke="currentColor"
                        strokeWidth="1.3"
                      />
                    </svg>
                  </button>
                ) : (
                  <span className="h-8 w-8 shrink-0" aria-hidden="true" />
                )}
              </div>

              {/* Stage Content */}
              {stageMode === "preview" ? (
                <div
                  key={`stage-preview-${replayKey}`}
                  className="ai-fade-up my-auto flex max-h-[420px] w-full min-w-0 items-center justify-center overflow-x-hidden overflow-y-auto px-2 py-6"
                >
                  <ComponentPreview
                    key={`${item.slug}-${replayKey}`}
                    slug={item.slug}
                    stroke={stroke}
                    scale={scale}
                    replayKey={replayKey}
                  />
                </div>
              ) : (
                <div
                  key="stage-code"
                  className="ai-fade-up bevel-surface my-4 flex max-h-[360px] min-w-0 flex-1 flex-col overflow-hidden rounded-[10px] p-3.5"
                >
                  <div className="mb-3 flex min-w-0 items-center justify-between gap-3">
                    <span className="truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                      components/compose/{item.cliSlug}.tsx
                    </span>
                    <CopyButton
                      text={item.sourceCode}
                      label="Copy"
                      compact
                      className="shrink-0"
                    />
                  </div>
                  <div className="bevel-well max-h-[310px] min-w-0 flex-1 overflow-auto rounded-[8px] p-3.5">
                    <SyntaxHighlightedCode code={item.sourceCode} />
                  </div>
                </div>
              )}

              {/* Bottom-Right Floating Stage Actions */}
              {stageMode === "preview" && (
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReplayKey((k) => k + 1)}
                    aria-label="Replay animation"
                    title="Replay animation"
                    className="bevel-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-700 dark:text-zinc-200"
                  >
                    <svg
                      key={`play-${replayKey}`}
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="currentColor"
                      className="micro-pop h-3 w-3 translate-x-[0.5px]"
                    >
                      <path d="M5 3.6a.6.6 0 0 1 .92-.5l6.4 4.4a.6.6 0 0 1 0 1l-6.4 4.4A.6.6 0 0 1 5 12.4V3.6Z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleBenchSlug(item.slug)}
                    aria-label={isInBench ? "Remove from bench" : "Bookmark to bench"}
                    title={isInBench ? "Saved in bench" : "Save to bench"}
                    className={`bevel-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-full ${
                      isInBench
                        ? "text-zinc-950 dark:text-zinc-50"
                        : "text-zinc-600 dark:text-zinc-300"
                    }`}
                  >
                    <svg
                      key={`bookmark-${isInBench}`}
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill={isInBench ? "currentColor" : "none"}
                      className="micro-pop h-3.5 w-3.5"
                    >
                      <path
                        d="M4.25 2.75h7.5v10.5L8 10.75l-3.75 2.5V2.75Z"
                        stroke="currentColor"
                        strokeWidth="1.35"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyLink}
                    aria-label={linkCopied ? "Link copied" : "Copy link to component"}
                    title="Copy link"
                    className="bevel-btn flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-700 dark:text-zinc-200"
                  >
                    {linkCopied ? (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        className="micro-pop h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                      >
                        <path
                          d="M3.25 8.5 6.5 11.75 12.75 4.5"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        className="h-3.5 w-3.5"
                      >
                        <path
                          d="M6.5 9.5a3 3 0 0 0 4.24 0l2-2a3 3 0 0 0-4.24-4.24l-1.1 1.1M9.5 6.5a3 3 0 0 0-4.24 0l-2 2a3 3 0 0 0 4.24 4.24l1.1-1.1"
                          stroke="currentColor"
                          strokeWidth="1.35"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Right Collapsible Inspector Panel */}
            {inspectorOpen && (
              <aside
                aria-label="Component inspector"
                className="flex w-full shrink-0 flex-col justify-between border-t border-black/[0.06] bg-zinc-50/75 p-3.5 md:w-[224px] md:border-t-0 md:border-l dark:border-white/[0.08] dark:bg-zinc-900/65"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-4">
                    <h2 className="truncate text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                      {item.name}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setInspectorOpen(false)}
                      aria-label="Collapse inspector panel"
                      className="cursor-pointer rounded-md p-1 text-zinc-400 transition-colors hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-100"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        className="h-3.5 w-3.5"
                      >
                        <rect
                          x="2"
                          y="2.5"
                          width="12"
                          height="11"
                          rx="2"
                          stroke="currentColor"
                          strokeWidth="1.3"
                        />
                        <path
                          d="M10 2.5v11"
                          stroke="currentColor"
                          strokeWidth="1.3"
                        />
                      </svg>
                    </button>
                  </div>

                  {/* Inspector Control Rows */}
                  <div className="space-y-2.5">
                    {/* Fill Selector */}
                    <div className="bevel-well flex items-center justify-between rounded-[10px] px-3 py-2">
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        Fill
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const idx = FILL_OPTIONS.findIndex((f) => f.id === fill);
                          setFill(FILL_OPTIONS[(idx + 1) % FILL_OPTIONS.length].id);
                        }}
                        className="bevel-btn inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
                      >
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${activeFillMeta.dot}`}
                        />
                        <span key={fill} className="micro-pop">
                          {activeFillMeta.label}
                        </span>
                        <ChevronDownIcon className="h-3 w-3 opacity-60" />
                      </button>
                    </div>

                    {/* Stroke Selector */}
                    <div className="bevel-well flex items-center justify-between rounded-[10px] px-3 py-2">
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        Stroke
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const idx = STROKE_OPTIONS.findIndex((s) => s.id === stroke);
                          setStroke(
                            STROKE_OPTIONS[(idx + 1) % STROKE_OPTIONS.length].id
                          );
                        }}
                        className="bevel-btn inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
                      >
                        <span key={stroke} className="micro-pop">
                          {STROKE_OPTIONS.find((s) => s.id === stroke)?.label}
                        </span>
                        <ChevronDownIcon className="h-3 w-3 opacity-60" />
                      </button>
                    </div>

                    {/* Scale Slider with Tactile Squircle Thumb */}
                    <div className="bevel-well space-y-2 rounded-[10px] px-3 py-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-500 dark:text-zinc-400">
                          Scale
                        </span>
                        <span className="font-mono text-[11px] font-medium text-zinc-900 tabular-nums dark:text-zinc-100">
                          {scale}%
                        </span>
                      </div>
                      <div className="relative flex h-5 items-center">
                        <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/[0.1]">
                          <div
                            className="h-full rounded-full bg-zinc-800 dark:bg-zinc-200"
                            style={{
                              width: `calc(${scalePct}% - ${(scalePct / 100) * 22}px + 11px)`,
                            }}
                          />
                        </div>
                        <input
                          type="range"
                          min={85}
                          max={115}
                          value={scale}
                          onChange={(e) => setScale(Number(e.target.value))}
                          aria-label="Preview scale percentage"
                          className="peer absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
                        />
                        <span
                          aria-hidden="true"
                          className="bevel-tab-thumb pointer-events-none absolute z-10 flex h-[16px] w-[22px] items-center justify-center rounded-[5px] transition-transform duration-150 peer-hover:scale-[1.06] peer-active:scale-[0.97]"
                          style={{
                            left: `calc(${scalePct}% - ${(scalePct / 100) * 22}px)`,
                          }}
                        >
                          <span className="h-2 w-[1.5px] rounded-full bg-zinc-400/70 dark:bg-zinc-500/70" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Split Copy Actions: Copy Prompt & Copy Usage */}
                <div className="mt-6 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="bevel-btn-primary flex w-full cursor-pointer items-center justify-center gap-1 rounded-full px-2 py-2 text-[11px] font-medium whitespace-nowrap"
                  >
                    {promptCopied ? (
                      <>
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 16 16"
                          fill="none"
                          className="micro-pop h-3 w-3 text-emerald-400 dark:text-emerald-600"
                        >
                          <path
                            d="M3.25 8.5 6.5 11.75 12.75 4.5"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>Copied</span>
                      </>
                    ) : (
                      <span>Copy prompt</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyUsage}
                    className="bevel-btn flex w-full cursor-pointer items-center justify-center gap-1 rounded-full px-2 py-2 text-[11px] font-medium whitespace-nowrap text-zinc-800 dark:text-zinc-100"
                  >
                    {usageCopied ? (
                      <>
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 16 16"
                          fill="none"
                          className="micro-pop h-3 w-3 text-emerald-600 dark:text-emerald-400"
                        >
                          <path
                            d="M3.25 8.5 6.5 11.75 12.75 4.5"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>Copied</span>
                      </>
                    ) : (
                      <span>Copy usage</span>
                    )}
                  </button>
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 2. Component Title + Usage | Code with Visible "Expand to use" Line  */}
      {/* ==================================================================== */}
      <section className="mt-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[24px] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[28px] dark:text-zinc-50">
            {item.name}
          </h1>
          <span className="bevel-pill rounded-full px-2.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
            {item.subCategory}
          </span>
          {item.isNew && (
            <span className="bevel-pill rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-zinc-800 uppercase dark:text-zinc-100">
              New
            </span>
          )}
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {item.description}
        </p>

        <div className="bevel-frame-outer mt-6 rounded-[14px] p-1">
          <div className="bevel-frame-inner min-w-0 rounded-[10px] p-4">
            <div className="flex items-center justify-between gap-3">
              <SegmentedTabs
                options={CODE_TAB_OPTIONS}
                value={codeTab}
                onChange={setCodeTab}
                ariaLabel="Switch between usage example and component source"
              />
              <CopyButton text={displayedCode} label="Copy" compact />
            </div>

            {/* Clipped Code Viewport */}
            <div key={codeTab} className="ai-fade-up relative mt-4">
              <div
                className={`bevel-well overflow-hidden rounded-[10px] transition-[max-height] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  codeExpanded ? "max-h-[1200px]" : "max-h-[188px]"
                }`}
              >
                <div className="overflow-x-auto p-4">
                  <SyntaxHighlightedCode code={displayedCode} />
                </div>
              </div>

              {/* Bottom Fade Mask inside Viewport Only */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 bottom-0 h-20 rounded-b-[10px] bg-gradient-to-t from-[#efeff3] via-[#efeff3]/88 to-transparent transition-opacity duration-300 dark:from-[#0d0d10] dark:via-[#0d0d10]/88 ${
                  codeExpanded ? "opacity-0" : "opacity-100"
                }`}
              />
            </div>

            {/* Visible Hairline "Expand to use" Bar (Never Masked or Clipped) */}
            <div className="mt-3 flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-px flex-1 bg-gradient-to-r from-transparent via-black/10 to-black/15 dark:via-white/10 dark:to-white/15"
              />
              <button
                type="button"
                onClick={() => setCodeExpanded((prev) => !prev)}
                aria-expanded={codeExpanded}
                className="bevel-btn group inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-zinc-700 dark:text-zinc-200"
              >
                <span>{codeExpanded ? "Collapse code" : "Expand to use"}</span>
                <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                  {lineCount}L
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  className={`h-3 w-3 text-zinc-500 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    codeExpanded ? "rotate-180" : "group-hover:translate-y-0.5"
                  }`}
                >
                  <path
                    d="m4 6 4 4 4-4"
                    stroke="currentColor"
                    strokeWidth="1.45"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <span
                aria-hidden="true"
                className="h-px flex-1 bg-gradient-to-l from-transparent via-black/10 to-black/15 dark:via-white/10 dark:to-white/15"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 3. Install Section                                                   */}
      {/* ==================================================================== */}
      <section className="mt-12 border-t border-black/[0.06] pt-10 dark:border-white/[0.08]">
        <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Install
        </h2>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Add it with the ComposeUI CLI, or copy the source manually.
        </p>

        <div className="mt-4">
          <SegmentedTabs
            options={INSTALL_MODE_OPTIONS}
            value={installMode}
            onChange={setInstallMode}
            ariaLabel="Choose installation method"
          />
        </div>

        {installMode === "cli" ? (
          <div key="install-cli" className="ai-fade-up bevel-frame-outer mt-4 rounded-[12px] p-1">
            <div className="bevel-frame-inner min-w-0 rounded-[8px] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
                <SegmentedTabs
                  options={PM_OPTIONS}
                  value={pm}
                  onChange={setPm}
                  ariaLabel="Select package manager"
                />
                <CopyButton text={fullCliCommand} label="Copy" compact />
              </div>

              <div className="bevel-well overflow-x-auto rounded-[8px] px-3.5 py-2.5 font-mono text-xs whitespace-nowrap">
                <span className="text-zinc-400 select-none dark:text-zinc-500">
                  ${" "}
                </span>
                <span className="text-sky-700 dark:text-sky-300">
                  {activeCli.prefix}
                </span>{" "}
                <span className="text-zinc-800 dark:text-zinc-200">
                  {activeCli.args}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div key="install-manual" className="ai-fade-up bevel-frame-outer mt-4 rounded-[12px] p-1">
            <div className="bevel-frame-inner space-y-2.5 rounded-[8px] p-4 text-xs text-zinc-600 dark:text-zinc-300">
              <p>
                1. Copy the component source above into{" "}
                <code className="bevel-pill rounded px-1.5 py-0.5 font-mono text-[11px] text-zinc-900 dark:text-zinc-100">
                  components/compose/{item.cliSlug}.tsx
                </code>
                .
              </p>
              <p>
                2. Ensure ComposeUI&apos;s bevel utilities (
                <code className="bevel-pill rounded px-1.5 py-0.5 font-mono text-[11px]">
                  .bevel-btn
                </code>
                ,{" "}
                <code className="bevel-pill rounded px-1.5 py-0.5 font-mono text-[11px]">
                  .bevel-well
                </code>
                ) are included in{" "}
                <code className="font-mono text-[11px]">app/globals.css</code>.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* ==================================================================== */}
      {/* 4. API Reference Table                                               */}
      {/* ==================================================================== */}
      <section className="mt-12 border-t border-black/[0.06] pt-10 dark:border-white/[0.08]">
        <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          API Reference
        </h2>

        <div className="bevel-frame-outer mt-4 rounded-[14px] p-1">
          <div className="bevel-frame-inner min-w-0 overflow-hidden rounded-[10px]">
            <div className="bevel-well grid grid-cols-12 gap-2 px-4 py-2.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <div className="col-span-4 sm:col-span-3">Prop</div>
              <div className="col-span-5 sm:col-span-7">Type</div>
              <div className="col-span-3 sm:col-span-2 text-right">Default</div>
            </div>

            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
              {item.props.map((prop) => (
                <div
                  key={prop.name}
                  className="grid grid-cols-12 items-start gap-2 px-4 py-3.5 text-xs"
                >
                  <div className="col-span-4 min-w-0 sm:col-span-3">
                    <code className="bevel-pill inline-block max-w-full rounded-md px-2 py-0.5 font-mono text-[11px] font-medium break-words text-zinc-900 dark:text-zinc-100">
                      {prop.name}
                    </code>
                  </div>
                  <div className="col-span-5 min-w-0 space-y-1.5 sm:col-span-7">
                    <code className="bevel-well inline-block max-w-full rounded-md px-2 py-0.5 font-mono text-[11px] break-words text-zinc-700 dark:text-zinc-300">
                      {prop.type}
                    </code>
                    <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {prop.description}
                    </p>
                  </div>
                  <div className="col-span-3 min-w-0 text-right sm:col-span-2">
                    {prop.defaultValue ? (
                      <code className="bevel-pill inline-block max-w-full rounded-md px-2 py-0.5 font-mono text-[11px] break-words text-zinc-700 dark:text-zinc-300">
                        {prop.defaultValue}
                      </code>
                    ) : (
                      <span className="font-mono text-[11px] text-zinc-400">
                        —
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 5. Related Components # + Timestamp + Prev / Next                    */}
      {/* ==================================================================== */}
      <section className="mt-12 border-t border-black/[0.06] pt-10 dark:border-white/[0.08]">
        <div className="flex items-center gap-1.5">
          <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Related components
          </h2>
          <span className="font-mono text-sm text-zinc-400 dark:text-zinc-500">
            #
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {related.map((rel) => (
            <Link
              key={rel.slug}
              href={`/components/${rel.slug}`}
              className="bevel-frame-outer bevel-frame-interactive group relative block cursor-pointer rounded-[12px] p-1"
            >
              <FigmaFrame radiusLabel="R 12" compact />
              <div className="bevel-frame-inner flex h-full flex-col justify-between rounded-[8px] p-3">
                <div className="bevel-well flex h-32 items-center justify-center overflow-hidden rounded-[8px] p-3">
                  <div className="pointer-events-none flex w-full items-center justify-center transition-transform duration-250 group-hover:scale-[1.03]">
                    <ComponentPreview slug={rel.slug} compact />
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-950 dark:text-zinc-50">
                    {rel.name}
                  </span>
                  <span className="text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:text-zinc-500 dark:group-hover:text-zinc-100">
                    <ArrowRightIcon className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <p className="mt-8 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
          Updated {item.updatedAt}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Link
            href={`/components/${previous.slug}`}
            className="bevel-frame-outer bevel-frame-interactive group relative block cursor-pointer rounded-[12px] p-1"
          >
            <FigmaFrame radiusLabel="R 12" compact />
            <div className="bevel-frame-inner rounded-[8px] p-4">
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                <span className="transition-transform duration-200 group-hover:-translate-x-0.5">
                  <ArrowLeftIcon className="h-3 w-3" />
                </span>
                <span>Previous</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                {previous.name}
              </p>
            </div>
          </Link>

          <Link
            href={`/components/${next.slug}`}
            className="bevel-frame-outer bevel-frame-interactive group relative block cursor-pointer rounded-[12px] p-1 text-right"
          >
            <FigmaFrame radiusLabel="R 12" compact />
            <div className="bevel-frame-inner rounded-[8px] p-4">
              <div className="flex items-center justify-end gap-1.5 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                <span>Next</span>
                <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRightIcon className="h-3 w-3" />
                </span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                {next.name}
              </p>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
