"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Music Player: a "last played" chip that pours into a player card through  */
/*  an SVG goo filter. The card has cover art with the track over a fade, a   */
/*  play/pause button, elapsed time, a scrubbable progress bar and duration.  */
/*  Playback is simulated, so it runs with dummy data and no audio source.    */
/* -------------------------------------------------------------------------- */

export interface MusicTrack {
  title: string;
  artists: string;
  durationMs: number;
  /** Cover image URL. Without one, a gradient is drawn from `palette`. */
  cover?: string;
  /** Three colours for the generated cover: base, glow, highlight. */
  palette?: [string, string, string];
}

export const DEMO_TRACKS: MusicTrack[] = [
  { title: "Velvet Static", artists: "Lumen Drive, Ava Kessler, Northbound", durationMs: 156_000, palette: ["#5b0f14", "#c2412b", "#f4b860"] },
  { title: "Glass Harbour", artists: "Mira Okafor, Tidepool", durationMs: 203_000, palette: ["#0b2a4a", "#2f7fd1", "#9be3f5"] },
  { title: "Paper Satellites", artists: "Hollow Pines", durationMs: 178_000, palette: ["#1d1240", "#7b3fe4", "#f08fd0"] },
];

const SPOTIFY_GREEN = "#1DB954";

const CARD_W = 300;
const CARD_H = 208;
const DROP = 24;
const GAP = 12;
const GUTTER = 24;

const LIQUID =
  "transform 520ms cubic-bezier(0.34, 1.42, 0.64, 1), width 520ms cubic-bezier(0.34, 1.42, 0.64, 1), height 520ms cubic-bezier(0.34, 1.42, 0.64, 1), border-radius 520ms cubic-bezier(0.34, 1.42, 0.64, 1)";

function formatTime(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function WavesMark({ color, className }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="12" fill={color} />
      <path d="M6.2 9.2c3.9-1.2 8.3-.9 11.6 1.1" stroke="#000" strokeOpacity=".82" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M6.9 12.6c3.2-.9 6.7-.6 9.5 1" stroke="#000" strokeOpacity=".82" strokeWidth="1.7" strokeLinecap="round" fill="none" />
      <path d="M7.6 15.7c2.5-.6 5.1-.4 7.3.8" stroke="#000" strokeOpacity=".82" strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function PlayPauseIcon({ playing }: { playing: boolean }) {
  return (
    <span className="relative block size-[14px]">
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={cn(
          "absolute inset-0 transition-all duration-300 ease-out motion-reduce:transition-none",
          playing ? "scale-50 -rotate-90 opacity-0" : "scale-100 rotate-0 opacity-100"
        )}
      >
        <path d="M4.5 2.9v10.2c0 .7.8 1.1 1.4.7l7.6-5.1c.5-.4.5-1.1 0-1.5L5.9 2.2c-.6-.4-1.4 0-1.4.7Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={cn(
          "absolute inset-0 transition-all duration-300 ease-out motion-reduce:transition-none",
          playing ? "scale-100 rotate-0 opacity-100" : "scale-50 rotate-90 opacity-0"
        )}
      >
        <rect x="3.5" y="2.5" width="3" height="11" rx="1.1" fill="currentColor" />
        <rect x="9.5" y="2.5" width="3" height="11" rx="1.1" fill="currentColor" />
      </svg>
    </span>
  );
}

function Cover({ track, playing, grainId }: { track: MusicTrack; playing: boolean; grainId: string }) {
  const [base, glow, light] = track.palette ?? ["#27272a", "#52525b", "#a1a1aa"];
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ backgroundColor: base }}>
      <div
        className={cn(
          "absolute -inset-6 transition-transform duration-[6000ms] ease-out motion-reduce:transition-none",
          playing ? "scale-110 rotate-2" : "scale-100 rotate-0"
        )}
      >
        {track.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={track.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(60% 70% at 78% 18%, ${light} 0%, transparent 60%), radial-gradient(70% 80% at 18% 78%, ${glow} 0%, transparent 65%), radial-gradient(40% 40% at 50% 50%, ${glow}aa 0%, transparent 70%), ${base}`,
            }}
          />
        )}
      </div>
      {!track.cover && (
        <svg aria-hidden="true" className="absolute inset-0 h-full w-full opacity-[0.18] mix-blend-overlay">
          <filter id={grainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#${grainId})`} />
        </svg>
      )}
    </div>
  );
}

