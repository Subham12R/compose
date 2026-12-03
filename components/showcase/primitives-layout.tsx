"use client";

import { useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronDownIcon,
} from "@/components/ui/icons";
import SegmentedTabs from "@/components/ui/segmented-tabs";

/* 1. Accordion */
const ACCORDION_ITEMS = [
  {
    id: "bevels",
    title: "Concentric bevel tokens",
    body: "Nested 12px outer and 8px inner radii align specular highlights cleanly.",
  },
  {
    id: "motion",
    title: "Motion physics",
    body: "Zero-dependency CSS cubic-bezier springs with reduced-motion fallbacks.",
  },
  {
    id: "theming",
    title: "Light & dark parity",
    body: "Calibrated luminance tokens adapt automatically under .dark.",
  },
] as const;

export function AccordionDemo() {
  const [openId, setOpenId] = useState<string>("bevels");

  return (
    <div className="bevel-frame-outer w-full max-w-sm rounded-[12px] p-1">
      <div className="bevel-frame-inner divide-y divide-black/[0.06] rounded-[8px] dark:divide-white/[0.08]">
        {ACCORDION_ITEMS.map((item) => {
          const open = openId === item.id;
          return (
            <div key={item.id} className="px-3.5 py-2.5">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenId(open ? "" : item.id)}
                className="flex w-full cursor-pointer items-center justify-between gap-2 text-left text-xs font-medium text-zinc-950 dark:text-zinc-50"
              >
                <span>{item.title}</span>
                <ChevronDownIcon
                  className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 ${
                    open ? "rotate-180" : ""
                  }`}
                />
              </button>
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  open ? "mt-1.5 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <p className="overflow-hidden text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {item.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 2. Aspect Ratio */
const RATIO_OPTIONS = [
  { id: "16/9", label: "16:9", cls: "aspect-video w-56" },
  { id: "4/3", label: "4:3", cls: "aspect-[4/3] w-48" },
  { id: "1/1", label: "1:1", cls: "aspect-square w-36" },
] as const;

export function AspectRatioDemo() {
  const [ratio, setRatio] = useState<"16/9" | "4/3" | "1/1">("16/9");
  const active = RATIO_OPTIONS.find((r) => r.id === ratio) ?? RATIO_OPTIONS[0];

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className={`bevel-well flex items-center justify-center rounded-[10px] transition-all duration-300 ${active.cls}`}
      >
        <span className="bevel-pill rounded-full px-2.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:text-zinc-200">
          {active.label}
        </span>
      </div>
      <SegmentedTabs
        options={RATIO_OPTIONS}
        value={ratio}
        onChange={setRatio}
        ariaLabel="Aspect ratio"
      />
    </div>
  );
}

/* 3. Avatar */
export function AvatarDemo() {
  const [statusOnline, setStatusOnline] = useState(true);

  return (
    <div className="flex items-center gap-5">
      <button
        type="button"
        onClick={() => setStatusOnline((s) => !s)}
        aria-label="Toggle avatar status"
        className="relative cursor-pointer"
      >
        <span className="bevel-btn flex h-11 w-11 items-center justify-center rounded-full font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          SR
        </span>
        <span
          className={`absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-white transition-colors dark:border-zinc-900 ${
            statusOnline ? "bg-emerald-500" : "bg-amber-500"
          }`}
        />
      </button>

      <div className="flex -space-x-2.5">
        {["AK", "MJ", "TC", "+4"].map((init) => (
          <span
            key={init}
            className="bevel-pill flex h-8 w-8 items-center justify-center rounded-full border border-white font-mono text-[10px] font-medium text-zinc-700 dark:border-zinc-900 dark:text-zinc-200"
          >
            {init}
          </span>
        ))}
      </div>
    </div>
  );
}

/* 4. Breadcrumb */
const CRUMB_PATHS = ["ComposeUI", "Components", "Primitives"] as const;

export function BreadcrumbDemo() {
  const [activeIdx, setActiveIdx] = useState(2);

  return (
    <nav aria-label="Breadcrumb" className="bevel-surface rounded-full px-3.5 py-2">
      <ol className="flex items-center gap-1.5 text-xs">
        {CRUMB_PATHS.map((crumb, idx) => (
          <li key={crumb} className="flex items-center gap-1.5">
            {idx > 0 && (
              <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">
                /
              </span>
            )}
            <button
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`cursor-pointer rounded px-1 py-0.5 transition-colors ${
                idx === activeIdx
                  ? "font-semibold text-zinc-950 dark:text-zinc-50"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {crumb}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* 5. Card */
export function CardDemo() {
  const [starred, setStarred] = useState(false);

  return (
    <div className="bevel-frame-outer w-full max-w-[290px] rounded-[12px] p-1">
      <div className="bevel-frame-inner rounded-[8px] p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
              Token Spec
            </h4>
            <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              Synced 2 minutes ago
            </p>
          </div>
          <span className="bevel-pill rounded-full px-2 py-0.5 font-mono text-[10px]">
            v4.3
          </span>
        </div>
        <div className="bevel-well mt-3 rounded-[8px] px-3 py-2 font-mono text-[11px] text-zinc-600 dark:text-zinc-300">
          radius: 12px / 8px
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setStarred((s) => !s)}
            className="bevel-btn cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium"
          >
            {starred ? "Starred" : "Star"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* 6. Carousel */
const SLIDES = [
  { title: "01 / Bevel Surfaces", note: "1px specular highlights" },
  { title: "02 / AI Traces", note: "Streaming & reasoning logs" },
  { title: "03 / Flat Charts", note: "Interactive scrubbing plots" },
] as const;

export function CarouselDemo() {
  const [idx, setIdx] = useState(0);

  return (
    <div className="flex w-full max-w-[300px] flex-col items-center gap-3">
      <div className="flex w-full items-center gap-2">
        <button
          type="button"
          onClick={() => setIdx((i) => (i - 1 + SLIDES.length) % SLIDES.length)}
          aria-label="Previous slide"
          className="bevel-btn flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full"
        >
          <ArrowLeftIcon className="h-3 w-3" />
        </button>

        <div className="bevel-surface flex h-20 flex-1 flex-col items-center justify-center rounded-[10px] px-3 text-center">
          <p key={idx} className="micro-pop text-xs font-semibold text-zinc-950 dark:text-zinc-50">
            {SLIDES[idx].title}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            {SLIDES[idx].note}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIdx((i) => (i + 1) % SLIDES.length)}
          aria-label="Next slide"
          className="bevel-btn flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full"
        >
          <ArrowRightIcon className="h-3 w-3" />
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-1.5 cursor-pointer rounded-full transition-all ${
              i === idx ? "w-5 bg-zinc-900 dark:bg-zinc-100" : "w-1.5 bg-zinc-300 dark:bg-zinc-700"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/* 7. Collapsible */
export function CollapsibleDemo() {
  const [open, setOpen] = useState(true);

  return (
    <div className="w-full max-w-[290px] space-y-2">
      <div className="bevel-surface flex items-center justify-between rounded-[10px] px-3 py-2">
        <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
          3 tokens pinned
        </span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="bevel-btn flex h-6 w-6 cursor-pointer items-center justify-center rounded-md"
        >
          <ChevronDownIcon
            className={`h-3 w-3 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>
      {open && (
        <div className="ai-fade-up space-y-1.5">
          {["--bevel-noise", "--chart-1", "--background"].map((tok) => (
            <div
              key={tok}
              className="bevel-well rounded-[8px] px-3 py-1.5 font-mono text-[11px] text-zinc-700 dark:text-zinc-300"
            >
              {tok}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* 8. Direction */
export function DirectionDemo() {
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");

  return (
    <div className="flex w-full max-w-[290px] flex-col items-center gap-3">
      <div
        dir={dir}
        className="bevel-surface flex w-full items-center justify-between gap-3 rounded-[10px] px-3.5 py-2.5"
      >
        <span className="bevel-pill rounded-md px-2 py-0.5 font-mono text-[10px] uppercase">
          {dir}
        </span>
        <span className="text-xs text-zinc-700 dark:text-zinc-200">
          ComposeUI Layout
        </span>
      </div>
      <SegmentedTabs
        options={[
          { id: "ltr", label: "LTR" },
          { id: "rtl", label: "RTL" },
        ]}
        value={dir}
        onChange={setDir}
        ariaLabel="Text direction"
      />
    </div>
  );
}

/* 9. Empty */
export function EmptyDemo() {
  const [created, setCreated] = useState(false);

  return (
    <div className="flex w-full max-w-[290px] flex-col items-center rounded-[12px] border-[1.5px] border-dashed border-zinc-300/90 bg-white/50 p-5 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
      <span className="bevel-btn flex h-9 w-9 items-center justify-center rounded-[10px] font-mono text-xs">
        {created ? "✓" : "+"}
      </span>
      <p className="mt-2.5 text-xs font-semibold text-zinc-950 dark:text-zinc-50">
        {created ? "Token pack created" : "No token packs"}
      </p>
      <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
        {created ? "Ready to sync with CLI" : "Create a pack to start tracking."}
      </p>
      <button
        type="button"
        onClick={() => setCreated((c) => !c)}
        className="bevel-btn-primary mt-3 cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium"
      >
        {created ? "Reset" : "Create pack"}
      </button>
    </div>
  );
}

/* 10. Item */
export function ItemDemo() {
  const [verified, setVerified] = useState(false);

  return (
    <div className="bevel-surface flex w-full max-w-[300px] items-center justify-between gap-3 rounded-[12px] p-3">
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-zinc-950 dark:text-zinc-50">
          Security key synced
        </p>
        <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
          Verified via hardware passkey
        </p>
      </div>
      <button
        type="button"
        onClick={() => setVerified((v) => !v)}
        className="bevel-btn shrink-0 cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium"
      >
        {verified ? "Done" : "Verify"}
      </button>
    </div>
  );
}

/* 11. Kbd */
export function KbdDemo() {
  const [pressedKey, setPressedKey] = useState<string>("⌘K");
  const combos = ["⌘K", "⇧⌘P", "Esc", "⌥Space"] as const;

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {combos.map((keyLabel) => {
          const active = pressedKey === keyLabel;
          return (
            <button
              key={keyLabel}
              type="button"
              onClick={() => setPressedKey(keyLabel)}
              className={`cursor-pointer rounded-[7px] px-2.5 py-1 font-mono text-[11px] transition-all ${
                active
                  ? "bevel-btn-primary"
                  : "bevel-btn text-zinc-700 dark:text-zinc-200"
              }`}
            >
              {keyLabel}
            </button>
          );
        })}
      </div>
      <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
        active shortcut: {pressedKey}
      </span>
    </div>
  );
}

/* 12. Label */
export function LabelDemo() {
  const [val, setVal] = useState("");

  return (
    <div className="w-full max-w-[240px] space-y-1.5">
      <label
        htmlFor="demo-handle-input"
        className="flex items-center justify-between text-xs font-medium text-zinc-800 dark:text-zinc-200"
      >
        <span>Workspace handle</span>
        <span className="font-mono text-[10px] text-zinc-400">required</span>
      </label>
      <input
        id="demo-handle-input"
        type="text"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        placeholder="compose-studio"
        className="bevel-surface w-full rounded-[9px] px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
      />
    </div>
  );
}

/* 13. Resizable */
export function ResizableDemo() {
  const [split, setSplit] = useState(42);

  return (
    <div className="w-full max-w-[300px] space-y-2.5">
      <div className="bevel-frame-outer rounded-[12px] p-1">
        <div className="flex h-20 overflow-hidden rounded-[8px]">
          <div
            style={{ width: `${split}%` }}
            className="bevel-frame-inner flex items-center justify-center font-mono text-[11px] text-zinc-700 dark:text-zinc-200"
          >
            {split}%
          </div>
          <div className="w-1 bg-zinc-200 dark:bg-zinc-700" />
          <div
            style={{ width: `${100 - split}%` }}
            className="bevel-well flex items-center justify-center font-mono text-[11px] text-zinc-500 dark:text-zinc-400"
          >
            {100 - split}%
          </div>
        </div>
      </div>
      <div className="flex justify-center gap-1.5">
        {[30, 50, 70].map((pct) => (
          <button
            key={pct}
            type="button"
            onClick={() => setSplit(pct)}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
              split === pct ? "bevel-btn-primary" : "bevel-btn"
            }`}
          >
            {pct}/{100 - pct}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 14. Scroll Area */
const VERSIONS = [
  "v4.3.3 — Flat telemetry charts",
  "v4.3.2 — Concentric studio bench",
  "v4.3.1 — Squircle range slider",
  "v4.3.0 — AI-Native prompt composer",
  "v4.2.9 — Figma hover overlay",
  "v4.2.8 — Halftone lakeside canvas",
] as const;

export function ScrollAreaDemo() {
  return (
    <div className="bevel-frame-outer w-full max-w-[280px] rounded-[12px] p-1">
      <div className="bevel-well h-32 space-y-1.5 overflow-y-auto rounded-[8px] p-2.5">
        {VERSIONS.map((v) => (
          <div
            key={v}
            className="bevel-frame-inner rounded-[6px] px-2.5 py-1.5 font-mono text-[10px] text-zinc-700 dark:text-zinc-300"
          >
            {v}
          </div>
        ))}
      </div>
    </div>
  );
}

/* 15. Separator */
export function SeparatorDemo() {
  return (
    <div className="bevel-surface w-full max-w-[270px] rounded-[12px] p-3.5">
      <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
        ComposeUI Design
      </p>
      <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
        Open-source UI tokens
      </p>
      <div className="my-2.5 h-px w-full bg-black/[0.08] dark:bg-white/[0.08]" />
      <div className="flex h-4 items-center gap-3 text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
        <span>Docs</span>
        <span className="h-full w-px bg-black/[0.08] dark:bg-white/[0.08]" />
        <span>API</span>
        <span className="h-full w-px bg-black/[0.08] dark:bg-white/[0.08]" />
        <span>Source</span>
      </div>
    </div>
  );
}

/* 16. Typography */
export function TypographyDemo() {
  return (
    <div className="w-full max-w-[300px] space-y-1.5 text-left">
      <p className="text-lg font-semibold tracking-[-0.03em] text-zinc-950 dark:text-zinc-50">
        Sculpted typography.
      </p>
      <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
        Geist Sans paired with{" "}
        <code className="bevel-pill rounded px-1 py-0.5 font-mono text-[10px] text-zinc-900 dark:text-zinc-100">
          Geist Mono
        </code>{" "}
        for clear hierarchy.
      </p>
    </div>
  );
}
