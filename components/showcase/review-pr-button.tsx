"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CheckCircle2, ChevronDown, FileDiff, MessageSquare, RotateCcw, XCircle } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Review PR Button: a tactile review trigger with file-count badge that     */
/*  opens a concentric bevel review popover (Approve, Comment, Request        */
/*  changes) and morphs into a color-coded verdict pill upon submission.      */
/* -------------------------------------------------------------------------- */

export type ReviewVerdict = "approve" | "comment" | "changes";

const VERDICTS: readonly {
  id: ReviewVerdict;
  label: string;
  doneLabel: string;
  detail: string;
  icon: typeof CheckCircle2;
  accent: string;
  pillCls: string;
}[] = [
  {
    id: "approve",
    label: "Approve",
    doneLabel: "Approved",
    detail: "Submit feedback and approve merging these changes.",
    icon: CheckCircle2,
    accent: "text-emerald-600 dark:text-emerald-400",
    pillCls: "bg-emerald-600 text-white",
  },
  {
    id: "comment",
    label: "Comment",
    doneLabel: "Commented",
    detail: "Submit general feedback without explicit approval.",
    icon: MessageSquare,
    accent: "text-blue-600 dark:text-blue-400",
    pillCls: "bg-blue-600 text-white",
  },
  {
    id: "changes",
    label: "Request changes",
    doneLabel: "Changes requested",
    detail: "Require fixes before this pull request can merge.",
    icon: XCircle,
    accent: "text-rose-600 dark:text-rose-400",
    pillCls: "bg-rose-600 text-white",
  },
];

export interface ReviewPrButtonProps {
  filesChanged?: number;
  onSubmit?: (verdict: ReviewVerdict, note: string) => void;
  className?: string;
}

const SPRING = "cubic-bezier(0.34, 1.38, 0.64, 1)";
const FLOW = "cubic-bezier(0.22, 1, 0.36, 1)";

