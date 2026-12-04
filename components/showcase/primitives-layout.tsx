"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
} from "@/components/ui/icons";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import WheelScrollArea from "@/components/ui/wheel-scroll-area";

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
    body: "Calibrated luminance tokens adapt automatically under .dark and data-theme-scope.",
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
                className="group/acc flex w-full cursor-pointer items-center justify-between gap-2 text-left text-xs font-medium text-zinc-950 transition-colors dark:text-zinc-50"
              >
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    style={open ? { background: "var(--comp-solid)" } : undefined}
                    className={`h-1.5 w-1.5 rounded-full transition-all duration-250 ${
                      open
                        ? "scale-100"
                        : "scale-75 bg-zinc-300 dark:bg-zinc-700"
                    }`}
                  />
                  <span>{item.title}</span>
                </span>
                <ChevronDownIcon
                  className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/acc:text-zinc-700 dark:group-hover/acc:text-zinc-200 ${
                    open ? "rotate-180 text-zinc-700 dark:text-zinc-200" : ""
                  }`}
                />
              </button>
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  open
                    ? "mt-1.5 grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <p
                  className={`overflow-hidden pl-3.5 text-[11px] leading-relaxed text-zinc-500 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:text-zinc-400 ${
                    open ? "translate-y-0" : "-translate-y-1"
                  }`}
                >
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
  { id: "16/9", label: "16:9", cls: "aspect-video w-52" },
  { id: "4/3", label: "4:3", cls: "aspect-[4/3] w-44" },
  { id: "1/1", label: "1:1", cls: "aspect-square w-32" },
] as const;

export function AspectRatioDemo() {
  const [ratio, setRatio] = useState<"16/9" | "4/3" | "1/1">("16/9");
  const active = RATIO_OPTIONS.find((r) => r.id === ratio) ?? RATIO_OPTIONS[0];

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className={`bevel-well relative flex items-center justify-center rounded-[10px] transition-all duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${active.cls}`}
      >
        <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 rounded-tl-[2px] border-t border-l border-zinc-400/60 dark:border-zinc-500/60" />
        <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 rounded-tr-[2px] border-t border-r border-zinc-400/60 dark:border-zinc-500/60" />
        <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 rounded-bl-[2px] border-b border-l border-zinc-400/60 dark:border-zinc-500/60" />
        <span className="pointer-events-none absolute right-2 bottom-2 h-2 w-2 rounded-br-[2px] border-r border-b border-zinc-400/60 dark:border-zinc-500/60" />
        <span
          key={active.id}
          className="bevel-pill micro-pop rounded-full px-2.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:text-zinc-200"
        >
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
        className="group/av relative cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
      >
        <span className="bevel-btn flex h-11 w-11 items-center justify-center rounded-full font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          SR
        </span>
        <span className="absolute right-0 bottom-0 flex h-3 w-3 items-center justify-center">
          {statusOnline && (
            <span className="micro-pulse-ring absolute inset-0 rounded-full bg-emerald-500/60" />
          )}
          <span
            className={`relative h-3 w-3 rounded-full border-2 border-white transition-colors duration-200 dark:border-zinc-900 ${
              statusOnline ? "bg-emerald-500" : "bg-amber-500"
            }`}
          />
        </span>
      </button>

      <div className="group/stack flex -space-x-2.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:space-x-0.5">
        {["AK", "MJ", "TC", "+4"].map((init) => (
          <span
            key={init}
            className="bevel-pill flex h-8 w-8 items-center justify-center rounded-full border border-white font-mono text-[10px] font-medium text-zinc-700 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/stack:-translate-y-0.5 dark:border-zinc-900 dark:text-zinc-200"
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
    <nav aria-label="Breadcrumb" className="bevel-surface rounded-full px-3 py-1.5">
      <ol className="flex items-center gap-1 text-xs">
        {CRUMB_PATHS.map((crumb, idx) => {
          const active = idx === activeIdx;
          return (
            <li key={crumb} className="flex items-center gap-1">
              {idx > 0 && (
                <ChevronRightIcon className="h-3 w-3 text-zinc-400 dark:text-zinc-600" />
              )}
              <button
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`cursor-pointer rounded-full px-2 py-0.5 transition-all duration-200 ${
                  active
                    ? "bevel-tab-thumb font-semibold text-zinc-950 dark:text-zinc-50"
                    : "text-zinc-500 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100"
                }`}
              >
                {crumb}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* 5. Card */
export function CardDemo() {
  const [starred, setStarred] = useState(false);
  const [copiedSpec, setCopiedSpec] = useState(false);

  function handleCopySpec() {
    navigator.clipboard?.writeText("radius: 12px / 8px").catch(() => {});
    setCopiedSpec(true);
    window.setTimeout(() => setCopiedSpec(false), 1200);
  }

  return (
    <div className="bevel-frame-outer w-full max-w-[290px] rounded-[12px] p-1 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5">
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
        <button
          type="button"
          onClick={handleCopySpec}
          className="bevel-well mt-3 flex w-full cursor-pointer items-center justify-between rounded-[8px] px-3 py-2 font-mono text-[11px] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-100"
        >
          <span>radius: 12px / 8px</span>
          {copiedSpec && (
            <span className="micro-pop inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400">
              <CheckIcon className="h-2.5 w-2.5" drawn />
            </span>
          )}
        </button>
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setStarred((s) => !s)}
            className="bevel-btn inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-[11px] font-medium"
          >
            <svg
              key={String(starred)}
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill={starred ? "currentColor" : "none"}
              className={`micro-pop h-3 w-3 ${
                starred
                  ? "text-amber-500"
                  : "text-zinc-400 dark:text-zinc-500"
              }`}
            >
              <path
                d="m8 2 1.85 3.75 4.15.6-3 2.92.71 4.13L8 11.45 4.29 13.4l.71-4.13-3-2.92 4.15-.6L8 2Z"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinejoin="round"
              />
            </svg>
            <span>{starred ? "Starred" : "Star"}</span>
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
  const [dir, setDir] = useState<"next" | "prev">("next");

  function go(nextIdx: number, direction: "next" | "prev") {
    setDir(direction);
    setIdx((nextIdx + SLIDES.length) % SLIDES.length);
  }

  return (
    <div className="flex w-full max-w-[300px] flex-col items-center gap-3">
      <div className="flex w-full items-center gap-2">
        <button
          type="button"
          onClick={() => go(idx - 1, "prev")}
          aria-label="Previous slide"
          className="bevel-btn group/prev flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full"
        >
          <ArrowLeftIcon className="h-3 w-3 transition-transform duration-200 group-hover/prev:-translate-x-0.5" />
        </button>

        <div className="bevel-surface flex h-20 flex-1 flex-col items-center justify-center overflow-hidden rounded-[10px] px-3 text-center">
          <div
            key={`${idx}-${dir}`}
            className={dir === "next" ? "motion-slide-left" : "motion-slide-right"}
          >
            <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
              {SLIDES[idx].title}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              {SLIDES[idx].note}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => go(idx + 1, "next")}
          aria-label="Next slide"
          className="bevel-btn group/next flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full"
        >
          <ArrowRightIcon className="h-3 w-3 transition-transform duration-200 group-hover/next:translate-x-0.5" />
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            type="button"
            onClick={() => go(i, i >= idx ? "next" : "prev")}
            aria-label={`Go to slide ${i + 1}`}
            style={i === idx ? { background: "var(--comp-solid)" } : undefined}
            className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              i === idx
                ? "w-5"
                : "w-1.5 bg-zinc-300 hover:bg-zinc-400 dark:bg-zinc-700 dark:hover:bg-zinc-500"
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
    <div className="w-full max-w-[290px]">
      <div className="bevel-surface flex items-center justify-between rounded-[10px] px-3 py-2">
        <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
          3 tokens pinned
        </span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label="Toggle collapsible list"
          className="bevel-btn flex h-6 w-6 cursor-pointer items-center justify-center rounded-md"
        >
          <ChevronDownIcon
            className={`h-3 w-3 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "mt-2 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-1.5">
            {["--bevel-noise", "--bevel-glow", "--chart-1"].map((tok, i) => (
              <div
                key={tok}
                style={{ transitionDelay: open ? `${i * 35}ms` : "0ms" }}
                className={`bevel-well rounded-[8px] px-3 py-1.5 font-mono text-[11px] text-zinc-700 transition-transform duration-250 dark:text-zinc-300 ${
                  open ? "translate-y-0" : "-translate-y-1"
                }`}
              >
                {tok}
              </div>
            ))}
          </div>
        </div>
      </div>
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
        className="bevel-surface flex w-full items-center justify-between gap-3 rounded-[10px] px-3.5 py-2.5 transition-all duration-250"
      >
        <span
          key={`badge-${dir}`}
          className="bevel-pill micro-pop rounded-md px-2 py-0.5 font-mono text-[10px] uppercase"
        >
          {dir}
        </span>
        <span
          key={`text-${dir}`}
          className={
            dir === "rtl"
              ? "motion-slide-right text-xs text-zinc-700 dark:text-zinc-200"
              : "motion-slide-left text-xs text-zinc-700 dark:text-zinc-200"
          }
        >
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
    <div
      className={`flex w-full max-w-[290px] flex-col items-center rounded-[12px] border-[1.5px] border-dashed p-5 text-center transition-colors duration-300 ${
        created
          ? "border-emerald-500/45 bg-emerald-500/[0.04] dark:border-emerald-400/35 dark:bg-emerald-500/[0.06]"
          : "border-zinc-300/90 bg-white/50 dark:border-zinc-700 dark:bg-zinc-900/40"
      }`}
    >
      <span
        key={String(created)}
        className={`bevel-btn micro-pop flex h-9 w-9 items-center justify-center rounded-[10px] font-mono text-xs ${
          created ? "text-emerald-600 dark:text-emerald-400" : ""
        }`}
      >
        {created ? (
          <CheckIcon className="h-4 w-4" drawn />
        ) : (
          <span>+</span>
        )}
      </span>
      <p key={`title-${created}`} className="ai-fade-up mt-2.5 text-xs font-semibold text-zinc-950 dark:text-zinc-50">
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
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors duration-250 ${
            verified
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              : "bg-zinc-200/70 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
          }`}
        >
          {verified ? (
            <CheckIcon className="h-3 w-3" drawn />
          ) : (
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
          )}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-zinc-950 dark:text-zinc-50">
            Security key synced
          </p>
          <p className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
            Verified via hardware passkey
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setVerified((v) => !v)}
        className={`shrink-0 cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium transition-all duration-200 ${
          verified ? "bevel-btn-primary" : "bevel-btn"
        }`}
      >
        {verified ? "Done" : "Verify"}
      </button>
    </div>
  );
}

/* 11. Kbd */
const KEY_CHORDS = [
  { id: "⌘K", keys: ["⌘", "K"], match: "k", label: "Quick Search" },
  { id: "⇧⌘P", keys: ["⇧", "⌘", "P"], match: "p", label: "Command Palette" },
  { id: "Esc", keys: ["Esc"], match: "escape", label: "Dismiss Overlay" },
  { id: "⌥Space", keys: ["⌥", "Space"], match: " ", label: "AI Composer" },
] as const;

export function KbdDemo() {
  const [pressedChord, setPressedChord] = useState<string>("⌘K");
  const [livePressed, setLivePressed] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      const found = KEY_CHORDS.find((c) => c.match === key);
      if (found) {
        setPressedChord(found.id);
        setLivePressed(found.id);
      }
    };

    const onKeyUp = () => setLivePressed(null);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  const activeMeta =
    KEY_CHORDS.find((c) => c.id === pressedChord) ?? KEY_CHORDS[0];

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {KEY_CHORDS.map((chord) => {
          const active = pressedChord === chord.id;
          const depressed = livePressed === chord.id;
          return (
            <button
              key={chord.id}
              type="button"
              onClick={() => setPressedChord(chord.id)}
              aria-pressed={active}
              data-pressed={depressed ? "true" : undefined}
              className="motion-keycap inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-black/[0.08] bg-zinc-50/90 p-1 shadow-[0_2px_0_rgba(0,0,0,0.06)] transition-all duration-150 dark:border-white/[0.1] dark:bg-zinc-900/90 dark:shadow-[0_2px_0_rgba(0,0,0,0.5)]"
            >
              {chord.keys.map((cap) => (
                <kbd
                  key={cap}
                  className={`inline-flex min-w-[20px] items-center justify-center rounded-[5px] px-1.5 py-0.5 font-mono text-[10.5px] font-medium transition-colors duration-150 ${
                    active
                      ? "bevel-btn-primary"
                      : "bevel-btn text-zinc-700 dark:text-zinc-200"
                  }`}
                >
                  {cap}
                </kbd>
              ))}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500" />
        <span key={activeMeta.id} className="micro-pop">
          {activeMeta.label} ({activeMeta.id})
        </span>
      </div>
    </div>
  );
}

/* 12. Label */
export function LabelDemo() {
  const [val, setVal] = useState("");
  const valid = val.trim().length >= 3;

  return (
    <div className="w-full max-w-[240px] space-y-1.5 text-left">
      <label
        htmlFor="demo-handle-input"
        className="flex items-center justify-between text-xs font-medium text-zinc-800 dark:text-zinc-200"
      >
        <span>Workspace handle</span>
        <span
          key={valid ? "ok" : "req"}
          className={`micro-pop font-mono text-[10px] ${
            valid
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-zinc-400 dark:text-zinc-500"
          }`}
        >
          {valid ? "valid" : "required"}
        </span>
      </label>
      <input
        id="demo-handle-input"
        type="text"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        placeholder="compose-studio"
        className="bevel-surface w-full rounded-[9px] px-3 py-1.5 text-xs text-zinc-900 transition-shadow duration-200 placeholder:text-zinc-400 focus:ring-2 focus:ring-zinc-900/15 focus:outline-none dark:text-zinc-100 dark:focus:ring-white/20"
      />
    </div>
  );
}

/* 13. Resizable */
export function ResizableDemo() {
  const [split, setSplit] = useState(42);
  const trackRef = useRef<HTMLDivElement | null>(null);

  function handleDragStart(e: React.PointerEvent<HTMLButtonElement>) {
    e.preventDefault();
    const track = trackRef.current;
    if (!track) return;

    const updateFromClientX = (clientX: number) => {
      const rect = track.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = Math.round(((clientX - rect.left) / rect.width) * 100);
      setSplit(Math.max(22, Math.min(78, pct)));
    };

    const onMove = (moveEvent: PointerEvent) => updateFromClientX(moveEvent.clientX);
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  return (
    <div className="w-full max-w-[300px] space-y-2.5">
      <div className="bevel-frame-outer rounded-[12px] p-1">
        <div
          ref={trackRef}
          className="flex h-20 overflow-hidden rounded-[8px] select-none"
        >
          <div
            style={{ width: `${split}%` }}
            className="bevel-frame-inner flex items-center justify-center font-mono text-[11px] text-zinc-700 transition-[width] duration-75 dark:text-zinc-200"
          >
            {split}%
          </div>
          <button
            type="button"
            onPointerDown={handleDragStart}
            aria-label="Drag to resize split panes"
            className="group/drag relative flex w-2.5 shrink-0 cursor-col-resize items-center justify-center bg-zinc-200/80 transition-colors hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700"
          >
            <span className="h-6 w-[2px] rounded-full bg-zinc-400 transition-transform duration-150 group-hover/drag:scale-y-125 group-hover/drag:bg-zinc-700 dark:bg-zinc-500 dark:group-hover/drag:bg-zinc-200" />
          </button>
          <div
            style={{ width: `${100 - split}%` }}
            className="bevel-well flex items-center justify-center font-mono text-[11px] text-zinc-500 transition-[width] duration-75 dark:text-zinc-400"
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
            className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] transition-all duration-150 ${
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
  "v4.2.7 — Dual-handle range picker",
  "v4.2.6 — Wheel blur scroll container",
] as const;

export function ScrollAreaDemo() {
  const [selected, setSelected] = useState<string>(VERSIONS[0]);

  return (
    <div className="bevel-frame-outer w-full max-w-[280px] rounded-[12px] p-1">
      <div className="bevel-well overflow-hidden rounded-[8px]">
        <WheelScrollArea
          wheel3d
          snap
          viewportClassName="h-36 space-y-1.5 px-2.5 py-3"
        >
          {VERSIONS.map((v) => {
            const active = selected === v;
            return (
              <button
                key={v}
                type="button"
                onClick={() => setSelected(v)}
                className={`block w-full snap-center cursor-pointer truncate rounded-[7px] px-2.5 py-1.5 text-left font-mono text-[10px] transition-[transform,opacity,filter,background-color] duration-150 ${
                  active
                    ? "bevel-btn-primary"
                    : "bevel-frame-inner text-zinc-700 dark:text-zinc-300"
                }`}
              >
                {v}
              </button>
            );
          })}
        </WheelScrollArea>
      </div>
    </div>
  );
}

/* 15. Separator */
const SEP_LINKS = ["Docs", "API", "Source"] as const;

export function SeparatorDemo() {
  const [active, setActive] = useState<(typeof SEP_LINKS)[number]>("Docs");

  return (
    <div className="bevel-surface w-full max-w-[270px] rounded-[12px] p-3.5 text-left">
      <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
        ComposeUI Design
      </p>
      <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
        Open-source UI tokens
      </p>
      <div className="my-2.5 h-px w-full bg-black/[0.08] dark:bg-white/[0.08]" />
      <div className="flex h-5 items-center gap-2.5 text-[11px] font-medium">
        {SEP_LINKS.map((item, idx) => (
          <span key={item} className="flex items-center gap-2.5">
            {idx > 0 && (
              <span className="h-3.5 w-px bg-black/[0.08] dark:bg-white/[0.08]" />
            )}
            <button
              type="button"
              onClick={() => setActive(item)}
              className={`cursor-pointer rounded-md px-1.5 py-0.5 transition-colors ${
                active === item
                  ? "bevel-pill text-zinc-950 dark:text-zinc-50"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {item}
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

/* 16. Typography */
export function TypographyDemo() {
  const [copied, setCopied] = useState(false);

  function handleCopyFont() {
    navigator.clipboard?.writeText("font-mono").catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div className="w-full max-w-[300px] space-y-1.5 text-left">
      <p className="text-lg font-semibold tracking-[-0.03em] text-zinc-950 dark:text-zinc-50">
        Sculpted typography.
      </p>
      <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
        Geist Sans paired with{" "}
        <button
          type="button"
          onClick={handleCopyFont}
          className="bevel-pill inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] text-zinc-900 transition-transform duration-150 hover:-translate-y-0.5 dark:text-zinc-100"
        >
          <span>{copied ? "Copied" : "Geist Mono"}</span>
        </button>{" "}
        for clear hierarchy.
      </p>
    </div>
  );
}
