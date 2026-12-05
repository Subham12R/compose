"use client";

import { useState } from "react";

/** Shared easing + small building blocks for the motion showcase components. */
export const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
export const SOFT_SPRING = "cubic-bezier(0.22, 1.3, 0.36, 1)";
export const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

const placeholder = (g: "men" | "women", n: number) => `https://randomuser.me/api/portraits/${g}/${n}.jpg`;

/**
 * Placeholder portraits from randomuser.me, falling back to a neutral
 * silhouette if the service is unreachable.
 */
export const PORTRAITS = {
  maya: [placeholder("women", 44)],
  arjun: [placeholder("men", 32)],
  lena: [placeholder("women", 68)],
  noah: [placeholder("men", 46)],
  iris: [placeholder("women", 65)],
  lia: [placeholder("women", 79)],
} as const;

/** Local Unsplash photos in /public/photos, used as card backgrounds. */
export const BACKDROPS = {
  architecture: "/photos/sebastian-schuster-qT5bUfsDLlU.webp",
  cityNight: "/photos/wenhao-ruan-dKZoz23ftsY.webp",
  mountain: "/photos/zongnan-bao-ixwL75KmH8o.webp",
  street: "/photos/georgi-kalaydzhiev-J3svhA-UmcM.webp",
  autumn: "/photos/guanghao-zhang-QNN8GbNt8Js.webp",
} as const;

const SILHOUETTE =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#d4d4d8"/><circle cx="32" cy="25" r="12" fill="#a1a1aa"/><path d="M10 62c2-13 11-20 22-20s20 7 22 20z" fill="#a1a1aa"/></svg>'
  );

/** Image that walks a list of sources and lands on a silhouette placeholder. */
function FallbackImg({ sources, className, alt = "" }: { sources: readonly string[]; className: string; alt?: string }) {
  const [i, setI] = useState(0);
  const src = i < sources.length ? sources[i] : SILHOUETTE;
  const next = () => setI((n) => (n < sources.length ? n + 1 : n));
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={src}
      src={src}
      alt={alt}
      draggable={false}
      ref={(el) => {
        // An image that failed before hydration never fires onError.
        if (el && el.complete && el.naturalWidth === 0 && src !== SILHOUETTE) queueMicrotask(next);
      }}
      onError={next}
      className={className}
    />
  );
}

/** Round portrait with placeholder fallbacks. */
export function Avatar({
  src,
  name,
  className = "h-10 w-10",
  ring = false,
}: {
  src?: string | readonly string[];
  name: string;
  className?: string;
  ring?: boolean;
}) {
  const sources = src === undefined ? [] : typeof src === "string" ? [src] : src;
  return (
    <span
      className={`relative inline-flex shrink-0 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800 ${
        ring ? "ring-2 ring-white/80 dark:ring-white/20" : ""
      } ${className}`}
    >
      <FallbackImg sources={sources} alt={name} className="absolute inset-0 h-full w-full object-cover" />
    </span>
  );
}

/** Full-bleed background photo; hides itself if it cannot load so the CSS fallback shows. */
export function Backdrop({ src, className = "" }: { src: string; className?: string }) {
  const [broken, setBroken] = useState(false);
  if (broken) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      ref={(el) => {
        if (el && el.complete && el.naturalWidth === 0) queueMicrotask(() => setBroken(true));
      }}
      onError={() => setBroken(true)}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}

/**
 * Odometer-style number: every digit is a 0–9 column that springs to its value,
 * staggered from the right so changes ripple across.
 */
export function RollingNumber({
  value,
  className = "",
  stagger = 35,
}: {
  value: string;
  className?: string;
  stagger?: number;
}) {
  const chars = value.split("");
  return (
    <span className={`inline-flex items-baseline leading-[1.15em] tabular-nums ${className}`} aria-label={value}>
      {chars.map((ch, i) => {
        const fromRight = chars.length - 1 - i;
        if (!/[0-9]/.test(ch)) {
          return (
            <span key={`s${i}`} aria-hidden="true" className="inline-block h-[1.15em] leading-[1.15em] whitespace-pre">
              {ch}
            </span>
          );
        }
        const d = Number(ch);
        return (
          <span key={`d${fromRight}`} aria-hidden="true" className="relative inline-block leading-[1.15em]">
            {/* In-flow ghost digit gives the column a real text baseline, so it lines up with surrounding text. */}
            <span className="invisible">0</span>
            <span className="absolute inset-0 overflow-hidden">
            <span
              className="absolute inset-x-0 top-0 flex flex-col"
              style={{
                transform: `translateY(${-d * 1.15}em)`,
                transition: `transform 700ms ${SPRING} ${fromRight * stagger}ms`,
              }}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n} className="h-[1.15em] text-center">
                  {n}
                </span>
              ))}
            </span>
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** Icon morph: crossfades two glyphs with blur + scale. */
export function SwapIcon({ on, a, b }: { on: boolean; a: React.ReactNode; b: React.ReactNode }) {
  const layer = (show: boolean): React.CSSProperties => ({
    opacity: show ? 1 : 0,
    filter: show ? "blur(0)" : "blur(3px)",
    transform: show ? "scale(1) rotate(0deg)" : "scale(0.4) rotate(-45deg)",
    transition: `opacity 220ms ease, filter 220ms ease, transform 420ms ${SPRING}`,
  });
  return (
    <span className="relative inline-grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
      <span style={layer(!on)}>{a}</span>
      <span style={layer(on)}>{b}</span>
    </span>
  );
}

export const CopyGlyph = () => (
  <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4" aria-hidden="true">
    <rect x="5.5" y="5.5" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.4" />
    <path d="M10.5 3.5v-.5a1.5 1.5 0 00-1.5-1.5H4A1.5 1.5 0 002.5 3v5A1.5 1.5 0 004 9.5h.5" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

export const CheckGlyph = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
    <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="mp-draw" />
  </svg>
);