export interface MusicPlayerProps {
  tracks?: MusicTrack[];
  /** "hover" opens the card from the chip; "pinned" keeps it open. */
  trigger?: "hover" | "pinned";
  /** Colour of the play button, progress fill and chip mark. */
  accent?: string;
  /** Move to the next track when one ends. */
  autoAdvance?: boolean;
  /** Mark shown in the chip. Defaults to a green waves disc. */
  icon?: React.ReactNode;
  className?: string;
}

export function MusicPlayer({
  tracks = DEMO_TRACKS,
  trigger = "hover",
  accent = SPOTIFY_GREEN,
  autoAdvance = true,
  icon,
  className,
}: MusicPlayerProps) {
  const filterId = `mp-goo-${useId().replace(/:/g, "")}`;
  const chipRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);

  const pinned = trigger === "pinned";
  const [hovered, setHoveredState] = useState(false);
  const [gooey, setGooey] = useState(false);
  const [chip, setChip] = useState({ w: 236, h: 30 });

  const [index, setIndex] = useState(0);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [scrub, setScrub] = useState<number | null>(null);

  const track = tracks[index % tracks.length];
  const open = pinned || hovered;

  useEffect(() => {
    const el = chipRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setChip({ w: Math.round(el.offsetWidth), h: Math.round(el.offsetHeight) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
  }, []);

  // Simulated playback clock; it also handles the end of a track.
  const posRef = useRef(0);
  const endRef = useRef({ duration: track.durationMs, autoAdvance, count: tracks.length });
  useEffect(() => {
    endRef.current = { duration: track.durationMs, autoAdvance, count: tracks.length };
  }, [track.durationMs, autoAdvance, tracks.length]);

  const setPos = (v: number) => {
    posRef.current = v;
    setPosition(v);
  };

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      posRef.current += now - last;
      last = now;
      const { duration, autoAdvance: advance, count } = endRef.current;
      if (posRef.current >= duration) {
        if (advance && count > 1) {
          posRef.current = 0;
          setIndex((i) => (i + 1) % count);
        } else {
          posRef.current = duration;
          setPosition(duration);
          setPlaying(false);
          return;
        }
      }
      setPosition(posRef.current);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const setHovered = useCallback((next: boolean) => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setHoveredState(next);
    if (next) {
      setGooey(true);
      return;
    }
    closeTimer.current = window.setTimeout(() => setGooey(false), 520);
  }, []);

  const togglePlay = () => {
    if (!playing && position >= track.durationMs) setPos(0);
    setPlaying((p) => !p);
  };

  const seekTo = (ratio: number) => {
    const r = Math.min(1, Math.max(0, ratio));
    setPos(r * track.durationMs);
  };

  const ratioAt = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  };

  const progress = scrub ?? Math.min(1, position / track.durationMs);
  const shownPosition = scrub != null ? scrub * track.durationMs : Math.min(position, track.durationMs);

  const label = `${playing ? "now playing" : "last played"} — ${track.title}, ${track.artists}`;

  // Geometry of the goo layer, right-aligned with the chip.
  const layerW = CARD_W + GUTTER * 2;
  const layerH = CARD_H + GAP + chip.h + GUTTER;
  const chipLeft = layerW - GUTTER - chip.w;
  const restX = Math.round(chipLeft + chip.w / 2 - DROP / 2);
  const restY = Math.round(layerH - chip.h / 2 - DROP / 2);
  const openX = layerW - GUTTER - CARD_W;
  const openY = layerH - chip.h - GAP - CARD_H;

  const blob: React.CSSProperties = open
    ? { width: CARD_W, height: CARD_H, borderRadius: 18, transform: `translate3d(${openX}px, ${openY}px, 0) scale(1)`, transition: LIQUID }
    : { width: DROP, height: DROP, borderRadius: DROP, transform: `translate3d(${restX}px, ${restY}px, 0) scale(0)`, transition: LIQUID };

  const tab = open ? 0 : -1;

  return (
    <div
      className={cn("group/mp relative inline-flex justify-end", className)}
      onMouseEnter={pinned ? undefined : () => setHovered(true)}
      onMouseLeave={pinned ? undefined : () => setHovered(false)}
      onFocus={pinned ? undefined : () => setHovered(true)}
      onBlur={
        pinned
          ? undefined
          : (e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovered(false);
            }
      }
    >
      <svg aria-hidden="true" className="sr-only h-0 w-0" focusable="false">
        <defs>
          <filter id={filterId} x="-80%" y="-80%" width="260%" height="260%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8" result="goo" />
          </filter>
        </defs>
      </svg>

      <div
        className="pointer-events-none absolute bottom-0 z-0 overflow-visible"
        style={{ width: layerW, height: layerH, right: -GUTTER }}
        aria-hidden={!open}
      >
        {/* Silhouette: chip + blob fused by the goo filter while the card moves. */}
        <div
          className="absolute inset-0 motion-reduce:!filter-none"
          style={gooey && !pinned ? { filter: `url(#${filterId})` } : undefined}
        >
          <div
            className="absolute rounded-full bg-zinc-200 transition-colors duration-300 dark:bg-zinc-800"
            style={{ width: chip.w, height: chip.h, left: chipLeft, top: layerH - chip.h }}
          />
          <div
            className="absolute origin-top-left bg-zinc-200 motion-reduce:!transition-none dark:bg-zinc-800"
            style={blob}
          />
        </div>

        {/* Sharp card on top of the silhouette. */}
        <div
          className={cn(
            "absolute origin-top-left overflow-hidden bg-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),inset_0_-1px_0_rgba(0,0,0,0.05),0_18px_36px_-18px_rgba(0,0,0,0.3)] motion-reduce:!transition-none dark:bg-zinc-800 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),inset_0_-1px_0_rgba(0,0,0,0.4),0_18px_40px_-16px_rgba(0,0,0,0.7)]",
            open && "pointer-events-auto"
          )}
          style={blob}
        >
          <div
            className={cn(
              "absolute left-1.5 top-1.5 flex flex-col transition-opacity duration-300",
              open ? "opacity-100 delay-100" : "opacity-0"
            )}
            style={{ width: CARD_W - 12, height: CARD_H - 12 }}
          >
            {/* Cover with the track over a fade. */}
            <div className="relative h-[150px] shrink-0 overflow-hidden rounded-[13px] bg-zinc-300 dark:bg-zinc-700">
              <Cover track={track} playing={playing} grainId={`${filterId}-grain`} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div key={index} className="mp-rise absolute inset-x-3 bottom-2.5 min-w-0 text-white">
                <p className="truncate text-sm font-medium tracking-tight">{track.title}</p>
                <p className="truncate text-xs tracking-tight text-white/75">{track.artists}</p>
              </div>
            </div>

            <div className="flex flex-1 items-center gap-2 px-1 pt-1.5">
              <button
                type="button"
                onClick={togglePlay}
                tabIndex={tab}
                aria-label={playing ? "Pause" : "Play"}
                className="relative inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_2px_6px_-2px_rgba(0,0,0,0.35)] outline-none transition-transform duration-300 hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-zinc-400"
                style={{ backgroundColor: accent }}
              >
                {playing && (
                  <span
                    aria-hidden="true"
                    className="mp-pulse absolute inset-0 rounded-full motion-reduce:hidden"
                    style={{ backgroundColor: accent }}
                  />
                )}
                <span className="relative">
                  <PlayPauseIcon playing={playing} />
                </span>
              </button>

              <span className="w-8 shrink-0 text-right text-[11px] tabular-nums tracking-tight text-zinc-500 dark:text-zinc-400">
                {formatTime(shownPosition)}
              </span>

              <div
                role="slider"
                tabIndex={tab}
                aria-label="Seek"
                aria-valuemin={0}
                aria-valuemax={Math.round(track.durationMs / 1000)}
                aria-valuenow={Math.round(shownPosition / 1000)}
                aria-valuetext={`${formatTime(shownPosition)} of ${formatTime(track.durationMs)}`}
                className="group/bar relative flex h-5 flex-1 cursor-pointer touch-none items-center outline-none"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setScrub(ratioAt(e));
                }}
                onPointerMove={(e) => {
                  if (scrub != null) setScrub(ratioAt(e));
                }}
                onPointerUp={(e) => {
                  if (scrub == null) return;
                  seekTo(ratioAt(e));
                  setScrub(null);
                }}
                onPointerCancel={() => setScrub(null)}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                  e.preventDefault();
                  const step = 5000 / track.durationMs;
                  seekTo(progress + (e.key === "ArrowRight" ? step : -step));
                }}
              >
                <div className="relative h-1 w-full rounded-full bg-zinc-300 transition-[height] duration-200 group-hover/bar:h-1.5 group-focus-visible/bar:h-1.5 dark:bg-zinc-700">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{ width: `${progress * 100}%`, backgroundColor: accent }}
                  />
                  <div
                    className={cn(
                      "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 shadow-sm transition-opacity duration-200 group-hover/bar:opacity-100 group-focus-visible/bar:opacity-100",
                      scrub != null && "opacity-100"
                    )}
                    style={{ left: `${progress * 100}%` }}
                  />
                </div>
              </div>

              <span className="w-8 shrink-0 text-[11px] tabular-nums tracking-tight text-zinc-500 dark:text-zinc-400">
                {formatTime(track.durationMs)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Keeps hover alive across the gap between chip and card. */}
      <div
        aria-hidden="true"
        className={cn("absolute inset-x-0", open ? "pointer-events-auto" : "pointer-events-none")}
        style={{ bottom: chip.h, height: GAP }}
      />

      <button
        ref={chipRef}
        type="button"
        onClick={pinned ? togglePlay : () => setHovered(!hovered)}
        aria-expanded={open}
        aria-label={pinned ? (playing ? "Pause" : "Play") : undefined}
        className="relative z-10 inline-flex max-w-[320px] cursor-pointer items-center gap-1.5 rounded-full bg-zinc-200 px-2.5 py-1.5 text-xs tracking-tight text-zinc-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:bg-zinc-800 dark:text-zinc-100 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]"
      >
        <span className="shrink-0">{icon ?? <WavesMark color={accent} className="size-4" />}</span>
        <span className="truncate">{label}</span>
      </button>
    </div>
  );
}

