"use client";

import { useEffect, useRef, useState } from "react";
import {
  Slider,
  SliderControl,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider";
import { tactile } from "@/lib/tactile-sound";

/* -------------------------------------------------------------------------- */
/* 1. ThermalHeatmap (Interactive Metaball Contour Field)                     */
/* -------------------------------------------------------------------------- */

type PaletteName = "aurora" | "infrared" | "cobalt";

const PALETTES: Record<PaletteName, readonly [number, number, number][]> = {
  aurora: [
    [30, 36, 48],
    [20, 83, 128],
    [14, 165, 233],
    [52, 211, 153],
    [250, 204, 21],
    [249, 115, 22],
    [244, 63, 94],
  ],
  infrared: [
    [34, 30, 44],
    [88, 28, 135],
    [192, 38, 211],
    [244, 63, 94],
    [251, 146, 60],
    [254, 240, 138],
  ],
  cobalt: [
    [26, 30, 42],
    [30, 58, 138],
    [37, 99, 235],
    [56, 189, 248],
    [165, 243, 252],
    [248, 250, 252],
  ],
};

// 3×7 organic node grid with balanced spacing & distinct cool/warm zones
const HEAT_NODES: readonly { gx: number; gy: number; energy: number }[] = [
  { gx: 0, gy: 0, energy: 0.32 }, { gx: 1, gy: 0, energy: 0.48 }, { gx: 2, gy: 0, energy: 0.68 },
  { gx: 3, gy: 0, energy: 0.92 }, { gx: 4, gy: 0, energy: 0.72 }, { gx: 5, gy: 0, energy: 0.52 }, { gx: 6, gy: 0, energy: 0.34 },
  { gx: 0, gy: 1, energy: 0.28 }, { gx: 1, gy: 1, energy: 0.58 }, { gx: 2, gy: 1, energy: 0.84 },
  { gx: 3, gy: 1, energy: 1.18 }, { gx: 4, gy: 1, energy: 0.82 }, { gx: 5, gy: 1, energy: 0.54 }, { gx: 6, gy: 1, energy: 0.3 },
  { gx: 0, gy: 2, energy: 0.3 }, { gx: 1, gy: 2, energy: 0.46 }, { gx: 2, gy: 2, energy: 0.7 },
  { gx: 3, gy: 2, energy: 0.88 }, { gx: 4, gy: 2, energy: 0.66 }, { gx: 5, gy: 2, energy: 0.48 }, { gx: 6, gy: 2, energy: 0.32 },
];

function samplePalette(stops: readonly [number, number, number][], t: number): [number, number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const f = scaled - idx;
  const a = stops[idx];
  const b = stops[idx + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * f),
    Math.round(a[1] + (b[1] - a[1]) * f),
    Math.round(a[2] + (b[2] - a[2]) * f),
  ];
}

