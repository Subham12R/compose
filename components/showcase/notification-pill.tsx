"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useInView } from "@/lib/use-in-view";

/* -------------------------------------------------------------------------- */
/*  Notification pill: bell pill whose count bubble is liquid. An SVG goo     */
/*  filter fuses the bubble and pill, so the bubble squeezes out of the pill  */
/*  when the first notification lands, dips back in on each new one and is   */
/*  swallowed when the count is cleared.                                       */
/* -------------------------------------------------------------------------- */

const CSS = `
@keyframes np-bump {
  0% { transform: none; }
  30% { transform: translate(-22%, 22%) scale(0.86, 0.8); }
  62% { transform: translate(5%, -6%) scale(1.12, 1.16); }
  82% { transform: translate(-1%, 1%) scale(0.97); }
  100% { transform: none; }
}
@keyframes np-ring {
  0% { transform: rotate(0); }
  12% { transform: rotate(17deg); }
  26% { transform: rotate(-15deg); }
  40% { transform: rotate(11deg); }
  54% { transform: rotate(-7deg); }
  68% { transform: rotate(4deg); }
  82%, 100% { transform: rotate(0); }
}
@keyframes np-clapper {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-1.4px); }
  40% { transform: translateX(1.2px); }
  60% { transform: translateX(-0.8px); }
}
@keyframes np-drip {
  0% { transform: translate(0, 0) scale(0.4); }
  35% { transform: translate(calc(var(--np-dx) * 0.45), calc(var(--np-dy) * 0.45)) scale(1); }
  100% { transform: translate(var(--np-dx), var(--np-dy)) scale(0.2); }
}
@keyframes np-roll { from { opacity: 0; transform: translateY(70%) scale(0.7); filter: blur(2px); } }
@keyframes np-ripple { from { opacity: 0.45; transform: scale(1); } to { opacity: 0; transform: scale(1.55, 1.8); } }
@media (prefers-reduced-motion: reduce) {
  .np-root, .np-root * { animation: none !important; transition-duration: 0ms !important; }
}
`;

const SIZES = {
  sm: { h: 28, w: 40, dot: 16, icon: 14, font: 10, blur: 3 },
  md: { h: 34, w: 48, dot: 19, icon: 16, font: 11.5, blur: 3.6 },
} as const;

const TONES = {
  /** Inverted against the page: dark pill in light mode, light pill in dark mode. */
  contrast: {
    goo: "bg-gradient-to-b from-zinc-700 to-zinc-900 dark:from-white dark:to-zinc-200",
    ink: "text-white dark:text-zinc-900",
    rim: "shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] dark:shadow-[inset_0_1px_0_white]",
    shadow: "drop-shadow(0 1px 1.5px rgba(0,0,0,0.18))",
  },
  soft: {
    goo: "bg-gradient-to-b from-white to-zinc-100 dark:from-zinc-700 dark:to-zinc-800",
    ink: "text-zinc-800 dark:text-zinc-100",
    rim: "shadow-[inset_0_1px_0_white] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
    shadow: "drop-shadow(0 0 0.6px rgba(0,0,0,0.28)) drop-shadow(0 1px 1.5px rgba(0,0,0,0.1))",
  },
} as const;

const DOTS = {
  match: { goo: "", ink: "" },
  red: { goo: "from-red-500! to-red-600!", ink: "text-white!" },
} as const;

export interface NotificationPillProps {
  count: number;
  max?: number;
  size?: keyof typeof SIZES;
  tone?: keyof typeof TONES;
  /** "match" keeps the bubble in the pill colour (most liquid); "red" tints it. */
  dot?: keyof typeof DOTS;
  onClick?: () => void;
  className?: string;
}

