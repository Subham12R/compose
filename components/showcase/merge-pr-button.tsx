"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, GitCommitHorizontal, GitMerge, GitPullRequestArrow, Loader2, RotateCcw } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Merge PR Button: a concentric-bevel split action for merging pull         */
/*  requests. Switch between Squash, Merge Commit, and Rebase; click to run   */
/*  through a smooth merging sheen into a GitHub-style purple Merged state.   */
/* -------------------------------------------------------------------------- */

const CSS = `
@keyframes mpb-sheen {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(220%); }
}
@keyframes mpb-pop {
  0% { transform: scale(0.7); opacity: 0; }
  65% { transform: scale(1.12); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .mpb-root, .mpb-root * { animation: none !important; transition-duration: 1ms !important; }
}
`;

export type MergeMethod = "squash" | "merge" | "rebase";
export type MergeStatus = "ready" | "merging" | "merged";

const METHODS: readonly {
  id: MergeMethod;
  label: string;
  title: string;
  detail: string;
  icon: typeof GitMerge;
}[] = [
  {
    id: "squash",
    label: "Squash and merge",
    title: "Squash and merge",
    detail: "Combine all commits into one clean commit on main.",
    icon: GitMerge,
  },
  {
    id: "merge",
    label: "Merge pull request",
    title: "Create a merge commit",
    detail: "Preserve full branch history with a merge commit.",
    icon: GitCommitHorizontal,
  },
  {
    id: "rebase",
    label: "Rebase and merge",
    title: "Rebase and merge",
    detail: "Replay commits linearly onto the base branch.",
    icon: GitPullRequestArrow,
  },
];

export interface MergePrButtonProps {
  prNumber?: number;
  defaultMethod?: MergeMethod;
  onMerge?: (method: MergeMethod) => void;
  className?: string;
}

const SPRING = "cubic-bezier(0.34, 1.38, 0.64, 1)";
const FLOW = "cubic-bezier(0.22, 1, 0.36, 1)";