export function ReviewPrButton({
  filesChanged = 8,
  onSubmit,
  className = "",
}: ReviewPrButtonProps) {
  const [open, setOpen] = useState(false);
  const [verdict, setVerdict] = useState<ReviewVerdict>("approve");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState<ReviewVerdict | null>(null);
  const [hoverRect, setHoverRect] = useState<{ top: number; height: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const submittedMeta = VERDICTS.find((v) => v.id === submitted);
  const SubmittedIcon = submittedMeta?.icon ?? CheckCircle2;

  const submit = () => {
    setSubmitted(verdict);
    setOpen(false);
    onSubmit?.(verdict, note.trim());
  };

  return (
    <div ref={rootRef} className={`relative inline-flex flex-col items-center ${className}`}>
      <div className="bevel-frame-outer inline-flex rounded-[14px] p-1">
        {submittedMeta ? (
          <div className={`inline-flex h-10 items-center overflow-hidden rounded-[10px] text-[13px] font-medium shadow-sm ${submittedMeta.pillCls}`}>
            <span className="inline-flex items-center gap-2 px-3.5">
              <SubmittedIcon size={17} />
              <span>{submittedMeta.doneLabel}</span>
            </span>
            <span aria-hidden="true" className="h-5 w-px bg-white/25" />
            <button
              type="button"
              aria-label="Edit review"
              onClick={() => {
                setSubmitted(null);
                setOpen(true);
              }}
              className="flex h-full w-8 cursor-pointer items-center justify-center transition-colors hover:bg-black/15"
            >
              <RotateCcw size={15} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            aria-expanded={open}
            aria-haspopup="dialog"
            onClick={() => setOpen((o) => !o)}
            className="bevel-btn flex h-10 cursor-pointer items-center gap-2 rounded-[10px] px-3.5 text-[13px] font-medium text-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:text-zinc-50 dark:focus-visible:ring-white/25"
          >
            <FileDiff size={17} className="text-zinc-500 dark:text-zinc-400" />
            <span>Review changes</span>
            <span className="rounded-full bg-black/[0.06] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-zinc-600 dark:bg-white/[0.1] dark:text-zinc-300">
              {filesChanged}
            </span>
            <ChevronDown
              size={16}
              className={`text-zinc-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>

      {/* Concentric bevel review composer popover with spring open/close reveal */}
      <div
        role="dialog"
        aria-label="Submit pull request review"
        aria-hidden={!open}
        className="bevel-frame-outer absolute top-full left-1/2 z-30 mt-2 w-[314px] origin-top -translate-x-1/2 rounded-[18px] p-1 shadow-2xl"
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
        <div className="rounded-[14px] border border-black/[0.06] bg-white p-3 text-left dark:border-white/[0.08] dark:bg-[#18181b]">
          <div className="flex items-center justify-between">
            <p className="text-[12.5px] font-semibold text-zinc-900 dark:text-zinc-50">
              Finish your review
            </p>
            <span className="font-mono text-[10.5px] text-zinc-500">
              <span className="text-emerald-600 dark:text-emerald-400">+142</span>{" "}
              <span className="text-rose-600 dark:text-rose-400">−38</span>
            </span>
          </div>

          <textarea
            rows={2}
            tabIndex={open ? 0 : -1}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Leave a review comment (optional)…"
            className="bevel-well mt-2.5 w-full resize-none rounded-[10px] px-2.5 py-2 text-[12px] text-zinc-900 outline-none placeholder:text-zinc-400 focus:ring-2 focus:ring-zinc-900/15 dark:text-zinc-100 dark:focus:ring-white/20"
          />

          <div
            ref={listRef}
            onPointerLeave={() => setHoverRect(null)}
            className="relative mt-2.5 space-y-1"
            role="radiogroup"
            aria-label="Review verdict"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 rounded-[10px] bg-black/[0.045] dark:bg-white/[0.07]"
              style={{
                transform: `translate3d(0, ${hoverRect?.top ?? 0}px, 0)`,
                height: hoverRect?.height ?? 50,
                opacity: hoverRect ? 1 : 0,
                transition: `transform 210ms ${FLOW}, height 210ms ${FLOW}, opacity 140ms ease`,
              }}
            />
            {VERDICTS.map((item) => {
              const VIcon = item.icon;
              const selected = verdict === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={open ? 0 : -1}
                  onPointerEnter={(e) => {
                    const cr = listRef.current?.getBoundingClientRect();
                    const er = e.currentTarget.getBoundingClientRect();
                    if (cr) setHoverRect({ top: er.top - cr.top, height: er.height });
                  }}
                  onClick={() => setVerdict(item.id)}
                  className={`relative z-10 flex w-full cursor-pointer items-start gap-2.5 rounded-[10px] px-2.5 py-2 text-left transition-colors ${
                    selected ? "bg-black/[0.04] dark:bg-white/[0.06]" : ""
                  }`}
                >
                  <VIcon size={17} className={`mt-0.5 shrink-0 ${item.accent}`} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-semibold text-zinc-900 dark:text-zinc-50">
                      {item.label}
                    </span>
                    <span className="block text-[10.5px] leading-snug text-zinc-500 dark:text-zinc-400">
                      {item.detail}
                    </span>
                  </span>
                  {selected && <Check size={14} className="mt-0.5 shrink-0 text-zinc-900 dark:text-zinc-50" />}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-black/[0.06] pt-2.5 dark:border-white/[0.08]">
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className="bevel-btn cursor-pointer rounded-[9px] px-2.5 py-1.5 text-[11.5px] font-medium text-zinc-600 dark:text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={submit}
              className="bevel-btn-primary cursor-pointer rounded-[9px] px-3 py-1.5 text-[11.5px] font-medium"
            >
              Submit review
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ReviewPrButtonDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex w-full flex-col items-center gap-3 ${compact ? "py-2" : "py-10"}`}>
      <ReviewPrButton />
      {!compact && (
        <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
          Open to approve, comment, or request changes
        </p>
      )}
    </div>
  );
}