export function ThermalHeatmap({ compact = false }: { compact?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0.5, y: 0.5, active: false });
  const [palette, setPalette] = useState<PaletteName>("aurora");
  const lastCellRef = useRef(-1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 280;
    const H = 148;
    canvas.width = W;
    canvas.height = H;
    const img = ctx.createImageData(W, H);
    const stops = PALETTES[palette];
    let raf = 0;

    const render = (now: number) => {
      const t = now * 0.001;
      const ptr = pointerRef.current;
      const nodes = HEAT_NODES.map((n, i) => {
        const nx = (n.gx + 0.95) / 7.9 + Math.sin(t + i * 0.75) * 0.009;
        const ny = (n.gy + 0.85) / 3.7 + Math.cos(t * 0.85 + i * 0.55) * 0.014;
        let e = n.energy + Math.sin(t * 1.2 + i * 0.9) * 0.06;
        if (ptr.active) {
          const dx = nx - ptr.x;
          const dy = (ny - ptr.y) * (H / W);
          const d2 = dx * dx + dy * dy;
          e += Math.exp(-d2 / 0.015) * 0.72;
        }
        return { x: nx * W, y: ny * H, r2: 245 * e };
      });

      const data = img.data;
      for (let py = 0; py < H; py++) {
        for (let px = 0; px < W; px++) {
          let field = 0;
          for (let i = 0; i < nodes.length; i++) {
            const dx = px - nodes[i].x;
            const dy = py - nodes[i].y;
            field += nodes[i].r2 / (dx * dx + dy * dy + 34);
          }

          const off = (py * W + px) * 4;
          if (field < 0.86) {
            data[off + 3] = 0;
            continue;
          }
          // Crisp anti-aliased metaball silhouette + rich non-saturating spectral ramp
          const edgeAlpha = Math.min(1, (field - 0.86) / 0.14);
          const norm = 1 - Math.exp(-(field - 0.86) * 0.42);
          // Subtle topographic contour lines
          const ring = 1 - Math.exp(-Math.pow((((norm * 7) % 1) - 0.5) * 7, 2)) * 0.08;
          const [r, g, b] = samplePalette(stops, norm);
          data[off] = Math.min(255, Math.round(r * ring));
          data[off + 1] = Math.min(255, Math.round(g * ring));
          data[off + 2] = Math.min(255, Math.round(b * ring));
          data[off + 3] = Math.round(edgeAlpha * 248);
        }
      }

      ctx.putImageData(img, 0, 0);
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [palette]);

  return (
    <div className="flex w-full max-w-[440px] flex-col items-center gap-3">
      <div
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width;
          const y = (e.clientY - rect.top) / rect.height;
          pointerRef.current = { x, y, active: true };
          const cell = Math.floor(x * 7) + Math.floor(y * 3) * 7;
          if (cell !== lastCellRef.current) {
            lastCellRef.current = cell;
            tactile.tick(x, 42);
          }
        }}
        onPointerLeave={() => {
          pointerRef.current.active = false;
          lastCellRef.current = -1;
        }}
        className="relative w-full overflow-hidden rounded-[18px] border border-black/[0.06] bg-zinc-950 p-5 shadow-inner dark:border-white/[0.08] dark:bg-[#0c0c0e]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:16px_16px]"
        />
        <canvas
          ref={canvasRef}
          aria-label="Interactive metaball thermal density heatmap"
          className={`relative block w-full cursor-crosshair [image-rendering:auto] ${
            compact ? "h-[136px]" : "h-[212px]"
          }`}
        />
      </div>

      {!compact && (
        <div className="flex items-center gap-1.5">
          {(["aurora", "infrared", "cobalt"] as const).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                tactile.pop();
                setPalette(name);
              }}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium capitalize transition-all duration-220 active:scale-[0.96] ${
                palette === name
                  ? "bevel-btn-primary"
                  : "bevel-btn text-zinc-600 dark:text-zinc-300"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. ImageCompare (Sculpted Before / After Comparison Previewer)             */
/* -------------------------------------------------------------------------- */

export function ImageCompare({
  src = "/lakeside.png",
  beforeLabel = "Raw",
  afterLabel = "Graded",
  compact = false,
}: {
  src?: string;
  beforeLabel?: string;
  afterLabel?: string;
  compact?: boolean;
}) {
  const [split, setSplit] = useState(50);
  const [dragging, setDragging] = useState(false);
  const lastBucketRef = useRef(10);

  return (
    <div className="bevel-frame-outer w-full max-w-[380px] rounded-[20px] p-1">
      <div
        onDoubleClick={() => {
          tactile.pop();
          setSplit(50);
        }}
        className={`relative w-full overflow-hidden rounded-[16px] bg-zinc-900 select-none ${
          compact ? "aspect-[16/10]" : "aspect-[4/4.6]"
        }`}
      >
        {/* After layer (vivid sculpted color) */}
        <img
          src={src}
          alt={afterLabel}
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover saturate-[1.22] contrast-[1.06]"
        />

        {/* Before layer (monochrome raw film), clipped at split% */}
        <img
          src={src}
          alt={beforeLabel}
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover grayscale contrast-[0.95] brightness-[0.92]"
          style={{ clipPath: `inset(0 ${(100 - split).toFixed(2)}% 0 0)` }}
        />

        {/* Corner labels that gently fade out if the divider approaches them */}
        <span
          className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/45 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md transition-opacity duration-200"
          style={{ opacity: split < 18 ? 0 : 1 }}
        >
          {beforeLabel}
        </span>
        <span
          className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/45 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md transition-opacity duration-200"
          style={{ opacity: split > 82 ? 0 : 1 }}
        >
          {afterLabel}
        </span>

        {/* Crisp vertical divider + concentric tactile handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-10 w-[1.5px] -translate-x-1/2 bg-white/90 shadow-[0_0_12px_rgba(0,0,0,0.45)]"
          style={{ left: `${split}%` }}
        >
          <span
            className={`absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-zinc-950/85 text-white shadow-[0_6px_18px_rgba(0,0,0,0.4)] backdrop-blur-md transition-transform duration-220 ease-[cubic-bezier(0.34,1.45,0.64,1)] ${
              dragging ? "scale-[0.92]" : "scale-100"
            }`}
          >
            <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
              <path
                d="M5.5 4.5 2.5 8l3 3.5M10.5 4.5 13.5 8l-3 3.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>

        {/* Full-area @ui-sdk/react/slider for accessible drag + keyboard ArrowLeft/Right scrubbing */}
        <Slider
          value={split}
          min={4}
          max={96}
          step={1}
          onValueChange={(next) => {
            const v = Array.isArray(next) ? next[0] : next;
            setSplit(v);
            const bucket = Math.floor(v / 5);
            if (bucket !== lastBucketRef.current) {
              lastBucketRef.current = bucket;
              tactile.tick(v / 100, 28);
            }
          }}
          className="!absolute !inset-0 !z-20 !m-0 !block !h-full !w-full"
        >
          <SliderControl
            onPointerDown={() => setDragging(true)}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            className="!block !h-full !w-full cursor-ew-resize touch-none"
          >
            <SliderTrack className="!h-full !w-full !border-0 !bg-transparent !shadow-none">
              <SliderThumb
                aria-label="Compare before and after"
                className="!h-full !w-10 !border-0 !bg-transparent !opacity-0 !shadow-none outline-none"
              />
            </SliderTrack>
          </SliderControl>
        </Slider>

        {!compact && (
          <span className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-black/45 px-2 py-0.5 font-mono text-[11px] text-white/90 tabular-nums backdrop-blur-md">
            {split}%
          </span>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. EmojiReactor (Flying Emoji Particle Reaction Bar)                       */
/* -------------------------------------------------------------------------- */

const PICKER_EMOJIS = ["🚀", "🔥", "❤️", "👏", "✨", "🤯"] as const;

const EMOJI_MOTION: Record<string, string> = {
  "🚀": "group-hover/pill:-translate-y-0.5 group-hover/pill:translate-x-0.5 group-hover/pill:-rotate-12",
  "🔥": "group-hover/pill:scale-125 group-hover/pill:-rotate-6",
  "❤️": "group-hover/pill:scale-125",
  "👏": "group-hover/pill:scale-115 group-hover/pill:rotate-12",
  "✨": "group-hover/pill:scale-125 group-hover/pill:rotate-18",
  "🤯": "group-hover/pill:scale-120 group-hover/pill:-rotate-12",
};

interface ReactionItem {
  emoji: string;
  count: number;
  reacted: boolean;
}

interface FlyingEmoji {
  id: number;
  emoji: string;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
}

export function EmojiReactor({
  message = "Shipped the new onboarding flow",
  compact = false,
}: {
  message?: string;
  compact?: boolean;
}) {
  const [reactions, setReactions] = useState<ReactionItem[]>([
    { emoji: "🚀", count: 3, reacted: false },
    { emoji: "🔥", count: 3, reacted: true },
  ]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [poppedEmoji, setPoppedEmoji] = useState<string | null>(null);
  const [flyers, setFlyers] = useState<FlyingEmoji[]>([]);
  const nextFlyId = useRef(1);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const triggerPop = (emoji: string) => {
    setPoppedEmoji(emoji);
    window.setTimeout(() => {
      setPoppedEmoji((curr) => (curr === emoji ? null : curr));
    }, 380);
  };

  const toggleReaction = (emoji: string, fromEl?: HTMLElement | null) => {
    const existing = reactions.find((r) => r.emoji === emoji);
    const adding = !existing || !existing.reacted;

    if (adding) tactile.pop();
    else tactile.off();

    // Compute exact origin -> target coordinates relative to rootRef
    if (adding && fromEl && rootRef.current) {
      const rootRect = rootRef.current.getBoundingClientRect();
      const fromRect = fromEl.getBoundingClientRect();
      const existingTarget = pillRefs.current[emoji];
      const fallbackTarget = triggerRef.current ?? rootRef.current;
      const toRect = (existingTarget ?? fallbackTarget).getBoundingClientRect();

      const startX = fromRect.left + fromRect.width / 2 - rootRect.left;
      const startY = fromRect.top + fromRect.height / 2 - rootRect.top;
      const endX = existingTarget
        ? toRect.left + 16 - rootRect.left
        : toRect.left - 8 - rootRect.left;
      const endY = toRect.top + toRect.height / 2 - rootRect.top;

      const id = nextFlyId.current++;
      setFlyers((prev) => [
        ...prev,
        { id, emoji, startX, startY, dx: endX - startX, dy: endY - startY },
      ]);
      window.setTimeout(() => {
        setFlyers((prev) => prev.filter((f) => f.id !== id));
        triggerPop(emoji);
      }, 390);
    } else {
      triggerPop(emoji);
    }

    setReactions((prev) => {
      const found = prev.find((r) => r.emoji === emoji);
      if (!found) {
        return [...prev, { emoji, count: 1, reacted: true }];
      }
      const nextCount = found.reacted ? found.count - 1 : found.count + 1;
      if (nextCount <= 0) return prev.filter((r) => r.emoji !== emoji);
      return prev.map((r) =>
        r.emoji === emoji ? { ...r, count: nextCount, reacted: !r.reacted } : r
      );
    });
  };

  return (
    <div
      ref={rootRef}
      className="relative flex w-full max-w-[380px] flex-col items-start gap-3 select-none"
    >
      {/* Hidden SVG gooey filter for the flowing reaction picker */}
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <filter id="emoji-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Message bubble */}
      <div className="bevel-surface rounded-2xl px-4 py-2.5 text-[14px] font-medium tracking-[-0.01em] text-zinc-900 dark:text-zinc-100">
        {message}
      </div>

      {/* Reactions row + gooey flowing picker */}
      <div className="relative flex flex-wrap items-center gap-2">
        {reactions.map((r) => {
          const isPopped = poppedEmoji === r.emoji;
          return (
            <button
              key={r.emoji}
              ref={(el) => {
                pillRefs.current[r.emoji] = el;
              }}
              type="button"
              aria-pressed={r.reacted}
              onClick={() => toggleReaction(r.emoji)}
              className={`group/pill inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition-[transform,background-color,border-color,color] duration-260 ease-[cubic-bezier(0.34,1.45,0.64,1)] active:scale-[0.93] ${
                r.reacted
                  ? "border-indigo-500/50 bg-indigo-500/12 text-indigo-700 dark:border-indigo-400/50 dark:bg-indigo-400/15 dark:text-indigo-300"
                  : "border-black/[0.08] bg-white/85 text-zinc-700 hover:bg-zinc-100 dark:border-white/[0.1] dark:bg-zinc-900/85 dark:text-zinc-200 dark:hover:bg-zinc-800"
              } ${isPopped ? "scale-[1.14]" : "scale-100"}`}
            >
              <span
                className={`inline-block text-[14px] leading-none transition-transform duration-260 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                  EMOJI_MOTION[r.emoji] ?? "group-hover/pill:scale-120"
                } ${isPopped ? "scale-125 -rotate-12" : ""}`}
              >
                {r.emoji}
              </span>
              <span key={r.count} className="micro-pop inline-block">
                {r.count}
              </span>
            </button>
          );
        })}

        {/* Gooey add-reaction trigger & flowing tray */}
        <div className="relative flex items-center">
          {/* Gooey liquid bridge layer */}
          {!compact && (
            <div
              aria-hidden="true"
              style={{ filter: "url(#emoji-goo)" }}
              className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center"
            >
              <span className="h-7 w-7 rounded-full bg-zinc-200/90 dark:bg-zinc-800" />
              <span
                className={`-ml-2 h-8 rounded-full bg-zinc-200/90 transition-[width,opacity,transform] duration-380 ease-[cubic-bezier(0.34,1.35,0.64,1)] dark:bg-zinc-800 ${
                  pickerOpen
                    ? "w-[216px] translate-x-2 opacity-100"
                    : "w-0 translate-x-0 opacity-0"
                }`}
              />
            </div>
          )}

          <button
            ref={triggerRef}
            type="button"
            aria-label="Add reaction"
            aria-expanded={pickerOpen}
            onClick={() => {
              if (pickerOpen) tactile.off();
              else tactile.pop();
              setPickerOpen((o) => !o);
            }}
            className={`bevel-btn relative z-20 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-transform duration-300 ease-[cubic-bezier(0.34,1.45,0.64,1)] hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50 ${
              pickerOpen ? "rotate-45 text-zinc-950 dark:text-zinc-50" : ""
            }`}
          >
            <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
              <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.3" />
              <circle cx="6.2" cy="7.1" r="0.7" fill="currentColor" />
              <circle cx="9.8" cy="7.1" r="0.7" fill="currentColor" />
              <path d="M5.8 9.6c.6.8 1.4 1.2 2.2 1.2s1.6-.4 2.2-1.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </button>

          {/* Interactive emoji buttons sitting cleanly over the gooey bridge */}
          {!compact && (
            <div
              role="menu"
              aria-label="Pick a reaction"
              aria-hidden={!pickerOpen}
              className={`relative z-20 flex items-center gap-1 overflow-hidden pl-2 transition-[max-width,opacity] duration-360 ease-[cubic-bezier(0.34,1.35,0.64,1)] ${
                pickerOpen ? "max-w-[230px] opacity-100" : "pointer-events-none max-w-0 opacity-0"
              }`}
            >
              {PICKER_EMOJIS.map((emoji, i) => (
                <button
                  key={emoji}
                  type="button"
                  role="menuitem"
                  tabIndex={pickerOpen ? 0 : -1}
                  onClick={(e) => {
                    toggleReaction(emoji, e.currentTarget);
                    setPickerOpen(false);
                  }}
                  style={{
                    transitionDelay: pickerOpen ? `${i * 32}ms` : "0ms",
                    transform: pickerOpen ? "scale(1) translateX(0)" : "scale(0.4) translateX(-10px)",
                  }}
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[15px] transition-[transform] duration-260 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-1 hover:scale-130 active:scale-90"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Accurate arc-flying emoji particles */}
      {flyers.map((f) => (
        <span
          key={f.id}
          aria-hidden="true"
          className="pointer-events-none absolute z-40 -translate-x-1/2 -translate-y-1/2 text-[18px] animate-[emojiArcFly_400ms_cubic-bezier(0.22,1,0.36,1)_forwards]"
          style={
            {
              left: `${f.startX}px`,
              top: `${f.startY}px`,
              "--fly-x": `${f.dx}px`,
              "--fly-y": `${f.dy}px`,
            } as React.CSSProperties
          }
        >
          {f.emoji}
        </span>
      ))}

      <style>{`
        @keyframes emojiArcFly {
          0% { opacity: 1; transform: translate3d(-50%, -50%, 0) scale(1.35); }
          45% { opacity: 1; transform: translate3d(calc(-50% + var(--fly-x) * 0.5), calc(-50% + var(--fly-y) * 0.45 - 26px), 0) scale(1.2) rotate(-10deg); }
          100% { opacity: 0.9; transform: translate3d(calc(-50% + var(--fly-x)), calc(-50% + var(--fly-y)), 0) scale(0.82) rotate(0deg); }
        }
      `}</style>
    </div>
  );
}
