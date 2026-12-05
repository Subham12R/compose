"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/* -------------------------------------------------------------------------- */
/*  Status badges: soft-tinted beveled pills with a small looping icon motion  */
/* -------------------------------------------------------------------------- */

export type BadgeState =
  | "pending"
  | "failed"
  | "success"
  | "in-progress"
  | "in-review"
  | "expired"
  | "submitted";

const CSS = `
@keyframes sb-in { from { opacity: 0; transform: translateY(5px) scale(0.96); filter: blur(4px); } }
@keyframes sb-swap { from { opacity: 0; transform: translateY(4px); filter: blur(3px); } }
@keyframes sb-spin { to { transform: rotate(360deg); } }
@keyframes sb-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes sb-blink { 0%, 62%, 100% { opacity: 1; } 70%, 86% { opacity: 0.15; } }
@keyframes sb-wobble { 0%, 78%, 100% { transform: rotate(0); } 82% { transform: rotate(-9deg); } 88% { transform: rotate(7deg); } 94% { transform: rotate(-3deg); } }
@keyframes sb-shake { 0%, 80%, 100% { transform: translateX(0); } 84% { transform: translateX(-1.2px); } 88% { transform: translateX(1.2px); } 92% { transform: translateX(-0.8px); } 96% { transform: translateX(0.6px); } }
@keyframes sb-ring { 0% { transform: scale(0.7); opacity: 0.5; } 70%, 100% { transform: scale(1.9); opacity: 0; } }
@keyframes sb-focus { 0%, 100% { transform: scale(1); } 50% { transform: scale(0.82); } }
@keyframes sb-dot { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(0.45); opacity: 0.55; } }
@keyframes sb-hand { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes sb-lift { 0%, 55%, 100% { transform: translateY(0); } 70% { transform: translateY(-1.6px); } 85% { transform: translateY(0.4px); } }
.sb-icon * { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: reduce) {
  .sb-root, .sb-root * { animation: none !important; transition-duration: 0ms !important; }
}
`;

function StatusStyles() {
  return (
    <style href="compose-status-badges" precedence="default">
      {CSS}
    </style>
  );
}

const ICON = "sb-icon h-[15px] w-[15px] shrink-0 overflow-visible";
const STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function PendingIcon() {
  return (
    <svg viewBox="0 0 16 16" className={ICON} aria-hidden="true">
      <g style={{ animation: "sb-wobble 3.6s ease-in-out infinite", transformOrigin: "50% 90%" }}>
        <path {...STROKE} d="M7.13 2.5a1 1 0 0 1 1.74 0l5.6 9.7a1 1 0 0 1-.87 1.5H2.4a1 1 0 0 1-.87-1.5l5.6-9.7Z" />
        <g style={{ animation: "sb-blink 3.6s ease-in-out infinite" }}>
          <path {...STROKE} d="M8 6.4v2.9" />
          <circle cx="8" cy="11.35" r="0.85" fill="currentColor" />
        </g>
      </g>
    </svg>
  );
}

function FailedIcon() {
  return (
    <svg viewBox="0 0 16 16" className={ICON} aria-hidden="true">
      <g style={{ animation: "sb-shake 3.2s ease-in-out infinite" }}>
        <circle {...STROKE} cx="8" cy="8" r="6.25" />
        <path
          {...STROKE}
          d="M5.9 5.9l4.2 4.2M10.1 5.9l-4.2 4.2"
          pathLength={1}
          strokeDasharray="1"
          style={{ animation: "sb-draw 520ms 180ms cubic-bezier(.2,.8,.2,1) both" }}
        />
      </g>
    </svg>
  );
}

function SuccessIcon() {
  return (
    <svg viewBox="0 0 16 16" className={ICON} aria-hidden="true">
      <circle
        cx="8"
        cy="8"
        r="6.25"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        style={{ animation: "sb-ring 2.8s cubic-bezier(.2,.7,.3,1) infinite" }}
      />
      <circle {...STROKE} cx="8" cy="8" r="6.25" />
      <path
        {...STROKE}
        d="M5.4 8.2l1.8 1.8 3.5-3.7"
        pathLength={1}
        strokeDasharray="1"
        style={{ animation: "sb-draw 560ms 160ms cubic-bezier(.2,.8,.2,1) both" }}
      />
    </svg>
  );
}

