"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, ChevronRight, Gauge } from "lucide-react";
import { BrandIcon } from "@/components/ui/brand-icons";
import { appleButton, appleMuted } from "./apple-surface";

/* -------------------------------------------------------------------------- */
/*  Model Picker: flagship AI model selector with real brand marks, zero-lag  */
/*  flowy sliding hover highlight, spring open/close reveal, and a nested     */
/*  reasoning-effort submenu.                                                 */
/* -------------------------------------------------------------------------- */

const SPRING = "cubic-bezier(0.34, 1.38, 0.64, 1)";
const FLOW = "cubic-bezier(0.22, 1, 0.36, 1)";

function OpenAiMark({ size = 15 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08-4.778 2.758a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
    </svg>
  );
}

function GeminiMark({ size = 15 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="mp-gemini" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4285f4" />
          <stop offset="50%" stopColor="#9b72cb" />
          <stop offset="100%" stopColor="#d96570" />
        </linearGradient>
      </defs>
      <path
        d="M12 2C12 7.52 16.48 12 22 12C16.48 12 12 16.48 12 22C12 16.48 7.52 12 2 12C7.52 12 12 7.52 12 2Z"
        fill="url(#mp-gemini)"
      />
    </svg>
  );
}

interface ModelItem {
  id: string;
  name: string;
  detail: string;
  renderIcon: (size?: number) => ReactNode;
}

const MODELS: readonly ModelItem[] = [
  {
    id: "gpt-5.4",
    name: "GPT-5.4",
    detail: "OpenAI · Flagship reasoning & multimodal",
    renderIcon: (size = 15) => <OpenAiMark size={size} />,
  },
  {
    id: "gpt-5.4-codex",
    name: "GPT-5.4 Codex",
    detail: "OpenAI · Autonomous coding & repo edits",
    renderIcon: (size = 15) => (
      <span className="text-emerald-600 dark:text-emerald-400">
        <OpenAiMark size={size} />
      </span>
    ),
  },
  {
    id: "claude-opus-4.6",
    name: "Claude Opus 4.6",
    detail: "Anthropic · Deep architecture & writing",
    renderIcon: (size = 15) => <BrandIcon name="claude" size={size} color="#D97757" />,
  },
  {
    id: "claude-sonnet-4.6",
    name: "Claude Sonnet 4.6",
    detail: "Anthropic · Fast everyday engineering",
    renderIcon: (size = 15) => <BrandIcon name="claude" size={size} color="#E89A7C" />,
  },
  {
    id: "gemini-3.1-pro",
    name: "Gemini 3.1 Pro",
    detail: "Google · Long context & native multimodal",
    renderIcon: (size = 15) => <GeminiMark size={size} />,
  },
  {
    id: "gemini-3-flash",
    name: "Gemini 3 Flash",
    detail: "Google · Ultra-low latency & throughput",
    renderIcon: (size = 15) => <GeminiMark size={size} />,
  },
];

const EFFORT = [
  { id: "low", name: "Low", detail: "Quickest responses" },
  { id: "medium", name: "Medium", detail: "Balance of speed and depth" },
  { id: "high", name: "High", detail: "More time for hard problems" },
  { id: "max", name: "Maximum", detail: "Deepest reasoning pass" },
] as const;

