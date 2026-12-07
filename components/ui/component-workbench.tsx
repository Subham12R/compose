"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ComponentItem } from "@/lib/components-catalog";
import ComponentPreview, {
  isFullBleed,
  type StudioColor,
  type StudioStroke,
} from "./component-preview";
import CopyButton from "./copy-button";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
} from "./icons";
import SegmentedTabs from "./segmented-tabs";
import type { SignatureConfig } from "./signature";
import {
  DEFAULT_CREDIT_CARD_CONFIG,
  type CreditCardBank,
  type CreditCardConfig,
  type CreditCardFinish,
  type CreditCardNetwork,
} from "@/components/showcase/credit-card";

type CodeTab = "usage" | "code";
type InstallMode = "cli" | "manual";
type PackageManager = "bun" | "npm" | "pnpm" | "yarn";
type StudioFill = "surface" | "dark" | "light";
type InspectorMenu = "fill" | "stroke" | "color" | null;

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

const COLOR_OPTIONS: readonly {
  id: StudioColor;
  label: string;
  swatch: string;
}[] = [
  { id: "neutral", label: "Neutral", swatch: "bg-zinc-400" },
  { id: "blue", label: "Blue", swatch: "bg-[#2874ff]" },
  { id: "emerald", label: "Emerald", swatch: "bg-[#19ba62]" },
  { id: "amber", label: "Amber", swatch: "bg-[#f97316]" },
  { id: "violet", label: "Violet", swatch: "bg-[#9333ea]" },
  { id: "rose", label: "Rose", swatch: "bg-[#e11d48]" },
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
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [fill, setFill] = useState<StudioFill>(item.defaultFill ?? "surface");
  const [stroke, setStroke] = useState<StudioStroke>("bevel");
  const [componentColor, setComponentColor] = useState<StudioColor>("neutral");
  const [openMenu, setOpenMenu] = useState<InspectorMenu>(null);
  const [replayKey, setReplayKey] = useState(0);
  const [signatureConfig, setSignatureConfig] = useState<SignatureConfig>({
    text: "Subham",
    duration: 1.25,
    strokeWidth: 1.2,
    inkMode: "calligraphy",
    showCaption: true,
  });
  const [creditCardConfig, setCreditCardConfig] = useState<CreditCardConfig>(
    DEFAULT_CREDIT_CARD_CONFIG
  );
  const inspectorControlsRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    if (!openMenu) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (
        inspectorControlsRef.current &&
        !inspectorControlsRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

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

  // Show the exact source `compose-ui-cli add` installs, read from the built registry.
  const [registrySource, setRegistrySource] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch(`/r/${item.slug}.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { files?: { content?: string }[] } | null) => {
        const content = data?.files?.[0]?.content;
        if (!cancelled) setRegistrySource(typeof content === "string" ? content : null);
      })
      .catch(() => {
        if (!cancelled) setRegistrySource(null);
      });
    return () => {
      cancelled = true;
    };
  }, [item.slug]);
  const sourceCode = registrySource ?? item.sourceCode;

  const effectiveUsageCode =
    item.slug === "signature"
      ? `"use client";

import { Signature } from "@/components/ui/signature";

export function ColophonSignature() {
  return (
    <Signature
      text=${JSON.stringify(signatureConfig.text.trim() || "Subham")}
      inkMode="${signatureConfig.inkMode}"
      duration={${signatureConfig.duration.toFixed(2)}}
      strokeWidth={${signatureConfig.strokeWidth.toFixed(1)}}
      size="lg"
      inView
      once
    />
  );
}`
      : item.usageCode;

  async function handleCopyPrompt() {
    const aiPrompt = `Build the ComposeUI "${item.name}" component (${item.description}).\n\nInstall:\nnpx compose-ui-cli add ${item.cliSlug}\n\nUsage:\n${effectiveUsageCode}\n\nSource:\n${sourceCode}`;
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
      await navigator.clipboard.writeText(effectiveUsageCode);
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
    bun: { prefix: "bunx --bun", args: `compose-ui-cli add ${item.cliSlug}` },
    npm: { prefix: "npx", args: `compose-ui-cli add ${item.cliSlug}` },
    pnpm: { prefix: "pnpm dlx", args: `compose-ui-cli add ${item.cliSlug}` },
    yarn: { prefix: "yarn dlx", args: `compose-ui-cli add ${item.cliSlug}` },
  };
  const activeCli = cliCommandMap[pm];
  const fullCliCommand = `${activeCli.prefix} ${activeCli.args}`;

  const displayedCode =
    codeTab === "usage" ? effectiveUsageCode : sourceCode;
  const lineCount = displayedCode.split("\n").length;
  const durationPct = ((signatureConfig.duration - 0.6) / 1.8) * 100;
  const nibPct = ((signatureConfig.strokeWidth - 0.6) / 1.8) * 100;
  const activeFillMeta = FILL_OPTIONS.find((f) => f.id === fill) ?? FILL_OPTIONS[0];
  const activeColorMeta =
    COLOR_OPTIONS.find((c) => c.id === componentColor) ?? COLOR_OPTIONS[0];

  const themeScope =
    fill === "dark" ? "dark" : fill === "light" ? "light" : undefined;

  const stageFillClass =
    fill === "dark"
      ? "bg-[#0e0e11] text-zinc-100"
      : fill === "light"
        ? "bg-[#f8f8fa] text-zinc-950"
        : "flat-well";

  return (
    <div className="mx-auto max-w-4xl px-4 pt-6 pb-20 sm:pt-10">
      {/* ==================================================================== */}
      {/* 1. Studio Workbench (Crisp width + Zero Horizontal Overflow)         */}
      {/* ==================================================================== */}
      <section aria-label={`${item.name} interactive workbench`}>
        <div className="flat-card rounded-[16px]">
          <div className="flex flex-col rounded-[16px] md:flex-row">
            {/* Left Main Stage (Full section adopts Fill theme scope & allows unclipped popovers) */}
            <div
              data-theme-scope={themeScope}
              className={`relative flex min-h-[460px] min-w-0 flex-1 flex-col justify-between rounded-t-[16px] p-4 transition-colors duration-300 sm:min-h-[540px] sm:p-5 md:rounded-l-[16px] md:rounded-tr-none ${stageFillClass}`}
            >
              {/* Stage Top Chrome: Back Arrow & Inspector Toggle */}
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
              <div
                key={`stage-preview-${replayKey}`}
                className="ai-fade-up relative z-20 flex w-full min-w-0 flex-1 items-center justify-center px-3 py-6"
              >
                <ComponentPreview
                  key={`${item.slug}-${replayKey}`}
                  slug={item.slug}
                  stroke={stroke}
                  color={componentColor}
                  replayKey={replayKey}
                  signatureConfig={
                    item.slug === "signature" ? signatureConfig : undefined
                  }
                  creditCardConfig={
                    item.slug === "credit-card" ? creditCardConfig : undefined
                  }
                  onCreditCardFlip={
                    item.slug === "credit-card"
                      ? (flipped) =>
                          setCreditCardConfig((prev) => ({ ...prev, flipped }))
                      : undefined
                  }
                />
              </div>

              {/* Bottom-Right Floating Stage Actions */}
              <div className="relative z-10 flex items-center justify-end gap-2">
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
            </div>

            {/* Right Collapsible Inspector Panel */}
            {inspectorOpen && (
              <aside
                aria-label="Component inspector"
                className="flex w-full shrink-0 flex-col justify-between rounded-b-[11px] border-t border-black/[0.06] bg-zinc-50/75 p-3.5 md:w-[224px] md:rounded-r-[11px] md:rounded-bl-none md:border-t-0 md:border-l dark:border-white/[0.08] dark:bg-zinc-900/65"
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
                  <div ref={inspectorControlsRef} className="space-y-2.5">
                    {/* Fill Selector */}
                    <div className="bevel-well relative flex items-center justify-between rounded-[10px] px-3 py-2">
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        Fill
                      </span>
                      <div className="relative">
                        <button
                          type="button"
                          aria-expanded={openMenu === "fill"}
                          aria-haspopup="listbox"
                          onClick={() =>
                            setOpenMenu((m) => (m === "fill" ? null : "fill"))
                          }
                          className="bevel-btn inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
                        >
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full ${activeFillMeta.dot}`}
                          />
                          <span key={fill} className="micro-pop">
                            {activeFillMeta.label}
                          </span>
                          <ChevronDownIcon
                            className={`h-3 w-3 opacity-60 transition-transform duration-200 ${
                              openMenu === "fill" ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {openMenu === "fill" && (
                          <div
                            role="listbox"
                            aria-label="Fill background"
                            className="bevel-frame-outer motion-pop-in absolute top-full right-0 z-30 mt-1.5 w-32 rounded-[10px] p-1"
                          >
                            <div className="bevel-menu-panel space-y-0.5 rounded-[7px] p-1">
                              {FILL_OPTIONS.map((opt) => (
                                <button
                                  key={opt.id}
                                  type="button"
                                  role="option"
                                  aria-selected={fill === opt.id}
                                  onClick={() => {
                                    setFill(opt.id);
                                    setOpenMenu(null);
                                  }}
                                  className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left text-[11px] transition-colors ${
                                    fill === opt.id
                                      ? "bg-black/[0.06] font-medium text-zinc-950 dark:bg-white/[0.1] dark:text-zinc-50"
                                      : "text-zinc-600 hover:bg-black/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                                  }`}
                                >
                                  <span className="flex items-center gap-1.5">
                                    <span className={`h-2 w-2 rounded-full ${opt.dot}`} />
                                    <span>{opt.label}</span>
                                  </span>
                                  {fill === opt.id && (
                                    <CheckIcon className="h-3 w-3 text-zinc-700 dark:text-zinc-200" />
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Stroke Selector */}
                    <div className="bevel-well relative flex items-center justify-between rounded-[10px] px-3 py-2">
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        Stroke
                      </span>
                      <div className="relative">
                        <button
                          type="button"
                          aria-expanded={openMenu === "stroke"}
                          aria-haspopup="listbox"
                          onClick={() =>
                            setOpenMenu((m) => (m === "stroke" ? null : "stroke"))
                          }
                          className="bevel-btn inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
                        >
                          <span key={stroke} className="micro-pop">
                            {STROKE_OPTIONS.find((s) => s.id === stroke)?.label}
                          </span>
                          <ChevronDownIcon
                            className={`h-3 w-3 opacity-60 transition-transform duration-200 ${
                              openMenu === "stroke" ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {openMenu === "stroke" && (
                          <div
                            role="listbox"
                            aria-label="Component stroke style"
                            className="bevel-frame-outer motion-pop-in absolute top-full right-0 z-30 mt-1.5 w-32 rounded-[10px] p-1"
                          >
                            <div className="bevel-menu-panel space-y-0.5 rounded-[7px] p-1">
                              {STROKE_OPTIONS.map((opt) => (
                                <button
                                  key={opt.id}
                                  type="button"
                                  role="option"
                                  aria-selected={stroke === opt.id}
                                  onClick={() => {
                                    setStroke(opt.id);
                                    setOpenMenu(null);
                                  }}
                                  className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left text-[11px] transition-colors ${
                                    stroke === opt.id
                                      ? "bg-black/[0.06] font-medium text-zinc-950 dark:bg-white/[0.1] dark:text-zinc-50"
                                      : "text-zinc-600 hover:bg-black/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                                  }`}
                                >
                                  <span>{opt.label}</span>
                                  {stroke === opt.id && (
                                    <CheckIcon className="h-3 w-3 text-zinc-700 dark:text-zinc-200" />
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Component Color Selector */}
                    <div className="bevel-well relative flex items-center justify-between rounded-[10px] px-3 py-2">
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        Color
                      </span>
                      <div className="relative">
                        <button
                          type="button"
                          aria-expanded={openMenu === "color"}
                          aria-haspopup="listbox"
                          onClick={() =>
                            setOpenMenu((m) => (m === "color" ? null : "color"))
                          }
                          className="bevel-btn inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
                        >
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full ${activeColorMeta.swatch}`}
                          />
                          <span key={componentColor} className="micro-pop">
                            {activeColorMeta.label}
                          </span>
                          <ChevronDownIcon
                            className={`h-3 w-3 opacity-60 transition-transform duration-200 ${
                              openMenu === "color" ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {openMenu === "color" && (
                          <div
                            role="listbox"
                            aria-label="Component accent color"
                            className="bevel-frame-outer motion-pop-in absolute top-full right-0 z-30 mt-1.5 w-32 rounded-[10px] p-1"
                          >
                            <div className="bevel-menu-panel space-y-0.5 rounded-[7px] p-1">
                              {COLOR_OPTIONS.map((opt) => (
                                <button
                                  key={opt.id}
                                  type="button"
                                  role="option"
                                  aria-selected={componentColor === opt.id}
                                  onClick={() => {
                                    setComponentColor(opt.id);
                                    setOpenMenu(null);
                                  }}
                                  className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left text-[11px] transition-colors ${
                                    componentColor === opt.id
                                      ? "bg-black/[0.06] font-medium text-zinc-950 dark:bg-white/[0.1] dark:text-zinc-50"
                                      : "text-zinc-600 hover:bg-black/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                                  }`}
                                >
                                  <span className="flex items-center gap-1.5">
                                    <span className={`h-2 w-2 rounded-full ${opt.swatch}`} />
                                    <span>{opt.label}</span>
                                  </span>
                                  {componentColor === opt.id && (
                                    <CheckIcon className="h-3 w-3 text-zinc-700 dark:text-zinc-200" />
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Signature Inspector Controls */}
                    {item.slug === "signature" && (
                      <div className="space-y-2.5 border-t border-black/[0.06] pt-2.5 dark:border-white/[0.08]">
                        {/* Custom Signature Text */}
                        <div className="bevel-well space-y-2 rounded-[10px] px-3 py-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-zinc-500 dark:text-zinc-400">
                              Text
                            </span>
                            <span className="font-mono text-[10px] text-zinc-400 tabular-nums dark:text-zinc-500">
                              {signatureConfig.text.length}/24
                            </span>
                          </div>
                          <input
                            type="text"
                            value={signatureConfig.text}
                            maxLength={24}
                            onChange={(e) =>
                              setSignatureConfig((prev) => ({
                                ...prev,
                                text: e.target.value,
                              }))
                            }
                            placeholder="Type name..."
                            aria-label="Signature text"
                            className="bevel-surface w-full rounded-md px-2.5 py-1 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
                          />
                          <div className="flex flex-wrap gap-1">
                            {(["Subham", "ComposeUI", "Studio"] as const).map(
                              (preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => {
                                    setSignatureConfig((prev) => ({
                                      ...prev,
                                      text: preset,
                                    }));
                                    setReplayKey((k) => k + 1);
                                  }}
                                  className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors ${
                                    signatureConfig.text === preset
                                      ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                                  }`}
                                >
                                  {preset}
                                </button>
                              )
                            )}
                          </div>
                        </div>

                        {/* Ink Mode Switcher */}
                        <div className="bevel-well flex items-center justify-between gap-2 rounded-[10px] px-3 py-2">
                          <span className="text-xs text-zinc-500 dark:text-zinc-400">
                            Ink
                          </span>
                          <div className="inline-flex items-center gap-0.5 rounded-full bg-black/[0.04] p-0.5 dark:bg-white/[0.06]">
                            {(
                              [
                                { id: "calligraphy", label: "Fill" },
                                { id: "outline", label: "Line" },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => {
                                  setSignatureConfig((prev) => ({
                                    ...prev,
                                    inkMode: opt.id,
                                  }));
                                  setReplayKey((k) => k + 1);
                                }}
                                className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-colors ${
                                  signatureConfig.inkMode === opt.id
                                    ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Duration Slider */}
                        <div className="bevel-well space-y-2 rounded-[10px] px-3 py-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-zinc-500 dark:text-zinc-400">
                              Speed
                            </span>
                            <span className="font-mono text-[11px] font-medium text-zinc-900 tabular-nums dark:text-zinc-100">
                              {signatureConfig.duration.toFixed(1)}s
                            </span>
                          </div>
                          <div className="relative flex h-5 items-center">
                            <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/[0.1]">
                              <div
                                className="h-full rounded-full bg-zinc-800 dark:bg-zinc-200"
                                style={{
                                  width: `calc(${durationPct}% - ${(durationPct / 100) * 22}px + 11px)`,
                                }}
                              />
                            </div>
                            <input
                              type="range"
                              min={0.6}
                              max={2.4}
                              step={0.1}
                              value={signatureConfig.duration}
                              onChange={(e) => {
                                setSignatureConfig((prev) => ({
                                  ...prev,
                                  duration: Number(e.target.value),
                                }));
                                setReplayKey((k) => k + 1);
                              }}
                              aria-label="Signature animation duration"
                              className="peer absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
                            />
                            <span
                              aria-hidden="true"
                              className="bevel-tab-thumb pointer-events-none absolute z-10 flex h-[16px] w-[22px] items-center justify-center rounded-[5px] transition-transform duration-150 peer-hover:scale-[1.06] peer-active:scale-[0.97]"
                              style={{
                                left: `calc(${durationPct}% - ${(durationPct / 100) * 22}px)`,
                              }}
                            >
                              <span className="h-2 w-[1.5px] rounded-full bg-zinc-400/70 dark:bg-zinc-500/70" />
                            </span>
                          </div>
                        </div>

                        {/* Nib Stroke Width Slider */}
                        <div className="bevel-well space-y-2 rounded-[10px] px-3 py-2.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-zinc-500 dark:text-zinc-400">
                              Nib
                            </span>
                            <span className="font-mono text-[11px] font-medium text-zinc-900 tabular-nums dark:text-zinc-100">
                              {signatureConfig.strokeWidth.toFixed(1)}px
                            </span>
                          </div>
                          <div className="relative flex h-5 items-center">
                            <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/[0.1]">
                              <div
                                className="h-full rounded-full bg-zinc-800 dark:bg-zinc-200"
                                style={{
                                  width: `calc(${nibPct}% - ${(nibPct / 100) * 22}px + 11px)`,
                                }}
                              />
                            </div>
                            <input
                              type="range"
                              min={0.6}
                              max={2.4}
                              step={0.2}
                              value={signatureConfig.strokeWidth}
                              onChange={(e) =>
                                setSignatureConfig((prev) => ({
                                  ...prev,
                                  strokeWidth: Number(e.target.value),
                                }))
                              }
                              aria-label="Signature nib stroke width"
                              className="peer absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
                            />
                            <span
                              aria-hidden="true"
                              className="bevel-tab-thumb pointer-events-none absolute z-10 flex h-[16px] w-[22px] items-center justify-center rounded-[5px] transition-transform duration-150 peer-hover:scale-[1.06] peer-active:scale-[0.97]"
                              style={{
                                left: `calc(${nibPct}% - ${(nibPct / 100) * 22}px)`,
                              }}
                            >
                              <span className="h-2 w-[1.5px] rounded-full bg-zinc-400/70 dark:bg-zinc-500/70" />
                            </span>
                          </div>
                        </div>

                        {/* Caption Toggle */}
                        <div className="bevel-well flex items-center justify-between rounded-[10px] px-3 py-2">
                          <span className="text-xs text-zinc-500 dark:text-zinc-400">
                            Caption
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSignatureConfig((prev) => ({
                                ...prev,
                                showCaption: !prev.showCaption,
                              }))
                            }
                            className="bevel-btn cursor-pointer rounded-md px-2.5 py-0.5 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
                          >
                            {signatureConfig.showCaption ? "Shown" : "Hidden"}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Credit Card Inspector Controls */}
                    {item.slug === "credit-card" && (
                      <div className="space-y-2.5 border-t border-black/[0.06] pt-2.5 dark:border-white/[0.08]">
                        <div className="bevel-well space-y-2 rounded-[10px] px-3 py-2.5">
                          <span className="block text-xs text-zinc-500 dark:text-zinc-400">Bank</span>
                          <div className="flex flex-wrap gap-1">
                            {(["mercury", "chase", "stripe", "revolut", "amex"] as CreditCardBank[]).map(
                              (bank) => (
                                <button
                                  key={bank}
                                  type="button"
                                  onClick={() =>
                                    setCreditCardConfig((prev) => ({ ...prev, bank }))
                                  }
                                  className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-medium capitalize transition-colors ${
                                    creditCardConfig.bank === bank
                                      ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                                  }`}
                                >
                                  {bank}
                                </button>
                              )
                            )}
                          </div>
                        </div>

                        <div className="bevel-well space-y-2 rounded-[10px] px-3 py-2.5">
                          <span className="block text-xs text-zinc-500 dark:text-zinc-400">Network</span>
                          <div className="flex flex-wrap gap-1">
                            {(["mastercard", "visa", "amex"] as CreditCardNetwork[]).map(
                              (network) => (
                                <button
                                  key={network}
                                  type="button"
                                  onClick={() =>
                                    setCreditCardConfig((prev) => ({ ...prev, network }))
                                  }
                                  className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-medium capitalize transition-colors ${
                                    creditCardConfig.network === network
                                      ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                                  }`}
                                >
                                  {network}
                                </button>
                              )
                            )}
                          </div>
                        </div>

                        <div className="bevel-well space-y-2 rounded-[10px] px-3 py-2.5">
                          <span className="block text-xs text-zinc-500 dark:text-zinc-400">Finish</span>
                          <div className="flex flex-wrap gap-1">
                            {(
                              [
                                ["obsidian", "Obsidian"],
                                ["titanium", "Titanium"],
                                ["midnight", "Midnight"],
                                ["emerald", "Emerald"],
                                ["rosegold", "Rose Gold"],
                              ] as readonly [CreditCardFinish, string][]
                            ).map(([id, label]) => (
                              <button
                                key={id}
                                type="button"
                                onClick={() =>
                                  setCreditCardConfig((prev) => ({ ...prev, finish: id }))
                                }
                                className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors ${
                                  creditCardConfig.finish === id
                                    ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="bevel-well space-y-1.5 rounded-[10px] px-3 py-2.5">
                          <span className="block text-xs text-zinc-500 dark:text-zinc-400">Cardholder</span>
                          <input
                            type="text"
                            value={creditCardConfig.holder}
                            maxLength={24}
                            onChange={(e) =>
                              setCreditCardConfig((prev) => ({
                                ...prev,
                                holder: e.target.value,
                              }))
                            }
                            aria-label="Cardholder name"
                            className="bevel-surface w-full rounded-md px-2.5 py-1 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setCreditCardConfig((prev) => ({
                                ...prev,
                                masked: !prev.masked,
                              }))
                            }
                            className="bevel-btn cursor-pointer rounded-md px-2 py-1.5 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
                          >
                            {creditCardConfig.masked ? "Unmask" : "Mask #"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCreditCardConfig((prev) => ({
                                ...prev,
                                flipped: !prev.flipped,
                              }))
                            }
                            className="bevel-btn cursor-pointer rounded-md px-2 py-1.5 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
                          >
                            {creditCardConfig.flipped ? "Show front" : "Flip card"}
                          </button>
                        </div>
                      </div>
                    )}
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
            <span className="bevel-pill rounded-full px-2 py-0.5 font-sans text-xs font-medium text-zinc-800 dark:text-zinc-100">
              New
            </span>
          )}
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {item.description}
        </p>

        <div className="flat-card mt-6 rounded-[16px]">
          <div className="min-w-0 rounded-[16px] p-4">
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
                className={`bevel-well rounded-[10px] transition-[max-height] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  codeExpanded ? "max-h-[min(640px,70vh)] overflow-auto overscroll-contain" : "max-h-[188px] overflow-hidden"
                }`}
              >
                <div className="overflow-x-auto p-4">
                  <SyntaxHighlightedCode code={displayedCode} />
                </div>
              </div>

              {/* Bottom Fade Mask inside Viewport Only */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 bottom-0 h-20 rounded-b-[10px] bg-gradient-to-t from-[#efeff3] via-[#efeff3]/88 to-transparent transition-opacity duration-300 dark:from-[#0d0d0d] dark:via-[#0d0d0d]/88 ${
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
          <div key="install-cli" className="ai-fade-up flat-card mt-4 rounded-[16px]">
            <div className="min-w-0 rounded-[16px] p-3">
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
          <div key="install-manual" className="ai-fade-up flat-card mt-4 rounded-[16px]">
            <div className="space-y-2.5 rounded-[16px] p-4 text-xs text-zinc-600 dark:text-zinc-300">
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

        <div className="flat-card mt-4 rounded-[16px]">
          <div className="min-w-0 overflow-hidden rounded-[16px]">
            <div className="flat-well grid grid-cols-12 gap-2 px-4 py-2.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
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
              className="flat-card group relative block cursor-pointer rounded-[16px]"
            >
              <div className="flex h-full flex-col justify-between rounded-[16px] p-3">
                <div className={`flat-well flex h-32 items-center justify-center overflow-hidden rounded-[10px] ${isFullBleed(rel.slug) ? "" : "p-3"}`}>
                  <div className={`pointer-events-none flex w-full items-center justify-center transition-transform duration-250 group-hover:scale-[1.03] ${isFullBleed(rel.slug) ? "h-full" : ""}`}>
                    <ComponentPreview slug={rel.slug} compact bleed={isFullBleed(rel.slug)} />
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
            className="flat-card group relative block cursor-pointer rounded-[16px]"
          >
            <div className="rounded-[16px] p-4">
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
            className="flat-card group relative block cursor-pointer rounded-[16px] text-right"
          >
            <div className="rounded-[16px] p-4">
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