function ProgressIcon() {
  return (
    <svg viewBox="0 0 16 16" className={ICON} aria-hidden="true">
      <circle
        {...STROKE}
        cx="8"
        cy="8"
        r="6.1"
        strokeDasharray="2.15 2.62"
        style={{ animation: "sb-spin 2.6s linear infinite" }}
      />
    </svg>
  );
}

function ReviewIcon() {
  return (
    <svg viewBox="0 0 16 16" className={ICON} aria-hidden="true">
      <g style={{ animation: "sb-focus 1.9s ease-in-out infinite" }}>
        <path {...STROKE} d="M2.5 5.5v-2a1 1 0 0 1 1-1h2M10.5 2.5h2a1 1 0 0 1 1 1v2M13.5 10.5v2a1 1 0 0 1-1 1h-2M5.5 13.5h-2a1 1 0 0 1-1-1v-2" />
      </g>
      <circle cx="8" cy="8" r="2.1" fill="currentColor" style={{ animation: "sb-dot 1.9s ease-in-out infinite" }} />
    </svg>
  );
}

function ExpiredIcon() {
  return (
    <svg viewBox="0 0 16 16" className={ICON} aria-hidden="true">
      <circle {...STROKE} cx="8" cy="8" r="6.25" />
      <g style={{ animation: "sb-hand 7s cubic-bezier(.6,0,.2,1) infinite", transformBox: "view-box", transformOrigin: "8px 8px" }}>
        <path {...STROKE} d="M8 8V4.7" />
      </g>
      <path {...STROKE} d="M8 8l2.2 1.3" />
    </svg>
  );
}

function SubmittedIcon() {
  return (
    <svg viewBox="0 0 16 16" className={ICON} aria-hidden="true">
      <circle {...STROKE} cx="8" cy="8" r="6.25" />
      <g style={{ animation: "sb-lift 2.4s ease-in-out infinite" }}>
        <path {...STROKE} d="M8 10.9V5.3M5.6 7.6 8 5.2l2.4 2.4" />
      </g>
    </svg>
  );
}

interface StatusMeta {
  label: string;
  icon: () => ReactNode;
  tone: string;
}

/* Literal class strings so Tailwind picks every tone up. */
export const STATUS_META: Record<BadgeState, StatusMeta> = {
  pending: {
    label: "Pending",
    icon: PendingIcon,
    tone: "bg-orange-50 text-orange-600 ring-orange-500/[0.14] dark:bg-orange-400/[0.09] dark:text-orange-300 dark:ring-orange-300/[0.14]",
  },
  failed: {
    label: "Failed",
    icon: FailedIcon,
    tone: "bg-red-50 text-red-600 ring-red-500/[0.14] dark:bg-red-400/[0.09] dark:text-red-300 dark:ring-red-300/[0.14]",
  },
  success: {
    label: "Success",
    icon: SuccessIcon,
    tone: "bg-emerald-50 text-emerald-600 ring-emerald-500/[0.16] dark:bg-emerald-400/[0.09] dark:text-emerald-300 dark:ring-emerald-300/[0.14]",
  },
  "in-progress": {
    label: "In progress",
    icon: ProgressIcon,
    tone: "bg-sky-50 text-sky-600 ring-sky-500/[0.16] dark:bg-sky-400/[0.09] dark:text-sky-300 dark:ring-sky-300/[0.14]",
  },
  "in-review": {
    label: "In review",
    icon: ReviewIcon,
    tone: "bg-amber-50 text-amber-600 ring-amber-500/[0.16] dark:bg-amber-400/[0.09] dark:text-amber-300 dark:ring-amber-300/[0.14]",
  },
  expired: {
    label: "Expired",
    icon: ExpiredIcon,
    tone: "bg-zinc-100 text-zinc-500 ring-zinc-900/[0.07] dark:bg-white/[0.06] dark:text-zinc-400 dark:ring-white/[0.08]",
  },
  submitted: {
    label: "Submitted",
    icon: SubmittedIcon,
    tone: "bg-violet-50 text-violet-600 ring-violet-500/[0.16] dark:bg-violet-400/[0.09] dark:text-violet-300 dark:ring-violet-300/[0.14]",
  },
};

const SIZES = {
  sm: "h-7 gap-1.5 rounded-[8px] px-2.5 text-[12.5px]",
  md: "h-8 gap-2 rounded-[10px] px-3.5 text-[13.5px]",
} as const;