export function MergePrButton({
  prNumber = 482,
  defaultMethod = "squash",
  onMerge,
  className = "",
}: MergePrButtonProps) {
  const [method, setMethod] = useState<MergeMethod>(defaultMethod);
  const [status, setStatus] = useState<MergeStatus>("ready");
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoverRect, setHoverRect] = useState<{ top: number; height: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | undefined>(undefined);

  const current = METHODS.find((m) => m.id === method) ?? METHODS[0];
  const MethodIcon = current.icon;

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const handleMerge = () => {
    if (status !== "ready") return;
    setMenuOpen(false);
    setStatus("merging");
    timerRef.current = window.setTimeout(() => {
      setStatus("merged");
      onMerge?.(method);
    }, 1150);
  };

  const reset = () => {
    window.clearTimeout(timerRef.current);
    setStatus("ready");
  };

  return (
    <div ref={rootRef} className={`mpb-root relative inline-flex flex-col items-center ${className}`}>
      <style href="compose-merge-pr-button" precedence="default">
        {CSS}
      </style>

      {/* Concentric outer bezel */}
      <div className="bevel-frame-outer inline-flex items-center rounded-[14px] p-1">
        <div
          className={`relative inline-flex h-10 items-center overflow-hidden rounded-[10px] text-[13px] font-medium text-white shadow-sm transition-colors duration-300 ${
            status === "merged"
              ? "bg-violet-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] dark:bg-violet-600"
              : "bg-emerald-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] dark:bg-emerald-600"
          }`}
        >
          {/* Merging kinetic sheen */}
          {status === "merging" && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              style={{ animation: "mpb-sheen 900ms ease-in-out infinite" }}
            />
          )}

          {/* Main merge trigger */}
          <button
            type="button"
            disabled={status !== "ready"}
            onClick={handleMerge}
            className="relative flex h-full cursor-pointer items-center gap-2 px-3.5 outline-none transition-colors hover:bg-black/8 active:scale-[0.985] disabled:cursor-default disabled:hover:bg-transparent"
          >
            {status === "merging" ? (
              <Loader2 size={17} className="animate-spin" aria-hidden="true" />
            ) : status === "merged" ? (
              <span
                className="inline-flex"
                style={{ animation: "mpb-pop 380ms cubic-bezier(0.34,1.4,0.64,1) both" }}
              >
                <GitMerge size={17} aria-hidden="true" />
              </span>
            ) : (
              <MethodIcon size={17} aria-hidden="true" />
            )}
            <span className="whitespace-nowrap">
              {status === "merging"
                ? `Merging #${prNumber}…`
                : status === "merged"
                  ? `Merged #${prNumber}`
                  : current.label}
            </span>
          </button>

          {/* Split chevron dropdown when ready, or reset icon when merged */}
          {status === "ready" ? (
            <>
              <span aria-hidden="true" className="h-5 w-px bg-white/25" />
              <button
                type="button"
                aria-label="Choose merge method"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex h-full w-8 cursor-pointer items-center justify-center outline-none transition-colors hover:bg-black/10 focus-visible:bg-black/15"
              >
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${menuOpen ? "rotate-180" : ""}`}
                />
              </button>
            </>
          ) : status === "merged" ? (
            <>
              <span aria-hidden="true" className="h-5 w-px bg-white/25" />
              <button
                type="button"
                aria-label="Reset merge state"
                onClick={reset}
                className="flex h-full w-8 cursor-pointer items-center justify-center outline-none transition-colors hover:bg-black/15"
              >
                <RotateCcw size={15} />
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Merge strategy popover with spring open/close & flowy hover highlight */}
      <div
        role="menu"
        aria-label="Merge strategy"
        aria-hidden={!menuOpen}
        className="bevel-frame-outer absolute top-full left-1/2 z-30 mt-2 w-[284px] origin-top -translate-x-1/2 rounded-[16px] p-1 shadow-2xl"
        style={{
          opacity: menuOpen ? 1 : 0,
          transform: menuOpen ? "translateY(0px) scale(1)" : "translateY(-8px) scale(0.95)",
          filter: menuOpen ? "blur(0px)" : "blur(4px)",
          pointerEvents: menuOpen ? "auto" : "none",
          transition: menuOpen
            ? `transform 340ms ${SPRING}, opacity 190ms ease, filter 200ms ease`
            : `transform 170ms ${FLOW}, opacity 140ms ease, filter 150ms ease`,
        }}
      >
        <div
          ref={listRef}
          onPointerLeave={() => setHoverRect(null)}
          className="relative rounded-[12px] border border-black/[0.06] bg-white p-1 dark:border-white/[0.08] dark:bg-[#18181b]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-1 top-0 rounded-[9px] bg-black/[0.05] dark:bg-white/[0.08]"
            style={{
              transform: `translate3d(0, ${hoverRect?.top ?? 4}px, 0)`,
              height: hoverRect?.height ?? 50,
              opacity: hoverRect ? 1 : 0,
              transition: `transform 210ms ${FLOW}, height 210ms ${FLOW}, opacity 140ms ease`,
            }}
          />
          {METHODS.map((item) => {
            const IconComp = item.icon;
            const selected = item.id === method;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                tabIndex={menuOpen ? 0 : -1}
                onPointerEnter={(e) => {
                  const cr = listRef.current?.getBoundingClientRect();
                  const er = e.currentTarget.getBoundingClientRect();
                  if (cr) setHoverRect({ top: er.top - cr.top, height: er.height });
                }}
                onClick={() => {
                  setMethod(item.id);
                  setMenuOpen(false);
                }}
                className="relative z-10 flex w-full cursor-pointer items-start gap-2.5 rounded-[9px] px-2.5 py-2 text-left outline-none"
              >
                <IconComp size={17} className="mt-0.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[12.5px] font-semibold text-zinc-900 dark:text-zinc-50">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-zinc-500 dark:text-zinc-400">
                    {item.detail}
                  </span>
                </span>
                {selected && <Check size={14} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function MergePrButtonDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex w-full flex-col items-center gap-3 ${compact ? "py-2" : "py-10"}`}>
      <MergePrButton />
      {!compact && (
        <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
          All checks passed · click chevron to switch merge strategy
        </p>
      )}
    </div>
  );
}
