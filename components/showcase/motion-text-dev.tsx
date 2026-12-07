"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, visibleLoop } from "@/lib/use-in-view";
import { Avatar, CheckGlyph, CopyGlyph, PORTRAITS, RollingNumber, SPRING, SwapIcon } from "./motion-kit";

/* -------------------------------------------------------------------------- */
/* Testimonial spotlight                                                       */
/* -------------------------------------------------------------------------- */

const TESTIMONIALS = [
  { name: "Maya Lin", role: "Product designer, Northwind", quote: "This changed everything for me.", src: PORTRAITS.maya },
  { name: "Arjun Rao", role: "Staff engineer, Lumen", quote: "We shipped our redesign in a week.", src: PORTRAITS.arjun },
  { name: "Lena Ortiz", role: "Founder, Fieldnote", quote: "It feels like it was made for us.", src: PORTRAITS.lena },
  { name: "Noah Kim", role: "Design lead, Parcel", quote: "Every interaction finally has weight.", src: PORTRAITS.noah },
];

export function TestimonialSpotlight({ autoplayMs = 5200 }: { autoplayMs?: number }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  // One clock drives both the autoplay and the ring, and it pauses rather than resets on hover
  // or when scrolled away. The ring is written straight to the DOM so the quote does not
  // re-render every frame.
  const elapsed = useRef(0);
  const rootRef = useRef<HTMLElement | null>(null);
  const ringRef = useRef<SVGCircleElement | null>(null);
  const inView = useInView(rootRef);
  const t = TESTIMONIALS[active];

  useEffect(() => {
    if (paused || !inView) return;
    let raf = 0;
    const start = performance.now() - elapsed.current;
    const tick = (now: number) => {
      const e = now - start;
      if (e >= autoplayMs) {
        elapsed.current = 0;
        setActive((a) => (a + 1) % TESTIMONIALS.length);
        return;
      }
      elapsed.current = e;
      ringRef.current?.setAttribute("stroke-dashoffset", String(1 - e / autoplayMs));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, paused, inView, autoplayMs]);

  const select = (i: number) => {
    elapsed.current = 0;
    ringRef.current?.setAttribute("stroke-dashoffset", "1");
    setActive(i);
  };

  const words = t.quote.split(" ");

  return (
    <figure
      ref={rootRef}
      className="relative flex w-full flex-col items-center px-4 py-6 text-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <blockquote className="relative max-w-[560px]">
        <span
          key={`ql${active}`}
          aria-hidden="true"
          className="quote-mark absolute -top-6 -left-6 font-sans font-semibold text-[56px] leading-none text-zinc-300 dark:text-zinc-700"
        >
          “
        </span>
        <p className="text-[24px] leading-[1.2] font-medium tracking-[-0.025em] text-zinc-950 sm:text-[30px] dark:text-zinc-50" aria-live="polite">
          {words.map((w, i) => (
            <span key={`${active}-${i}`} className="swap-word inline-block" style={{ animationDelay: `${i * 55}ms` }}>
              {w}
              {i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </p>
        <span
          key={`qr${active}`}
          aria-hidden="true"
          className="quote-mark absolute -right-6 -bottom-8 font-sans font-semibold text-[56px] leading-none text-zinc-300 dark:text-zinc-700"
          style={{ animationDelay: "120ms" }}
        >
          ”
        </span>
      </blockquote>

      <figcaption
        key={`role${active}`}
        className="swap-word mt-7 font-sans text-xs text-zinc-500 dark:text-zinc-400"
        style={{ animationDelay: `${words.length * 55}ms` }}
      >
        {t.role}
      </figcaption>

      <div className="mt-5 flex items-center gap-2.5" role="tablist" aria-label="Testimonials">
        {TESTIMONIALS.map((p, i) => {
          const on = i === active;
          return (
            <button
              key={p.name}
              type="button"
              role="tab"
              aria-selected={on}
              aria-label={p.name}
              onClick={() => select(i)}
              className={`group relative flex cursor-pointer items-center rounded-full p-1 ${
                on ? "bevel-btn" : "hover:scale-110"
              }`}
              style={{ transition: `transform 300ms ${SPRING}` }}
            >
              <span className="relative flex shrink-0">
                <Avatar src={p.src} name={p.name} className={on ? "h-9 w-9" : "h-8 w-8 opacity-80 grayscale-[40%]"} />
                {on && (
                  <svg viewBox="0 0 40 40" className="pointer-events-none absolute -inset-[3px] h-[calc(100%+6px)] w-[calc(100%+6px)] -rotate-90" aria-hidden="true">
                    <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-zinc-900/10 dark:text-white/10" />
                    <circle
                      cx="20"
                      cy="20"
                      r="18.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      pathLength={1}
                      strokeDasharray={1}
                      ref={ringRef}
                      strokeDashoffset={1}
                      className="text-zinc-900 dark:text-zinc-100"
                    />
                  </svg>
                )}
              </span>
              <span
                className="grid overflow-hidden"
                style={{ gridTemplateColumns: on ? "1fr" : "0fr", transition: `grid-template-columns 520ms ${SPRING}` }}
              >
                <span className="min-w-0">
                  <span
                    className="flex flex-col items-start pr-3.5 pl-2.5 text-left whitespace-nowrap"
                    style={{ opacity: on ? 1 : 0, transform: `translateX(${on ? 0 : -8}px)`, transition: `opacity 300ms ease ${on ? 160 : 0}ms, transform 420ms ${SPRING} ${on ? 120 : 0}ms` }}
                  >
                    <span key={`n${on}`} className={`text-[13px] leading-tight font-semibold text-zinc-900 dark:text-zinc-50 ${on ? "swap-word" : ""}`}>
                      {p.name}
                    </span>
                    <span
                      key={`r${on}`}
                      className={`text-[11px] leading-tight text-zinc-500 dark:text-zinc-400 ${on ? "swap-word" : ""}`}
                      style={{ animationDelay: "90ms" }}
                    >
                      {p.role.split(",")[0]}
                    </span>
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </figure>
  );
}

/* -------------------------------------------------------------------------- */
/* Word swap ("I am a …")                                                      */
/* -------------------------------------------------------------------------- */

const ROLES = ["Creator", "Designer", "Developer", "Founder", "Storyteller"];

export function WordSwap({
  prefix = "I am a",
  words = ROLES,
  intervalMs = 2200,
}: {
  prefix?: string;
  words?: readonly string[];
  intervalMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState<number | undefined>(undefined);
  const measureRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const next = (index + 1) % words.length;
      const el = measureRef.current?.children[next] as HTMLElement | undefined;
      if (el) setWidth(el.offsetWidth);
      setIndex(next);
    }, intervalMs);
    return () => window.clearTimeout(id);
  }, [index, intervalMs, words.length]);

  const word = words[index];

  return (
    <p className="relative text-[24px] font-medium tracking-[-0.015em] whitespace-nowrap">
      <span className="text-zinc-400 dark:text-zinc-500">{prefix} </span>
      <span
        className="relative inline-flex align-bottom"
        style={{ width, transition: `width 560ms ${SPRING}` }}
        aria-live="polite"
      >
        <span key={word} className="inline-flex whitespace-nowrap text-zinc-950 dark:text-zinc-50" aria-label={word}>
          {word.split("").map((ch, i) => (
            <span key={i} aria-hidden="true" className="swap-char inline-block" style={{ animationDelay: `${i * 30}ms` }}>
              {ch}
            </span>
          ))}
        </span>
      </span>
      <span ref={measureRef} aria-hidden="true" className="pointer-events-none invisible absolute top-0 left-0 flex whitespace-nowrap">
        {words.map((w) => (
          <span key={w}>{w}</span>
        ))}
      </span>
    </p>
  );
}

/* -------------------------------------------------------------------------- */
/* Install command                                                             */
/* -------------------------------------------------------------------------- */

function PnpmLogo({ className = "h-5 w-5" }: { className?: string }) {
  const y = "#F9AD00";
  const g = "currentColor";
  const cells: [number, number, string][] = [
    [0, 0, y], [1, 0, y], [2, 0, y], [2, 1, y],
    [1, 1, g], [0, 2, g], [1, 2, g], [2, 2, g],
  ];
  return (
    <svg viewBox="0 0 24 24" className={`text-[#4E4E4E] dark:text-zinc-300 ${className}`} aria-hidden="true">
      {cells.map(([x, yy, c]) => (
        <rect key={`${x}${yy}`} x={x * 8 + 0.5} y={yy * 8 + 0.5} width="7" height="7" rx="0.8" fill={c} />
      ))}
    </svg>
  );
}

function NpmLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="3" fill="#CB3837" />
      <path d="M5.1 5.3h13.8v13.8h-3.5V8.8h-3.4v10.3H5.1z" fill="#fff" />
    </svg>
  );
}

function YarnLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#2C8EBB" />
      <g fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round">
        <circle cx="12" cy="12" r="6.2" />
        <path d="M7 9.2c3 .4 6.6 2.6 9.4 6.6" />
        <path d="M6.2 13.4c2.6-.2 5.6 1 7.6 3.6" />
        <path d="M9.6 6.3c2.8 1.4 5.2 4.2 6.6 7.6" />
      </g>
      <path d="M16.8 17.4l2.6 1.6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function BunLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <ellipse cx="12" cy="13.2" rx="10.6" ry="8.4" fill="#FBF0DF" stroke="#2B1B11" strokeWidth="1.1" />
      <path d="M4.2 11.6c1.4-3.6 4.6-5.6 7.8-5.6" fill="none" stroke="#F6DECE" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="8.6" cy="13" rx="1.1" ry="1.4" fill="#2B1B11" />
      <ellipse cx="15.4" cy="13" rx="1.1" ry="1.4" fill="#2B1B11" />
      <circle cx="8.9" cy="12.5" r="0.4" fill="#fff" />
      <circle cx="15.7" cy="12.5" r="0.4" fill="#fff" />
      <path d="M10.6 15.2c.8.9 2 .9 2.8 0" fill="#B71422" stroke="#2B1B11" strokeWidth="0.7" strokeLinecap="round" />
      <ellipse cx="6.2" cy="15.4" rx="1.5" ry="0.8" fill="#FEBBD0" />
      <ellipse cx="17.8" cy="15.4" rx="1.5" ry="0.8" fill="#FEBBD0" />
    </svg>
  );
}

const MANAGERS = [
  { id: "pnpm", cmd: "pnpm dlx compose-ui-cli add button", Logo: PnpmLogo, tint: "249,173,0" },
  { id: "yarn", cmd: "yarn dlx compose-ui-cli add button", Logo: YarnLogo, tint: "44,142,187" },
  { id: "npm", cmd: "npx compose-ui-cli add button", Logo: NpmLogo, tint: "203,56,55" },
  { id: "bun", cmd: "bunx --bun compose-ui-cli add button", Logo: BunLogo, tint: "251,226,190" },
] as const;

export function InstallCommand() {
  const [mgr, setMgr] = useState(0);
  const [prev, setPrev] = useState(0);
  const [copied, setCopied] = useState(false);
  const { cmd, Logo, tint } = MANAGERS[mgr];

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);

  return (
    <div className="bevel-frame-outer w-full max-w-[460px] rounded-[16px] p-1">
      <div className="bevel-frame-inner relative isolate overflow-hidden rounded-[12px]">
        {/* Brand-tinted glow that crossfades with the selected manager */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background: `radial-gradient(120% 140% at 0% 0%, rgba(${tint},0.16), transparent 55%), radial-gradient(80% 120% at 100% 100%, rgba(${tint},0.08), transparent 60%)`,
            transition: "background 500ms ease",
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[45px] bottom-0 -z-10 opacity-60 [background-image:radial-gradient(rgba(120,120,130,0.28)_1px,transparent_1px)] [background-size:12px_12px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />
        <div className="flex items-center gap-1 border-b border-black/[0.06] px-3 dark:border-white/[0.07]">
          <span className="relative mr-2 grid h-7 w-7 place-items-center rounded-[8px] bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_1px_2px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.06] dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:ring-white/[0.08]">
            <span key={mgr} className="star-pop grid place-items-center">
              <Logo className="h-[18px] w-[18px]" />
            </span>
          </span>
          {MANAGERS.map((m, i) => {
            const on = i === mgr;
            const L = m.Logo;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setPrev(mgr);
                  setMgr(i);
                }}
                className={`group relative flex cursor-pointer items-center gap-1.5 px-2.5 py-3 font-mono text-[12.5px] transition-colors ${
                  on ? "text-zinc-950 dark:text-zinc-50" : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                <span
                  className={`inline-grid transition-[filter,opacity,transform] duration-300 ${
                    on ? "scale-100 opacity-100 grayscale-0" : "scale-90 opacity-50 grayscale group-hover:opacity-90 group-hover:grayscale-0"
                  }`}
                >
                  <L className="h-3.5 w-3.5" />
                </span>
                {m.id}
                <span
                  className="absolute inset-x-1.5 -bottom-px h-[2px] rounded-full"
                  style={{
                    background: `rgb(${m.tint})`,
                    transform: `scaleX(${on ? 1 : 0})`,
                    transformOrigin: i > prev ? "left" : "right",
                    transition: `transform 420ms ${SPRING}`,
                  }}
                />
              </button>
            );
          })}
          <button
            type="button"
            aria-label={copied ? "Copied" : "Copy command"}
            onClick={() => {
              void navigator.clipboard?.writeText(cmd).catch(() => {});
              setCopied(true);
            }}
            className={`ml-auto flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] active:scale-90 ${
              copied ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-500 hover:bg-black/[0.05] hover:text-zinc-900 dark:hover:bg-white/[0.07] dark:hover:text-zinc-100"
            }`}
            style={{ transition: `transform 200ms ${SPRING}, color 200ms, background-color 200ms` }}
          >
            <SwapIcon on={copied} a={<CopyGlyph />} b={<CheckGlyph />} />
          </button>
        </div>
        <div className="overflow-x-auto px-4 py-4 font-mono text-[13px] whitespace-nowrap text-zinc-700 dark:text-zinc-200">
          <span className="select-none" style={{ color: `rgb(${tint})`, transition: "color 400ms ease" }}>
            ${" "}
          </span>
          <span key={mgr}>
            {cmd.split("").map((ch, i) => (
              <span key={i} className="cmd-char inline-block whitespace-pre" style={{ animationDelay: `${i * 12}ms` }}>
                {ch}
              </span>
            ))}
          </span>
          <span className="txt-caret ml-0.5 inline-block h-[1em] w-[7px] translate-y-[2px] bg-zinc-400/70" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Line map (fisheye ticks)                                                    */
/* -------------------------------------------------------------------------- */

const LINE_MAP_ITEMS = [
  "Apple-style Hello",
  "Command Block",
  "Copy Button",
  "Dot Grid Spotlight",
  "Elastic Slider",
  "Fluid Gradient Text",
  "Shimmering Text",
  "Slide to Unlock",
  "Theme Switcher",
  "Line Map",
];

const ROW = 27;
const TICKS_PER_ROW = 3;

let tickCtx: AudioContext | null = null;
let tickRawPromise: Promise<ArrayBuffer | null> | null = null;
let tickBuffer: AudioBuffer | null = null;
let tickDecoding: Promise<void> | null = null;
let unlockBound = false;
let lastTickAt = 0;

function preloadTickBytes() {
  if (typeof window === "undefined") return;
  if (!tickRawPromise) {
    tickRawPromise = fetch("/sounds/line-tick.wav")
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .catch(() => null);
  }
}

function ensureTickReady() {
  if (typeof window === "undefined") return;
  preloadTickBytes();

  if (!tickCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    tickCtx = new AudioCtx();
  }

  if (!tickBuffer && !tickDecoding && tickRawPromise) {
    const ctx = tickCtx;
    tickDecoding = tickRawPromise
      .then((raw) => (raw ? ctx.decodeAudioData(raw.slice(0)) : null))
      .then((decoded) => {
        if (decoded) tickBuffer = decoded;
      })
      .catch(() => {
        tickDecoding = null;
      });
  }

  if (!unlockBound) {
    unlockBound = true;
    const unlock = () => {
      ensureTickReady();
      if (tickCtx && tickCtx.state === "suspended") {
        tickCtx.resume().catch(() => {});
      }
      if (tickCtx && tickCtx.state === "running") {
        window.removeEventListener("pointerdown", unlock);
        window.removeEventListener("keydown", unlock);
      }
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
  }
}

function playLineTick() {
  if (typeof window === "undefined") return;
  const now = performance.now();
  if (now - lastTickAt < 28) return;
  lastTickAt = now;

  ensureTickReady();
  const ctx = tickCtx;
  if (!ctx) return;

  const fire = () => {
    if (!tickBuffer || ctx.state !== "running") return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = tickBuffer;
      src.playbackRate.value = 0.96 + Math.random() * 0.08;
      const gain = ctx.createGain();
      gain.gain.value = 0.7;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // Ignore audio errors.
    }
  };

  if (ctx.state === "running") {
    fire();
  } else if (ctx.state === "suspended") {
    ctx.resume().then(fire).catch(() => {});
  }
}

export function LineMap({
  initial = 4,
  items = LINE_MAP_ITEMS,
  active: controlledActive,
  onSelect,
  label = "On this page",
  compact = false,
}: {
  initial?: number;
  items?: readonly string[];
  /** Controlled active index (or null when none active). Omit to let the map manage its own state. */
  active?: number | null;
  onSelect?: (index: number) => void;
  label?: string;
  compact?: boolean;
}) {
  const [innerActive, setInnerActive] = useState(initial);
  const active = controlledActive === undefined ? innerActive : controlledActive;
  const setActive = (i: number) => {
    setInnerActive(i);
    onSelect?.(i);
  };
  const rowHeight = compact ? 24 : ROW;
  const TOC_ITEMS = items;
  const [pointer, setPointer] = useState<number | null>(null);
  const lastHoveredRef = useRef<number | null>(null);
  const focus = pointer ?? (active !== null ? active * rowHeight + rowHeight / 2 : null);
  const total = TOC_ITEMS.length * TICKS_PER_ROW;
  const hovered =
    pointer === null
      ? null
      : Math.min(TOC_ITEMS.length - 1, Math.max(0, Math.floor(pointer / rowHeight)));
  const falloff = (y: number) =>
    focus === null ? 0 : Math.exp(-Math.pow((y - focus) / (compact ? 28 : 34), 2));

  useEffect(() => {
    ensureTickReady();
  }, []);

  useEffect(() => {
    if (hovered !== null && hovered !== lastHoveredRef.current) {
      playLineTick();
    }
    lastHoveredRef.current = hovered;
  }, [hovered]);

  const updatePointerFromClientY = (clientY: number, el: HTMLElement) => {
    ensureTickReady();
    setPointer(clientY - el.getBoundingClientRect().top);
  };

  return (
    <nav
      aria-label={label}
      className="relative w-full max-w-[300px] overflow-hidden select-none"
      onPointerEnter={(e) => updatePointerFromClientY(e.clientY, e.currentTarget)}
      onPointerMove={(e) => updatePointerFromClientY(e.clientY, e.currentTarget)}
      onWheel={(e) => updatePointerFromClientY(e.clientY, e.currentTarget)}
      onPointerLeave={() => setPointer(null)}
    >
      {/* Sliding highlight behind the hovered row */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-0 rounded-[8px] bg-black/[0.045] dark:bg-white/[0.06] ${
          compact ? "left-9" : "left-12"
        }`}
        style={{
          top: 0,
          transform: `translateY(${(hovered ?? active ?? 0) * rowHeight + 2}px)`,
          height: rowHeight - 4,
          opacity: hovered === null ? 0 : 1,
          transition: `transform 420ms ${SPRING}, opacity 200ms ease`,
        }}
      />
      <div className="pointer-events-none absolute top-0 left-0" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => {
          const y = (i + 0.5) * (rowHeight / TICKS_PER_ROW);
          const f = falloff(y);
          const row = Math.floor(i / TICKS_PER_ROW);
          const isItem = i % TICKS_PER_ROW === 1;
          const isActive = isItem && active !== null && row === active;
          const isHovered = isItem && row === hovered && !isActive;
          const baseWidth = compact ? 12 : 18;
          const magWidth = compact ? 16 : 22;
          const activeExtra = compact ? 10 : 14;
          const hoverExtra = compact ? 6 : 8;
          return (
            <span
              key={i}
              className={`absolute left-0 rounded-full ${
                isActive
                  ? "h-[2px] bg-zinc-950 dark:bg-zinc-50"
                  : isHovered
                    ? "h-[2px] bg-zinc-500 dark:bg-zinc-400"
                    : "h-px bg-zinc-300 dark:bg-zinc-700"
              }`}
              style={{
                top: y,
                width: baseWidth + f * magWidth + (isActive ? activeExtra : isHovered ? hoverExtra : 0),
                opacity: isActive || isHovered ? 1 : 0.55 + f * 0.45,
                transition: `width 380ms ${SPRING}, opacity 250ms ease, background-color 200ms`,
              }}
            />
          );
        })}
      </div>
      <ul className="relative">
        {TOC_ITEMS.map((itemLabel, i) => {
          const f = falloff(i * rowHeight + rowHeight / 2);
          const on = active !== null && i === active;
          const hot = i === hovered && !on;
          const basePad = compact ? 42 : 58;
          const magPad = compact ? 8 : 12;
          const onPad = compact ? 8 : 14;
          return (
            <li key={`${itemLabel}-${i}`} style={{ height: rowHeight }}>
              <button
                type="button"
                aria-current={on ? "location" : undefined}
                onClick={() => setActive(i)}
                className={`flex h-full w-full min-w-0 cursor-pointer items-center rounded-[6px] pr-2 text-left outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 active:opacity-80 ${
                  compact ? "text-[12.5px]" : "text-[14px]"
                } ${
                  on
                    ? "font-medium text-zinc-950 dark:text-zinc-50"
                    : hot
                      ? "text-zinc-900 dark:text-zinc-100"
                      : "text-zinc-500 dark:text-zinc-400"
                }`}
                style={{
                  paddingLeft: basePad + f * magPad + (on ? onPad : 0),
                  transform: `scale(${1 + f * (compact ? 0.025 : 0.04)})`,
                  transformOrigin: "left center",
                  transition: `padding-left 380ms ${SPRING}, transform 380ms ${SPRING}, color 200ms`,
                }}
              >
                <span className="truncate">{itemLabel}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* -------------------------------------------------------------------------- */
/* GitHub stars                                                                */
/* -------------------------------------------------------------------------- */

export function StarsButton({
  base = 2050,
  href,
  compact = false,
  fullWidth = false,
  primary = false,
  tooltipPlacement = "top",
}: {
  base?: number;
  href?: string;
  compact?: boolean;
  fullWidth?: boolean;
  primary?: boolean;
  tooltipPlacement?: "top" | "bottom";
}) {
  const [hover, setHover] = useState(false);
  const [starred, setStarred] = useState(false);
  const [burst, setBurst] = useState(0);
  const count = base + (starred ? 1 : 0);

  const isBottom = tooltipPlacement === "bottom";
  const countStr = count.toLocaleString("en-US");

  const handleClick = () => {
    setStarred((s) => !s);
    setBurst((b) => b + 1);
  };

  const innerContent = (
    <>
      <svg
        viewBox="0 0 16 16"
        className={
          compact
            ? "h-3.5 w-3.5 shrink-0"
            : "h-4 w-4 shrink-0"
        }
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
        />
      </svg>
      <span className={compact ? "hidden font-medium sm:inline" : "font-medium"}>
        {starred ? "Starred" : "Star"}
      </span>
      <span
        className={`w-px ${compact ? "h-3.5" : "h-4"} ${
          primary ? "bg-current opacity-20" : "bg-black/10 dark:bg-white/15"
        }`}
        aria-hidden="true"
      />
      <span className="relative">
        <svg
          key={burst}
          viewBox="0 0 24 24"
          className={`${compact ? "h-3.5 w-3.5" : "h-4 w-4"} ${burst ? "star-pop" : ""} ${
            starred
              ? "text-amber-400"
              : primary
                ? "opacity-80"
                : "text-zinc-500 dark:text-zinc-400"
          }`}
          aria-hidden="true"
        >
          <path
            d="M12 3.2l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.5l-5.2 2.7 1-5.8L3.6 9.3l5.8-.8z"
            fill={starred ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
        {starred &&
          Array.from({ length: 8 }, (_, i) => (
            <span
              key={`${burst}-${i}`}
              className="star-spark absolute top-1/2 left-1/2 h-1 w-1 rounded-full bg-amber-400"
              style={{ ["--a" as string]: `${i * 45}deg` }}
              aria-hidden="true"
            />
          ))}
      </span>
      <span
        className={`-ml-0.5 font-mono tabular-nums ${
          compact ? "text-[11px]" : ""
        } ${primary ? "opacity-90" : "text-zinc-600 dark:text-zinc-300"}`}
      >
        <RollingNumber value={countStr} />
      </span>
    </>
  );

  const triggerClass = [
    primary ? "bevel-btn-primary" : "bevel-btn",
    "relative inline-flex cursor-pointer items-center justify-center active:scale-95",
    compact
      ? "h-8 gap-1.5 rounded-[10px] px-2.5 text-xs text-zinc-900 dark:text-zinc-100"
      : fullWidth
        ? "h-10 w-full gap-1.5 rounded-[11px] px-3 text-[13px]"
        : "gap-2 rounded-[12px] px-3.5 py-2 text-[14px] text-zinc-900 dark:text-zinc-100",
  ].join(" ");

  return (
    <div
      className={`relative flex flex-col items-center ${
        compact || fullWidth ? "w-full" : "pt-16"
      }`}
    >
      <div
        role="tooltip"
        className={`pointer-events-none absolute z-50 rounded-[10px] bg-zinc-950 font-medium whitespace-nowrap text-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] dark:bg-white dark:text-zinc-950 ${
          compact ? "px-3 py-1.5 text-[12px]" : "px-4 py-2 text-[15px]"
        } ${isBottom ? "top-full mt-2.5" : compact || fullWidth ? "bottom-full mb-2.5" : "top-0"}`}
        style={{
          opacity: hover ? 1 : 0,
          transform: `translateY(${hover ? 0 : isBottom ? -8 : 10}px) scale(${hover ? 1 : 0.88})`,
          transformOrigin: isBottom ? "50% 0%" : "50% 100%",
          transition: `opacity 200ms ease, transform 460ms ${SPRING}`,
        }}
      >
        <span className="inline-flex items-center gap-1.5">
          <RollingNumber value={hover ? countStr : countStr.replace(/[0-9]/g, "0")} />
          <span>{count === 1 ? "star" : "stars"}</span>
        </span>
        <span
          className={`absolute left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 rounded-[2px] bg-inherit ${
            isBottom ? "-top-1" : "-bottom-1"
          }`}
        />
      </div>

      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Star ComposeUI on GitHub, ${countStr} stars`}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          onClick={handleClick}
          className={triggerClass}
          style={{ transition: `transform 220ms ${SPRING}` }}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type="button"
          aria-pressed={starred}
          aria-label={`${starred ? "Unstar" : "Star"} the repository, ${countStr} stars`}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          onClick={handleClick}
          className={triggerClass}
          style={{ transition: `transform 220ms ${SPRING}` }}
        >
          {innerContent}
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Editor toolbar                                                              */
/* -------------------------------------------------------------------------- */

type Align = "left" | "center" | "right";
interface DocState {
  bold: boolean;
  italic: boolean;
  mono: boolean;
  align: Align;
  text: number;
}
const DRAFTS = [
  "Motion should explain, not decorate.",
  "Good motion tells you what just happened.",
  "Every transition is a sentence in the interface.",
];

function ToolIcon({ d, className = "h-4 w-4" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function EditorToolbar() {
  const [history, setHistory] = useState<DocState[]>([{ bold: false, italic: false, mono: false, align: "left", text: 0 }]);
  const [cursor, setCursor] = useState(0);
  const [rewriting, setRewriting] = useState(false);
  const doc = history[cursor];

  const push = (patch: Partial<DocState>) => {
    const next = { ...doc, ...patch };
    setHistory((h) => [...h.slice(0, cursor + 1), next]);
    setCursor((c) => c + 1);
  };

  useEffect(() => {
    if (!rewriting) return;
    const id = window.setTimeout(() => {
      setRewriting(false);
      setHistory((h) => {
        const cur = h[h.length - 1];
        return [...h, { ...cur, text: (cur.text + 1) % DRAFTS.length }];
      });
      setCursor((c) => c + 1);
    }, 1100);
    return () => window.clearTimeout(id);
  }, [rewriting]);

  const btn = (on: boolean) =>
    `relative flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-[8px] px-2 text-[13px] active:scale-90 disabled:cursor-not-allowed disabled:opacity-35 ${
      on ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50" : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
    }`;
  const trans = { transition: `transform 220ms ${SPRING}, color 150ms` };
  const alignIdx = ["left", "center", "right"].indexOf(doc.align);

  return (
    <div className="flex w-full max-w-[440px] flex-col items-center gap-4">
      <div className="bevel-surface flex items-center gap-1.5 rounded-[14px] p-1.5" role="toolbar" aria-label="Formatting">
        <div className="bevel-well flex rounded-[10px] p-0.5">
          <button type="button" aria-label="Undo" disabled={cursor === 0} onClick={() => setCursor((c) => c - 1)} className={btn(false)} style={trans}>
            <ToolIcon d="M5.5 4L2.5 7l3 3M3 7h6.5a3.5 3.5 0 010 7H8" />
          </button>
          <button type="button" aria-label="Redo" disabled={cursor >= history.length - 1} onClick={() => setCursor((c) => c + 1)} className={btn(false)} style={trans}>
            <ToolIcon d="M10.5 4l3 3-3 3M13 7H6.5a3.5 3.5 0 000 7H8" />
          </button>
        </div>
        <div className="bevel-well relative flex rounded-[10px] p-0.5">
          <button type="button" aria-pressed={doc.mono} onClick={() => push({ mono: !doc.mono })} className={btn(doc.mono)} style={trans}>
            123
          </button>
          <button type="button" aria-pressed={doc.bold} aria-label="Bold" onClick={() => push({ bold: !doc.bold })} className={`${btn(doc.bold)} font-bold`} style={trans}>
            B
          </button>
          <button type="button" aria-pressed={doc.italic} aria-label="Italic" onClick={() => push({ italic: !doc.italic })} className={`${btn(doc.italic)} font-sans italic`} style={trans}>
            I
          </button>
          <span className="relative ml-0.5 flex">
            <span
              aria-hidden="true"
              className="bevel-tab-thumb absolute top-0 h-8 w-8 rounded-[8px]"
              style={{ transform: `translateX(${alignIdx * 32}px)`, transition: `transform 420ms ${SPRING}` }}
            />
            {(["left", "center", "right"] as const).map((a) => (
              <button
                key={a}
                type="button"
                aria-label={`Align ${a}`}
                aria-pressed={doc.align === a}
                onClick={() => push({ align: a })}
                className={`relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] active:scale-90 ${
                  doc.align === a ? "text-zinc-950 dark:text-zinc-50" : "text-zinc-500 dark:text-zinc-400"
                }`}
                style={trans}
              >
                <ToolIcon d={a === "left" ? "M2.5 4h11M2.5 8h7M2.5 12h9" : a === "center" ? "M2.5 4h11M4.5 8h7M3.5 12h9" : "M2.5 4h11M6.5 8h7M4.5 12h9"} />
              </button>
            ))}
          </span>
        </div>
        <button
          type="button"
          aria-label="Rewrite with AI"
          onClick={() => setRewriting(true)}
          disabled={rewriting}
          className="bevel-btn-primary flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] active:scale-90"
          style={trans}
        >
          <svg viewBox="0 0 16 16" className={`h-4 w-4 ${rewriting ? "animate-spin" : "sparkle-idle"}`} aria-hidden="true">
            {[0, 90, 180, 270].map((r) => (
              <circle key={r} cx="8" cy="3.6" r="2" fill="currentColor" transform={`rotate(${r} 8 8)`} />
            ))}
          </svg>
        </button>
      </div>

      <p
        className={`min-h-[3em] w-full px-2 text-[17px] leading-snug text-zinc-800 dark:text-zinc-200 ${doc.bold ? "font-semibold" : ""} ${doc.italic ? "italic" : ""} ${
          doc.mono ? "font-mono text-[15px]" : ""
        } ${rewriting ? "shimmer-text" : ""}`}
        style={{ textAlign: doc.align }}
      >
        <span key={doc.text} className="swap-word inline-block">
          {DRAFTS[doc.text]}
        </span>
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Toast stack                                                                 */
/* -------------------------------------------------------------------------- */

interface StackToast {
  id: number;
  title: string;
  body: string;
  highlights: string[];
  tone: string;
}

const TOAST_SEED: Omit<StackToast, "id">[] = [
  {
    title: "What is monosyllabically",
    body: "Monosyllabically is an adverb that means in a monosyllabic manner, using very short words and often sounding blunt or unfriendly.",
    highlights: ["Monosyllabically", "blunt", "unfriendly."],
    tone: "from-sky-400 to-blue-600",
  },
  {
    title: "Define ephemeral",
    body: "Ephemeral describes something that lasts a very short time, like a toast that slips away once it is read.",
    highlights: ["Ephemeral", "short", "time,"],
    tone: "from-violet-400 to-fuchsia-600",
  },
  {
    title: "Explain spring easing",
    body: "Spring easing overshoots its target and settles back, so motion feels physical instead of mechanical.",
    highlights: ["Spring", "overshoots", "physical"],
    tone: "from-emerald-400 to-teal-600",
  },
  {
    title: "What is a FLIP animation",
    body: "FLIP records First and Last positions, Inverts the difference, then Plays it back as a cheap transform.",
    highlights: ["FLIP", "Inverts", "transform."],
    tone: "from-amber-400 to-orange-600",
  },
];

export function ToastStack({ autoplayMs = 3800 }: { autoplayMs?: number }) {
  const [toasts, setToasts] = useState<StackToast[]>(() => TOAST_SEED.map((t, i) => ({ ...t, id: i })));
  const [leaving, setLeaving] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const idRef = useRef(TOAST_SEED.length);

  const dismiss = () => {
    if (leaving !== null || toasts.length === 0) return;
    setLeaving(toasts[0].id);
  };

  useEffect(() => {
    if (leaving === null) return;
    const id = window.setTimeout(() => {
      setToasts(([first, ...rest]) => [...rest, { ...first, id: idRef.current++ }]);
      setLeaving(null);
    }, 420);
    return () => window.clearTimeout(id);
  }, [leaving]);

  useEffect(() => {
    if (paused || leaving !== null) return;
    const id = window.setTimeout(() => setLeaving((l) => l ?? toasts[0]?.id ?? null), autoplayMs);
    return () => window.clearTimeout(id);
  }, [paused, leaving, toasts, autoplayMs]);

  return (
    <div
      className="relative h-[230px] w-full max-w-[300px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {toasts.slice(0, 4).map((t, k) => {
        const isLeaving = t.id === leaving;
        const depth = leaving !== null && !isLeaving ? k - 1 : k;
        const words = t.body.split(" ");
        return (
          <div
            key={t.id}
            role={k === 0 ? "status" : undefined}
            aria-hidden={k !== 0}
            onClick={k === 0 ? dismiss : undefined}
            className={`absolute inset-x-0 top-6 rounded-[22px] border border-black/[0.06] bg-white p-4 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.35)] dark:border-white/[0.08] dark:bg-zinc-900 ${
              k === 0 ? "cursor-pointer" : ""
            }`}
            style={{
              zIndex: 10 - k,
              transform: isLeaving
                ? "translateY(90px) scale(0.9) rotate(-4deg)"
                : `translateY(${-depth * 16}px) scale(${1 - depth * 0.07})`,
              opacity: isLeaving ? 0 : depth > 2 ? 0 : 1 - depth * 0.18,
              filter: depth > 0 ? `brightness(${1 - depth * 0.06})` : undefined,
              transition: `transform 560ms ${SPRING}, opacity 360ms ease, filter 360ms ease`,
            }}
          >
            <div className="flex items-center gap-2.5 rounded-full bg-zinc-100 py-1.5 pr-3 pl-1.5 dark:bg-zinc-800">
              <span className={`flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br ${t.tone} text-white`}>
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                  <path d="M3 3.5A1.5 1.5 0 014.5 2h7A1.5 1.5 0 0113 3.5v5A1.5 1.5 0 0111.5 10H7l-3 2.5V10h0A1.5 1.5 0 013 8.5z" />
                </svg>
              </span>
              <span className="truncate text-[13px] font-semibold text-zinc-900 dark:text-zinc-50">{t.title}</span>
            </div>
            <p className="mt-3 text-[13.5px] leading-snug font-medium">
              {words.map((w, i) => (
                <span
                  key={`${t.id}-${i}`}
                  className={`${k === 0 ? "toast-word" : ""} inline-block ${
                    t.highlights.includes(w) ? "text-zinc-950 dark:text-zinc-50" : "text-zinc-400 dark:text-zinc-500"
                  }`}
                  style={{ animationDelay: `${i * 28}ms` }}
                >
                  {w}&nbsp;
                </span>
              ))}
            </p>
          </div>
        );
      })}
      <button
        type="button"
        onClick={dismiss}
        className="bevel-btn absolute right-0 bottom-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium text-zinc-700 active:scale-95 dark:text-zinc-200"
      >
        Next ↓
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Coverage scanner                                                            */
/* -------------------------------------------------------------------------- */

const SCAN_ROWS: { label: string; left: number; width: number; y: number }[] = [
  { label: "E-commerce", left: 48, width: 30, y: 0 },
  { label: "Client portal", left: 26, width: 30, y: 1 },
  { label: "Media streaming", left: 60, width: 38, y: 1 },
  { label: "Crypto wallet", left: 40, width: 36, y: 2 },
  { label: "Healthcare", left: 8, width: 28, y: 2 },
  { label: "Real estate", left: 44, width: 30, y: 3 },
  { label: "Logistics", left: 12, width: 26, y: 0 },
];

export function CoverageScanner({ durationMs = 4200 }: { durationMs?: number }) {
  const [p, setP] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start = 0;
    // Scan only while on screen. During the 1.4s rest p holds at 1, so React skips those updates.
    return visibleLoop(el, (now) => {
      if (!start) start = now;
      const t = ((now - start) % (durationMs + 1400)) / durationMs;
      setP(reduced ? 0.82 : Math.min(1, t));
      return !reduced;
    });
  }, [durationMs]);

  const eased = 1 - Math.pow(1 - p, 2);
  const lineX = 4 + eased * 94; // %
  const fracs = SCAN_ROWS.map((r) => Math.max(0, Math.min(1, (lineX - r.left) / r.width)));
  const coverage = Math.round((fracs.reduce((a, b) => a + b, 0) / fracs.length) * 100);

  return (
    <div ref={rootRef} className="w-full max-w-[460px]">
      <div className="relative h-[250px] overflow-hidden rounded-[22px] border border-black/[0.06] bg-white dark:border-white/[0.08] dark:bg-zinc-950">
        {/* scan line + header badge: moved with a transform so the sweep never triggers layout */}
        <div className="pointer-events-none absolute inset-0 z-20 will-change-transform" style={{ transform: `translateX(${lineX}%)` }}>
        <div className="absolute top-0 bottom-6 left-0">
          <div className="absolute top-4 left-0 flex -translate-x-1/2 items-center gap-2 rounded-[10px] bg-gradient-to-b from-sky-400 to-blue-600 px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-white shadow-[0_10px_24px_-10px_rgba(37,99,235,0.8),inset_0_1px_0_rgba(255,255,255,0.4)]">
            <svg viewBox="0 0 20 20" className="h-4 w-4 -rotate-90" aria-hidden="true">
              <circle cx="10" cy="10" r="7" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2.4" />
              <circle cx="10" cy="10" r="7" fill="none" stroke="#86efac" strokeWidth="2.4" strokeLinecap="round" pathLength={100} strokeDasharray={`${coverage} 100`} />
            </svg>
            Coverage <span className="inline-block w-[2.1em] text-right tabular-nums">{coverage}%</span>
          </div>
          <div className="absolute top-12 bottom-0 left-0 w-[2px] -translate-x-1/2 bg-blue-500" />
          <div className="absolute top-12 bottom-0 right-0 w-24 bg-gradient-to-l from-sky-400/35 to-transparent blur-md" />
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="scan-dust absolute h-1 w-1 rounded-full bg-white shadow-[0_0_6px_rgba(56,189,248,0.9)]"
              style={{ top: 60 + ((i * 37) % 150), left: -6 - ((i * 13) % 34), animationDelay: `${i * 170}ms` }}
            />
          ))}
        </div>
        </div>

        {SCAN_ROWS.map((r, i) => {
          const f = fracs[i];
          const done = f >= 1;
          return (
            <div key={r.label} className="absolute h-9" style={{ left: `${r.left}%`, width: `${r.width}%`, top: 70 + r.y * 44 }}>
              {/* unscanned: blurred noise pill */}
              <div
                className="absolute inset-0 rounded-full bg-zinc-100 blur-[1.5px] dark:bg-zinc-800/80"
                style={{ clipPath: `inset(0 0 0 ${f * 100}%)` }}
              >
                <div className="scan-noise absolute inset-x-4 inset-y-2.5 rounded-full opacity-60" />
              </div>
              {/* scanned: crisp pill */}
              <div
                className="absolute inset-0 flex items-center justify-between gap-2 rounded-full border border-zinc-300 bg-white pr-1.5 pl-3.5 text-[13px] font-medium whitespace-nowrap text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                style={{ clipPath: `inset(0 ${100 - f * 100}% 0 0)` }}
              >
                <span className="truncate">{r.label}</span>
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-emerald-400 to-emerald-600 text-white"
                  style={{ transform: `scale(${done ? 1 : 0})`, transition: `transform 480ms ${SPRING}` }}
                >
                  <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                    <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