function BellGlyph({ size, ringing }: { size: number; ringing: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" aria-hidden="true">
      <path
        d="M4.2 11.2V7.3a3.8 3.8 0 0 1 7.6 0v3.9l1 1.3H3.2l1-1.3Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path d="M8 2.2v1.3" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
      <g style={{ animation: ringing ? "np-clapper 700ms 60ms ease-out both" : undefined }}>
        <path d="M6.6 14.1a1.5 1.5 0 0 0 2.8 0" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function NotificationPill({
  count,
  max = 99,
  size = "md",
  tone = "contrast",
  dot = "match",
  onClick,
  className = "",
}: NotificationPillProps) {
  const s = SIZES[size];
  const t = TONES[tone];
  const d = DOTS[dot];
  const gooId = `np-goo-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const visible = count > 0;
  const text = count > max ? `${max}+` : String(count);
  const dotW = visible ? s.dot + Math.max(0, text.length - 1) * 6 : s.dot;
  // The bubble sits on the pill's top-right shoulder, mostly outside it, so
  // the goo filter pulls a short liquid neck between the two instead of the
  // number landing on the pill.
  const top = -Math.round(s.dot * 0.58);
  const right = -Math.round(s.dot * 0.5);

  // Count a "bump" on every increase so the dip/ring animations replay.
  // `ring` replays the bell on every increase; `bump` replays the dip only
  // when the bubble was already out (the first one squeezes out instead).
  const prev = useRef(count);
  const [ring, setRing] = useState(0);
  const [bump, setBump] = useState(0);
  useEffect(() => {
    if (count > prev.current) {
      setRing((r) => r + 1);
      if (prev.current > 0) setBump((b) => b + 1);
    }
    prev.current = count;
  }, [count]);

  // Hidden position: bubble centre on the pill centre, shrunk inside it.
  const dx = Math.round(-(s.w / 2 - right - dotW / 2));
  const dy = Math.round(s.h / 2 - top - s.dot / 2);
  const bubbleStyle = {
    top,
    right,
    height: s.dot,
    width: dotW,
    transform: visible ? "translate(0px, 0px) scale(1)" : `translate(${dx}px, ${dy}px) scale(0.2)`,
    transition: visible
      ? "transform 820ms cubic-bezier(.3,1.5,.5,1), width 360ms cubic-bezier(.3,1.5,.5,1)"
      : "transform 460ms cubic-bezier(.6,0,.8,.3), width 320ms ease",
  } as const;
  const bumpStyle = bump && visible ? { animation: `np-bump 720ms cubic-bezier(.3,.9,.4,1) both` } : undefined;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={visible ? `Notifications, ${count} unread` : "Notifications"}
      className={`np-root group relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${t.ink} ${className}`}
      style={{ height: s.h, width: s.w }}
    >
      <style href="compose-notification-pill" precedence="default">
        {CSS}
      </style>
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id={gooId} x="-60%" y="-120%" width="220%" height="320%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation={s.blur} result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo" />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Liquid layer: pill + bubble share one goo filter. */}
      <span aria-hidden="true" className="absolute inset-0" style={{ filter: `url(#${gooId}) ${t.shadow}` }}>
        <span className={`absolute inset-0 z-[1] rounded-full transition-transform duration-300 group-active:scale-[0.96] ${t.goo}`} />
        {/* A droplet runs from the pill into the bubble on every new notification. */}
        {ring > 0 && visible && (
          <span
            key={`drip-${ring}`}
            className={`absolute z-[2] rounded-full ${t.goo}`}
            style={
              {
                width: Math.round(s.dot * 0.6),
                height: Math.round(s.dot * 0.6),
                left: Math.round(s.w / 2 - s.dot * 0.3),
                top: Math.round(s.h / 2 - s.dot * 0.3),
                "--np-dx": `${-dx}px`,
                "--np-dy": `${-dy}px`,
                animation: "np-drip 620ms cubic-bezier(.4,0,.3,1) both",
              } as React.CSSProperties
            }
          />
        )}
        {/* Out: above the pill, so its colour and number are never covered.
            Hidden: below it, so the pill swallows it. */}
        <span className="absolute" style={{ ...bubbleStyle, zIndex: visible ? 2 : 0 }}>
          <span key={bump} className={`absolute inset-0 rounded-full ${t.goo} ${d.goo}`} style={bumpStyle} />
        </span>
      </span>

      {/* Crisp layer: rim light, bell and number bubble sit above the filter. */}
      <span aria-hidden="true" className={`pointer-events-none absolute inset-0 z-[1] rounded-full ${t.rim}`} />
      {ring > 0 && visible && (
        <span
          key={`ripple-${ring}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] rounded-full border border-current opacity-0"
          style={{ animation: "np-ripple 800ms cubic-bezier(.2,.7,.3,1) both" }}
        />
      )}
      <span
        key={`bell-${ring}`}
        className="relative z-[2] flex"
        style={{
          transformOrigin: "50% 8%",
          animation: ring ? "np-ring 900ms cubic-bezier(.3,.7,.4,1) both" : undefined,
        }}
      >
        <BellGlyph size={s.icon} ringing={ring > 0} />
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute z-10" style={{ ...bubbleStyle }}>
        <span
          key={bump}
          className={`absolute inset-0 flex items-center justify-center rounded-full font-semibold tabular-nums transition-opacity ${t.goo} ${d.goo} ${t.rim} ${d.ink}`}
          style={{
            ...bumpStyle,
            fontSize: s.font,
            opacity: visible ? 1 : 0,
            transitionDuration: visible ? "240ms" : "120ms",
            transitionDelay: visible ? "100ms" : "0ms",
          }}
        >
          <span key={text} style={{ animation: ring ? "np-roll 360ms 120ms cubic-bezier(.2,.8,.2,1) both" : undefined }}>
            {visible ? text : ""}
          </span>
        </span>
      </span>
    </button>
  );
}

/* --------------------------------- demo ---------------------------------- */

export function NotificationPillDemo({ compact = false }: { compact?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef);
  const [counts, setCounts] = useState<number[]>([5, 12, 0, 3, 0, 1]);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || !inView) return;
    let n = 0;
    const id = window.setInterval(() => {
      n++;
      setCounts((c) => {
        const next = [...c];
        const limit = compact ? 3 : 6;
        const i = Math.floor(Math.random() * limit);
        // Every fourth tick clears a pill so the bubble gets swallowed again.
        next[i] = n % 4 === 0 ? 0 : next[i] >= 120 ? 0 : next[i] + (next[i] > 20 ? 37 : 1);
        return next;
      });
    }, 1700);
    return () => window.clearInterval(id);
  }, [auto, inView, compact]);

  const set = (i: number, v: number) => {
    setAuto(false);
    setCounts((c) => c.map((x, j) => (j === i ? v : x)));
  };

  return (
    <div ref={rootRef} className="flex w-full flex-col items-center gap-7 py-6">
      <div className="flex items-center gap-5">
        {counts.slice(0, 3).map((c, i) => (
          <NotificationPill key={i} count={c} onClick={() => set(i, 0)} />
        ))}
      </div>
      {!compact && (
        <>
          <div className="flex items-center gap-5">
            {counts.slice(3).map((c, i) => (
              <NotificationPill key={i} count={c} size="sm" tone="soft" dot="red" onClick={() => set(i + 3, 0)} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAuto(false);
                setCounts((c) => c.map((x, j) => (j === 0 || j === 3 ? x + 1 : x)));
              }}
              className="bevel-btn cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium text-zinc-700 dark:text-zinc-200"
            >
              Notify
            </button>
            <button
              type="button"
              onClick={() => {
                setAuto(false);
                setCounts((c) => c.map(() => 0));
              }}
              className="bevel-btn cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium text-zinc-500"
            >
              Clear all
            </button>
            <button
              type="button"
              aria-pressed={auto}
              onClick={() => setAuto((a) => !a)}
              className={`bevel-btn cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium ${auto ? "text-zinc-900 dark:text-zinc-50" : "text-zinc-500"}`}
            >
              {auto ? "Auto: on" : "Auto: off"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