const CSS = `
@keyframes mp-rise {
  from { opacity: 0; transform: translateY(6px); filter: blur(3px); }
  to { opacity: 1; transform: none; filter: none; }
}
@keyframes mp-pulse {
  0% { transform: scale(1); opacity: 0.45; }
  100% { transform: scale(1.7); opacity: 0; }
}
.mp-rise { animation: mp-rise 420ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.mp-pulse { animation: mp-pulse 1.6s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
@media (prefers-reduced-motion: reduce) {
  .mp-rise, .mp-pulse { animation: none; }
}
`;

export function MusicPlayerDemo({ compact = false }: { compact?: boolean }) {
  const [trigger, setTrigger] = useState<"hover" | "pinned">("pinned");

  return (
    <div className="flex w-full flex-col items-center gap-4 py-4">
      <style href="compose-music-player" precedence="default">
        {CSS}
      </style>
      {!compact && (
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div className="bevel-well inline-flex items-center gap-0.5 rounded-full p-0.5">
            {(
              [
                { id: "pinned", label: "Pinned" },
                { id: "hover", label: "Hover" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTrigger(opt.id)}
                className={cn(
                  "cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-colors",
                  trigger === opt.id
                    ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
            {trigger === "hover" ? "Hover the chip" : "Press play, drag the bar"}
          </span>
        </div>
      )}
      <div className="flex w-full justify-center pt-[236px]">
        <MusicPlayer trigger={compact ? "pinned" : trigger} />
      </div>
    </div>
  );
}