const BEVEL =
  "ring-1 ring-inset shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_1px_2px_rgba(0,0,0,0.3)]";

export interface StatusBadgeProps {
  status: BadgeState;
  /** Overrides the default label for the status. */
  label?: string;
  size?: keyof typeof SIZES;
  /** Stagger index for the mount animation. */
  index?: number;
  className?: string;
}

export function StatusBadge({ status, label, size = "md", index = 0, className = "" }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <span
      role="status"
      className={`sb-root relative inline-flex select-none items-center font-medium tracking-[-0.01em] transition-transform duration-200 hover:-translate-y-px ${SIZES[size]} ${meta.tone} ${BEVEL} ${className}`}
      style={{ animation: `sb-in 520ms ${index * 70}ms cubic-bezier(.2,.8,.2,1) both` }}
    >
      <StatusStyles />
      <Icon />
      {label ?? meta.label}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Live badge: one pill morphing tone, width and content between states      */
/* -------------------------------------------------------------------------- */

const LIFECYCLE: readonly BadgeState[] = ["submitted", "pending", "in-progress", "in-review", "success"];

export function LiveStatusBadge({
  status,
  size = "md",
  className = "",
}: {
  status: BadgeState;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  const measureRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | undefined>(undefined);

  useLayoutEffect(() => {
    const el = measureRef.current;
    if (el) setWidth(Math.round(el.getBoundingClientRect().width));
  }, [status, size]);

  return (
    <span className={`sb-root relative inline-flex ${className}`}>
      <StatusStyles />
      {/* Invisible copy used only to measure the next width. */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className={`pointer-events-none invisible absolute left-0 top-0 inline-flex items-center whitespace-nowrap font-medium ${SIZES[size]}`}
      >
        <span className="h-[15px] w-[15px]" />
        {meta.label}
      </span>
      <span
        role="status"
        aria-live="polite"
        className={`relative inline-flex items-center justify-center overflow-hidden whitespace-nowrap font-medium tracking-[-0.01em] transition-[width,background-color,color,box-shadow] duration-500 ease-[cubic-bezier(.3,1.3,.5,1)] ${SIZES[size]} ${meta.tone} ${BEVEL}`}
        style={{ width }}
      >
        <span key={status} className="inline-flex items-center gap-[inherit]" style={{ animation: "sb-swap 420ms cubic-bezier(.2,.8,.2,1) both" }}>
          <Icon />
          {meta.label}
        </span>
      </span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Demo                                                                        */
/* -------------------------------------------------------------------------- */

const ROWS: readonly (readonly BadgeState[])[] = [
  ["pending", "failed"],
  ["success", "in-progress", "in-review"],
  ["expired", "submitted"],
];

export function StatusBadgesDemo({ compact = false }: { compact?: boolean }) {
  const [step, setStep] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (compact) return;
    const id = window.setInterval(() => {
      setStep((s) => (s >= LIFECYCLE.length - 1 ? 0 : s + 1));
    }, 1900);
    return () => window.clearInterval(id);
  }, [compact]);

  const live: BadgeState = failed && LIFECYCLE[step] === "success" ? "failed" : LIFECYCLE[step];
  let i = 0;

  return (
    <div className="flex w-full flex-col items-center gap-8 py-4">
      <div className="flex flex-col items-center gap-3">
        {ROWS.map((row) => (
          <div key={row.join()} className="flex flex-wrap items-center justify-center gap-3">
            {row.map((s) => (
              <StatusBadge key={s} status={s} index={i++} />
            ))}
          </div>
        ))}
      </div>

      {!compact && (
        <div className="flex w-full max-w-[360px] items-center justify-between gap-3 rounded-[14px] border border-black/[0.06] bg-white/70 px-3.5 py-3 shadow-[inset_0_1px_0_white,0_1px_2px_rgba(0,0,0,0.04)] dark:border-white/[0.07] dark:bg-white/[0.03] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-zinc-900 dark:text-zinc-100">Deploy #482</p>
            <p className="truncate text-[11.5px] text-zinc-500">main · 3f9a2c1</p>
          </div>
          <div className="flex items-center gap-2">
            <LiveStatusBadge status={live} size="sm" />
            <button
              type="button"
              onClick={() => setFailed((f) => !f)}
              aria-pressed={failed}
              title="Toggle the outcome"
              className="bevel-btn cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium text-zinc-500"
            >
              {failed ? "Fail" : "Pass"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
