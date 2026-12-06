"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { tactile } from "@/lib/tactile-sound";

const OUT_QUINT = "cubic-bezier(0.22, 1, 0.36, 1)";
const OVERSHOOT = "cubic-bezier(0.34, 1.45, 0.64, 1)";

/* -------------------------------------------------------------------------- */
/* 1. Scroll Word Reveal (scroll-driven paragraph illumination)                */
/* -------------------------------------------------------------------------- */

const DEFAULT_SCROLL_PARAGRAPH =
  "Interfaces should answer the hand within a single frame. Every curve, detent, and quiet sound carries physical weight so software feels crafted rather than assembled.";

export function ScrollTextReveal({
  text = DEFAULT_SCROLL_PARAGRAPH,
  compact = false,
}: {
  text?: string;
  compact?: boolean;
}) {
  const words = useMemo(() => text.split(/\s+/), [text]);
  const [progress, setProgress] = useState(compact ? 0.62 : 0.45);
  const lastBucketRef = useRef(-1);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) return;
    const next = Math.max(0, Math.min(1, el.scrollTop / max));
    setProgress(next);
    const bucket = Math.floor(next * 10);
    if (bucket !== lastBucketRef.current) {
      lastBucketRef.current = bucket;
      tactile.tick(next, 32);
    }
  };

  return (
    <div className="w-full max-w-[460px]">
      {!compact && (
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Scroll inside or scrub
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progress * 100)}
            aria-label="Scroll progress"
            onChange={(e) => {
              const p = Number(e.target.value) / 100;
              setProgress(p);
              tactile.tick(p, 28);
            }}
            className="h-1 w-28 cursor-pointer accent-zinc-900 dark:accent-zinc-100"
          />
        </div>
      )}

      <div
        onScroll={handleScroll}
        className={`relative overflow-y-auto rounded-[12px] border border-black/[0.06] bg-white/80 p-5 dark:border-white/[0.08] dark:bg-zinc-900/60 ${
          compact ? "h-[140px]" : "h-[190px]"
        }`}
      >
        <div className={compact ? "h-[240px]" : "h-[360px]"}>
          <p className="sticky top-0 text-[16px] leading-[1.48] font-medium tracking-[-0.02em] sm:text-[18px]">
            {words.map((word, i) => {
              const start = i / words.length;
              const end = (i + 1) / words.length;
              const local = Math.max(0, Math.min(1, (progress - start) / (end - start || 1)));
              return (
                <span
                  key={`${word}-${i}`}
                  className="mr-[0.28em] inline-block text-zinc-950 transition-[opacity,filter,transform] duration-160 dark:text-zinc-50"
                  style={{
                    opacity: 0.16 + local * 0.84,
                    filter: `blur(${((1 - local) * 1.4).toFixed(2)}px)`,
                    transform: `translateY(${((1 - local) * 3).toFixed(1)}px)`,
                  }}
                >
                  {word}
                </span>
              );
            })}
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Paragraph Line Mask Reveal                                               */
/* -------------------------------------------------------------------------- */

const DEFAULT_MASK_LINES = [
  "Great typography never shouts.",
  "Each line rises from its baseline",
  "with forty milliseconds of cadence,",
  "settling cleanly into quiet focus.",
];