export function ModelPicker({ onChange }: { onChange?: (selection: { model: string; effort: string }) => void }) {
  const [model, setModel] = useState<ModelItem>(MODELS[0]);
  const [effort, setEffort] = useState<(typeof EFFORT)[number]>(EFFORT[1]);
  const [open, setOpen] = useState(false);
  const [subOpen, setSubOpen] = useState(false);

  // Smooth flowy hover pill rect for main list & submenu
  const [hoverRect, setHoverRect] = useState<{ top: number; height: number } | null>(null);
  const [subRect, setSubRect] = useState<{ top: number; height: number } | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const subListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSubOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setSubOpen(false);
      }
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const moveHighlight = (
    el: HTMLElement | null,
    container: HTMLElement | null,
    setter: (r: { top: number; height: number } | null) => void,
  ) => {
    if (!el || !container) return;
    const cr = container.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    setter({ top: er.top - cr.top, height: er.height });
  };

  return (
    <div ref={rootRef} className="relative flex w-full justify-center py-2">
      {/* Trigger button */}
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          setSubOpen(false);
          setHoverRect(null);
        }}
        className={`inline-flex items-center gap-2 active:scale-[0.97] ${appleButton}`}
        style={{ transition: `transform 260ms ${SPRING}` }}
      >
        <span className="inline-flex shrink-0 items-center justify-center text-zinc-900 dark:text-zinc-100">
          {model.renderIcon(17)}
        </span>
        <span className="font-semibold text-zinc-900 dark:text-zinc-50">{model.name}</span>
        <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          · {effort.name}
        </span>
        <ChevronDown
          size={15}
          className={`${appleMuted} transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* Main dropdown with spring open/close reveal */}
      <div
        role="menu"
        aria-label="Model and reasoning effort"
        aria-hidden={!open}
        className="bevel-frame-outer absolute top-full left-1/2 z-40 mt-2 w-[316px] origin-top -translate-x-1/2 rounded-[18px] p-1 shadow-2xl"
        style={{
          opacity: open ? 1 : 0,
          transform: open ? "translateY(0px) scale(1)" : "translateY(-8px) scale(0.95)",
          filter: open ? "blur(0px)" : "blur(4px)",
          pointerEvents: open ? "auto" : "none",
          transition: open
            ? `transform 360ms ${SPRING}, opacity 200ms ease, filter 220ms ease`
            : `transform 180ms ${FLOW}, opacity 140ms ease, filter 160ms ease`,
        }}
      >
        <div
          ref={listRef}
          onPointerLeave={() => setHoverRect(null)}
          className="relative rounded-[14px] border border-black/[0.06] bg-white p-1 dark:border-white/[0.08] dark:bg-[#18181b]"
        >
          {/* Flowy sliding hover highlight pill */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1 top-0 rounded-[10px] bg-black/[0.05] dark:bg-white/[0.08]"
            style={{
              transform: `translate3d(0, ${hoverRect?.top ?? 4}px, 0)`,
              height: hoverRect?.height ?? 44,
              opacity: hoverRect ? 1 : 0,
              transition: `transform 220ms ${FLOW}, height 220ms ${FLOW}, opacity 140ms ease`,
            }}
          />

          {MODELS.map((item) => {
            const selected = model.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                tabIndex={open ? 0 : -1}
                onPointerEnter={(e) => {
                  moveHighlight(e.currentTarget, listRef.current, setHoverRect);
                  setSubOpen(false);
                }}
                onFocus={(e) => moveHighlight(e.currentTarget, listRef.current, setHoverRect)}
                onClick={() => {
                  setModel(item);
                  onChange?.({ model: item.id, effort: effort.id });
                  setOpen(false);
                  setSubOpen(false);
                }}
                className="relative z-10 flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left text-xs outline-none"
              >
                <span className="bevel-well grid size-8 shrink-0 place-items-center rounded-[9px] text-zinc-900 dark:text-zinc-100">
                  {item.renderIcon(18)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-zinc-900 dark:text-zinc-50">{item.name}</span>
                  <span className={`block truncate text-[11px] ${appleMuted}`}>{item.detail}</span>
                </span>
                {selected && <Check size={16} className="shrink-0 text-zinc-900 dark:text-zinc-50" aria-label="Selected" />}
              </button>
            );
          })}

          <div className="mx-2 my-1 border-t border-black/[0.06] dark:border-white/[0.08]" />

          {/* Nested Reasoning Effort trigger */}
          <div className="relative">
            <button
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={subOpen}
              tabIndex={open ? 0 : -1}
              onPointerEnter={(e) => {
                moveHighlight(e.currentTarget, listRef.current, setHoverRect);
                setSubOpen(true);
              }}
              onFocus={(e) => moveHighlight(e.currentTarget, listRef.current, setHoverRect)}
              onClick={() => setSubOpen((s) => !s)}
              className="relative z-10 flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 text-left text-xs outline-none"
            >
              <span className="bevel-well grid size-8 shrink-0 place-items-center rounded-[9px] text-zinc-600 dark:text-zinc-300">
                <Gauge size={17} />
              </span>
              <span className="flex-1 font-medium text-zinc-900 dark:text-zinc-100">Reasoning effort</span>
              <span className={`text-[11px] font-medium ${appleMuted}`}>{effort.name}</span>
              <ChevronRight size={15} className={appleMuted} />
            </button>

            {/* Nested Effort Submenu with spring open/close reveal */}
            <div
              role="menu"
              aria-label="Reasoning effort"
              aria-hidden={!subOpen}
              className="bevel-frame-outer absolute bottom-0 left-full z-50 ml-2 w-[232px] origin-bottom-left rounded-[16px] p-1 shadow-2xl"
              style={{
                opacity: open && subOpen ? 1 : 0,
                transform: open && subOpen ? "translateX(0px) scale(1)" : "translateX(-8px) scale(0.95)",
                filter: open && subOpen ? "blur(0px)" : "blur(4px)",
                pointerEvents: open && subOpen ? "auto" : "none",
                transition: open && subOpen
                  ? `transform 320ms ${SPRING}, opacity 180ms ease, filter 200ms ease`
                  : `transform 160ms ${FLOW}, opacity 120ms ease, filter 140ms ease`,
              }}
            >
              <div
                ref={subListRef}
                onPointerLeave={() => setSubRect(null)}
                className="relative rounded-[12px] border border-black/[0.06] bg-white p-1 dark:border-white/[0.08] dark:bg-[#18181b]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-1 top-0 rounded-[9px] bg-black/[0.05] dark:bg-white/[0.08]"
                  style={{
                    transform: `translate3d(0, ${subRect?.top ?? 4}px, 0)`,
                    height: subRect?.height ?? 42,
                    opacity: subRect ? 1 : 0,
                    transition: `transform 200ms ${FLOW}, height 200ms ${FLOW}, opacity 140ms ease`,
                  }}
                />
                {EFFORT.map((item) => {
                  const selected = effort.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      tabIndex={open && subOpen ? 0 : -1}
                      onPointerEnter={(e) => moveHighlight(e.currentTarget, subListRef.current, setSubRect)}
                      onFocus={(e) => moveHighlight(e.currentTarget, subListRef.current, setSubRect)}
                      onClick={() => {
                        setEffort(item);
                        onChange?.({ model: model.id, effort: item.id });
                        setSubOpen(false);
                        setOpen(false);
                      }}
                      className="relative z-10 flex w-full cursor-pointer items-center gap-2 rounded-[9px] px-2.5 py-2 text-left text-xs outline-none"
                    >
                      <span className="flex-1">
                        <span className="block font-semibold text-zinc-900 dark:text-zinc-50">{item.name}</span>
                        <span className={`block text-[11px] ${appleMuted}`}>{item.detail}</span>
                      </span>
                      {selected && <Check size={14} className="shrink-0 text-zinc-900 dark:text-zinc-50" aria-label="Selected" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