export function ParagraphMaskReveal({
  lines = DEFAULT_MASK_LINES,
  compact = false,
}: {
  lines?: readonly string[];
  compact?: boolean;
}) {
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCycle((c) => c + 1);
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  const replay = () => {
    tactile.pop();
    setCycle((c) => c + 1);
  };

  return (
    <div className="w-full max-w-[440px]">
      <div className="space-y-1">
        {lines.map((line, i) => (
          <div key={`${cycle}-${i}`} className="overflow-hidden py-0.5">
            <p
              className={`font-medium tracking-[-0.025em] text-zinc-950 animate-[maskLineRise_560ms_cubic-bezier(0.22,1,0.36,1)_both] dark:text-zinc-50 ${
                compact ? "text-[15px] leading-[1.35]" : "text-[20px] leading-[1.3] sm:text-[22px]"
              }`}
              style={{ animationDelay: `${i * 75}ms` }}
            >
              {line}
            </p>
          </div>
        ))}
      </div>

      {!compact && (
        <button
          type="button"
          onClick={replay}
          className="bevel-btn mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
        >
          Replay lines
        </button>
      )}
      <style>{`
        @keyframes maskLineRise {
          from { transform: translateY(115%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Scroll Highlight Paragraph                                               */
/* -------------------------------------------------------------------------- */

const HIGHLIGHT_SEGMENTS: readonly { text: string; mark?: boolean }[] = [
  { text: "Motion should feel " },
  { text: "physical and immediate", mark: true },
  { text: " — things that land overshoot once, things that rearrange " },
  { text: "glide without bounce", mark: true },
  { text: ", and exits leave fast." },
];

export function ScrollHighlightParagraph({ compact = false }: { compact?: boolean }) {
  const [progress, setProgress] = useState(compact ? 0.72 : 0.65);
  const markIndices = HIGHLIGHT_SEGMENTS.reduce<number[]>((acc, s, i) => {
    if (s.mark) acc.push(i);
    return acc;
  }, []);

  return (
    <div className="w-full max-w-[460px]">
      {!compact && (
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Scrub highlight progress
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progress * 100)}
            aria-label="Highlight progress"
            onChange={(e) => {
              const p = Number(e.target.value) / 100;
              setProgress(p);
              tactile.tick(p, 28);
            }}
            className="h-1 w-28 cursor-pointer accent-zinc-900 dark:accent-zinc-100"
          />
        </div>
      )}

      <p
        className={`leading-[1.6] font-medium tracking-[-0.02em] text-zinc-800 dark:text-zinc-200 ${
          compact ? "text-[14.5px]" : "text-[18px] sm:text-[19px]"
        }`}
      >
        {HIGHLIGHT_SEGMENTS.map((seg, i) => {
          if (!seg.mark) return <span key={i}>{seg.text}</span>;
          const mIdx = markIndices.indexOf(i);
          const span = 1 / markIndices.length;
          const local = Math.max(0, Math.min(1, (progress - mIdx * span) / span));
          return (
            <mark
              key={i}
              className="rounded-[4px] bg-transparent px-1 py-0.5 text-zinc-950 [box-decoration-break:clone] dark:text-zinc-50"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(250, 204, 21, 0.34), rgba(250, 204, 21, 0.34))",
                backgroundRepeat: "no-repeat",
                backgroundSize: `${(local * 100).toFixed(1)}% 100%`,
                transition: `background-size 180ms ${OUT_QUINT}`,
              }}
            >
              {seg.text}
            </mark>
          );
        })}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. 3D Split Flip Headline                                                   */
/* -------------------------------------------------------------------------- */

const FLIP_PHRASES = ["Crafted motion", "Tactile depth", "Zero friction"] as const;

export function SplitHeadlineFlip({
  phrases = FLIP_PHRASES,
  compact = false,
}: {
  phrases?: readonly string[];
  compact?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const phrase = phrases[index % phrases.length];

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % phrases.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [phrases.length]);

  return (
    <button
      type="button"
      onClick={() => {
        tactile.pop();
        setIndex((i) => (i + 1) % phrases.length);
      }}
      className="group cursor-pointer text-left [perspective:600px]"
      aria-label={`Flip headline: ${phrase}`}
    >
      <span
        key={phrase}
        className={`inline-flex flex-wrap font-semibold tracking-[-0.035em] text-zinc-950 dark:text-zinc-50 ${
          compact ? "text-[22px]" : "text-[34px] sm:text-[40px]"
        }`}
      >
        {phrase.split("").map((ch, i) => (
          <span
            key={`${phrase}-${i}`}
            className="inline-block [transform-origin:50%_75%] animate-[flipCharIn_460ms_cubic-bezier(0.34,1.45,0.64,1)_both]"
            style={{ animationDelay: `${i * 26}ms` }}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </span>
      <style>{`
        @keyframes flipCharIn {
          from { opacity: 0; transform: rotateX(-78deg) translateY(0.35em); filter: blur(3px); }
          to { opacity: 1; transform: rotateX(0deg) translateY(0); filter: blur(0); }
        }
      `}</style>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Scroll Velocity Marquee Text                                             */
/* -------------------------------------------------------------------------- */

export function ScrollVelocityMarquee({
  text = "Tactile Motion · Scroll Physics · Sculpted Surfaces",
  compact = false,
}: {
  text?: string;
  compact?: boolean;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const velRef = useRef(0.55);
  const posRef = useRef(0);

  useEffect(() => {
    let raf = 0;
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();

    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      velRef.current = Math.max(-8, Math.min(8, velRef.current + dy * 0.04));
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.67, 2);
      lastTime = now;
      // Exponentially settle back toward base cruise speed (0.55)
      velRef.current += (0.55 - velRef.current) * 0.06 * dt;
      posRef.current = (posRef.current - velRef.current * dt) % 50;
      if (posRef.current > 0) posRef.current -= 50;
      if (trackRef.current) {
        const skew = Math.max(-10, Math.min(10, (velRef.current - 0.55) * -1.4));
        trackRef.current.style.transform = `translate3d(${posRef.current}%, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      onWheel={(e) => {
        velRef.current = Math.max(-8, Math.min(8, velRef.current + e.deltaY * 0.02));
      }}
      className="w-full overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
    >
      <div
        ref={trackRef}
        className={`flex w-max items-center gap-8 font-semibold tracking-[-0.03em] whitespace-nowrap text-zinc-950 will-change-transform dark:text-zinc-50 ${
          compact ? "text-[18px]" : "text-[28px] sm:text-[34px]"
        }`}
      >
        <span>{text}</span>
        <span aria-hidden="true">{text}</span>
        <span aria-hidden="true">{text}</span>
        <span aria-hidden="true">{text}</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Magnetic Proximity Variable-Weight Text                                  */
/* -------------------------------------------------------------------------- */

export function MagneticProximityText({
  text = "Feel every letter",
  compact = false,
}: {
  text?: string;
  compact?: boolean;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(compact ? 6 : null);
  const chars = useMemo(() => text.split(""), [text]);

  return (
    <div
      onPointerLeave={() => setHoverIdx(compact ? 6 : null)}
      className="inline-flex flex-wrap items-baseline justify-center select-none"
    >
      {chars.map((ch, i) => {
        const dist = hoverIdx === null ? 99 : Math.abs(i - hoverIdx);
        const f = Math.exp(-Math.pow(dist / 2.2, 2));
        const weight = Math.round(400 + f * 400);
        const lift = -f * (compact ? 4 : 7);
        const scale = 1 + f * 0.14;
        return (
          <span
            key={`${ch}-${i}`}
            onPointerEnter={() => {
              if (hoverIdx !== i) {
                tactile.tick(i / Math.max(1, chars.length - 1), 28);
                setHoverIdx(i);
              }
            }}
            className={`inline-block cursor-default tracking-[-0.03em] text-zinc-950 dark:text-zinc-50 ${
              compact ? "text-[22px]" : "text-[34px] sm:text-[42px]"
            }`}
            style={{
              fontWeight: weight,
              transform: `translateY(${lift.toFixed(1)}px) scale(${scale.toFixed(3)})`,
              transition: `transform 260ms ${OVERSHOOT}, font-weight 180ms ${OUT_QUINT}`,
            }}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        );
      })}
    </div>
  );
}
