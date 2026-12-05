"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface GeniePhoto {
  id: string;
  src: string;
  title: string;
  location: string;
  meta: string;
  fallback: readonly [string, string];
}

export const DEFAULT_GENIE_PHOTOS: readonly GeniePhoto[] = [
  {
    id: "alpine",
    src: "/photos/sebastian-schuster-qT5bUfsDLlU.webp",
    title: "Alpine Monolith",
    location: "Seceda · Dolomites",
    meta: "28mm · f/4.0 · 4:3",
    fallback: ["#1e293b", "#64748b"],
  },
  {
    id: "harbor",
    src: "/photos/wenhao-ruan-dKZoz23ftsY.webp",
    title: "Neon Confluence",
    location: "Chongqing · Night",
    meta: "35mm · f/1.8 · 4:3",
    fallback: ["#0f172a", "#312e81"],
  },
  {
    id: "glacier",
    src: "/photos/zongnan-bao-ixwL75KmH8o.webp",
    title: "Glacial Ridge",
    location: "Highlands · Iceland",
    meta: "50mm · f/5.6 · 4:3",
    fallback: ["#164e63", "#0f172a"],
  },
  {
    id: "boulevard",
    src: "/photos/georgi-kalaydzhiev-J3svhA-UmcM.webp",
    title: "Amber Rain",
    location: "Vitosha · Dusk",
    meta: "40mm · f/2.0 · 4:3",
    fallback: ["#431407", "#1c1917"],
  },
  {
    id: "canopy",
    src: "/photos/guanghao-zhang-QNN8GbNt8Js.webp",
    title: "Autumn Ravine",
    location: "Arashiyama · Kyoto",
    meta: "24mm · f/2.8 · 4:3",
    fallback: ["#7c2d12", "#27272a"],
  },
];

interface BoxRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
}

interface GenieFlight {
  key: number;
  photoIdx: number;
  mode: "open" | "close";
  startTime: number;
  duration: number;
  hero: BoxRect;
  thumb: BoxRect;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(0.0001, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function hermite(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function createFallbackCanvas(colors: readonly [string, string]): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = 320;
  c.height = 240;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 320, 240);
    g.addColorStop(0, colors[0]);
    g.addColorStop(1, colors[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 320, 240);
  }
  return c;
}

function measureRelRect(el: HTMLElement, rootRect: DOMRect): BoxRect {
  const r = el.getBoundingClientRect();
  const left = r.left - rootRect.left;
  const top = r.top - rootRect.top;
  return {
    left,
    right: left + r.width,
    top,
    bottom: top + r.height,
    width: r.width,
    height: r.height,
  };
}

/**
 * Draws a single macOS Aqua Genie warped frame between `hero` (p = 1) and `thumb` (p = 0)
 * using 84 horizontal scanline strips with C1 Hermite S-curve funnel walls.
 */
function drawGenieFlight(
  ctx: CanvasRenderingContext2D,
  source: HTMLImageElement | HTMLCanvasElement,
  hero: BoxRect,
  thumb: BoxRect,
  p: number
) {
  const sw = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
  const sh = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
  if (sw <= 0 || sh <= 0) return;

  // Match 4:3 object-cover crop so canvas and DOM <img> align seamlessly at p = 0 and p = 1.
  const targetAspect = 4 / 3;
  let cropW = sw;
  let cropH = sh;
  let cropX = 0;
  let cropY = 0;
  if (sw / sh > targetAspect) {
    cropW = sh * targetAspect;
    cropX = (sw - cropW) * 0.5;
  } else {
    cropH = sw / targetAspect;
    cropY = (sh - cropH) * 0.5;
  }

  // u = 0 => full 4:3 hero stage; u = 1 => docked inside small bottom thumbnail.
  const u = clamp01(1 - p);

  // At settled full hero frame (p >= 0.998), draw a single crisp rounded quad matching the DOM <img>
  if (u <= 0.002) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(hero.left, hero.top, hero.width, hero.height, 12);
    ctx.clip();
    ctx.drawImage(
      source,
      cropX,
      cropY,
      cropW,
      cropH,
      hero.left,
      hero.top,
      hero.width,
      hero.height
    );
    ctx.restore();
    return;
  }

  // Staggered macOS Genie phases:
  // 1) Pinch forms the hourglass S-funnel first (0 -> 0.44)
  // 2) Bottom edge reaches the dock early (0 -> 0.36) while top edge slides down through the funnel (0.18 -> 1.0)
  const pinch = smoothstep(0, 0.44, u);
  const bottomReach = smoothstep(0, 0.36, u);
  const topSlide = smoothstep(0.18, 1.0, u);

  const imgTop = lerp(hero.top, thumb.top, topSlide);
  const imgBottom = lerp(hero.bottom, thumb.bottom, bottomReach);
  const totalH = Math.max(1, imgBottom - imgTop);
  const funnelSpan = Math.max(1, thumb.top - hero.top);
  const cornerRadius = lerp(12, 7, u);

  const strips = 84;

  for (let i = 0; i < strips; i++) {
    const v0 = i / strips;
    const v1 = (i + 1) / strips;

    const y0 = imgTop + v0 * totalH;
    const y1 = imgTop + v1 * totalH;
    const ym = (y0 + y1) * 0.5;

    // Normalized vertical travel down the S-funnel from hero.top to thumb.top
    const fy = clamp01((ym - hero.top) / funnelSpan);
    const s = hermite(fy);

    const wallLeft = lerp(hero.left, thumb.left, s);
    const wallRight = lerp(hero.right, thumb.right, s);

    let rowLeft = lerp(hero.left, wallLeft, pinch);
    let rowRight = lerp(hero.right, wallRight, pinch);

    // Rounded-corner inset on top & bottom caps so corners stay smooth throughout flight
    const distFromEdge = Math.min(ym - imgTop, imgBottom - ym);
    if (distFromEdge < cornerRadius && distFromEdge >= 0) {
      const dy = cornerRadius - distFromEdge;
      const inset = cornerRadius - Math.sqrt(Math.max(0, cornerRadius * cornerRadius - dy * dy));
      rowLeft += inset;
      rowRight -= inset;
    }

    const rowW = Math.max(0.5, rowRight - rowLeft);
    // Overlap strip height by 0.9px to prevent subpixel seam lines on Retina canvases
    const drawH = Math.max(1, y1 - y0 + (i < strips - 1 ? 0.9 : 0));

    const sy = cropY + v0 * cropH;
    const sSliceH = Math.max(1, (v1 - v0) * cropH);

    ctx.drawImage(
      source,
      cropX,
      sy,
      cropW,
      sSliceH,
      rowLeft,
      y0,
      rowW,
      drawH
    );

    // Subtle 3D shading inside the pinched neck of the funnel
    const compression = 1 - clamp01(rowW / Math.max(1, hero.width));
    const shadeAlpha = compression * Math.sin(u * Math.PI) * 0.16;
    if (shadeAlpha > 0.005) {
      ctx.fillStyle = `rgba(0, 0, 0, ${shadeAlpha.toFixed(3)})`;
      ctx.fillRect(rowLeft, y0, rowW, drawH);
    }
  }
}

export interface GenieViewerProps {
  photos?: readonly GeniePhoto[];
  initialIndex?: number;
  durationMs?: number;
  compact?: boolean;
}

export function GenieViewer({
  photos = DEFAULT_GENIE_PHOTOS,
  initialIndex = 0,
  durationMs = 640,
  compact = false,
}: GenieViewerProps) {
  const safePhotos = photos.slice(0, 5);
  const [settledIdx, setSettledIdx] = useState<number | null>(
    Math.min(initialIndex, safePhotos.length - 1)
  );
  const [targetIdx, setTargetIdx] = useState<number | null>(
    Math.min(initialIndex, safePhotos.length - 1)
  );
  const [isAnimating, setIsAnimating] = useState(false);
  const [hoveredDockIdx, setHoveredDockIdx] = useState<number | null>(null);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const decodedRef = useRef<Map<number, HTMLImageElement | HTMLCanvasElement>>(
    new Map()
  );
  const flightsRef = useRef<GenieFlight[]>([]);
  const rafRef = useRef<number | null>(null);
  const flightKeyRef = useRef(0);

  /* Preload images + instant gradient fallbacks for zero-latency canvas draws */
  useEffect(() => {
    let cancelled = false;
    safePhotos.forEach((photo, idx) => {
      if (!decodedRef.current.has(idx)) {
        decodedRef.current.set(idx, createFallbackCanvas(photo.fallback));
      }
      const img = new Image();
      img.decoding = "sync";
      img.src = photo.src;
      const commitImg = () => {
        if (!cancelled && img.naturalWidth > 0) {
          decodedRef.current.set(idx, img);
        }
      };
      if (typeof img.decode === "function") {
        img.decode().then(commitImg).catch(commitImg);
      } else {
        img.onload = commitImg;
      }
    });
    return () => {
      cancelled = true;
    };
  }, [safePhotos]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const stepAnimation = useCallback(function loop(now: number) {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = root.clientWidth;
    const ch = root.clientHeight;
    const pw = Math.round(cw * dpr);
    const ph = Math.round(ch * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    const activeFlights: GenieFlight[] = [];

    for (const flight of flightsRef.current) {
      const elapsed = now - flight.startTime;
      if (elapsed < 0) {
        // Delayed overlap flight waiting to launch; keep outgoing/incoming queued
        activeFlights.push(flight);
        continue;
      }

      const rawT = clamp01(elapsed / flight.duration);
      // Quintic-ish ease-in-out so launch & settle feel fluid like macOS CoreAnimation
      const eased =
        rawT < 0.5
          ? 4 * rawT * rawT * rawT
          : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

      const p = flight.mode === "open" ? eased : 1 - eased;
      const imgSource = decodedRef.current.get(flight.photoIdx);
      if (imgSource) {
        drawGenieFlight(ctx, imgSource, flight.hero, flight.thumb, p);
      }

      if (rawT < 1) {
        activeFlights.push(flight);
      }
    }

    flightsRef.current = activeFlights;

    if (activeFlights.length > 0) {
      rafRef.current = window.requestAnimationFrame(loop);
    } else {
      // Keep the final p=1 frame painted on canvas until React commits the pre-decoded DOM <img> underneath
      rafRef.current = null;
      setIsAnimating(false);
    }
  }, []);

  /* Clear & hide the warp canvas two frames AFTER the settled DOM <img> is visible underneath */
  useEffect(() => {
    if (isAnimating) return;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
        canvas.style.visibility = "hidden";
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [isAnimating]);

  const triggerGenie = useCallback(
    (nextIdx: number | null) => {
      if (nextIdx === targetIdx && !isAnimating) return;

      const reduced =
        compact || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const root = rootRef.current;
      const hero = heroRef.current;
      const canvas = canvasRef.current;

      if (reduced || !root || !hero || !canvas) {
        flightsRef.current = [];
        setIsAnimating(false);
        setTargetIdx(nextIdx);
        setSettledIdx(nextIdx);
        return;
      }

      const rootRect = root.getBoundingClientRect();
      const heroBox = measureRelRect(hero, rootRect);
      const now = performance.now();
      const queued: GenieFlight[] = [];

      // If an image is currently shown in the 4:3 stage, genie-suck it back into its own dock thumbnail
      const currentShown = targetIdx;
      if (currentShown !== null && currentShown !== nextIdx) {
        const outThumbEl = thumbRefs.current[currentShown];
        if (outThumbEl) {
          queued.push({
            key: ++flightKeyRef.current,
            photoIdx: currentShown,
            mode: "close",
            startTime: now,
            duration: durationMs * 0.88,
            hero: heroBox,
            thumb: measureRelRect(outThumbEl, rootRect),
          });
        }
      }

      // If summoning a new image, genie-launch it from its dock thumbnail into the 4:3 stage
      if (nextIdx !== null) {
        const inThumbEl = thumbRefs.current[nextIdx];
        if (inThumbEl) {
          const delay = currentShown !== null && currentShown !== nextIdx ? 90 : 0;
          queued.push({
            key: ++flightKeyRef.current,
            photoIdx: nextIdx,
            mode: "open",
            startTime: now + delay,
            duration: durationMs,
            hero: heroBox,
            thumb: measureRelRect(inThumbEl, rootRect),
          });
        }
      }

      flightsRef.current = queued;

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      // Synchronously paint frame 0 onto the canvas BEFORE hiding the DOM <img> so zero gap frame occurs
      canvas.style.visibility = "visible";
      stepAnimation(now);

      setTargetIdx(nextIdx);
      setSettledIdx(nextIdx);
      setIsAnimating(true);
    },
    [compact, durationMs, isAnimating, stepAnimation, targetIdx]
  );

  function handleThumbClick(idx: number) {
    if (targetIdx === idx) {
      // Clicking the active dock item minimizes it via Genie into the dock!
      triggerGenie(null);
    } else {
      triggerGenie(idx);
    }
  }

  function stepAdjacent(delta: -1 | 1) {
    const base = targetIdx ?? 0;
    const next = (base + delta + safePhotos.length) % safePhotos.length;
    triggerGenie(next);
  }

  const showSettledHero = settledIdx !== null && !isAnimating;
  const activeMetaPhoto =
    targetIdx !== null ? safePhotos[targetIdx] : null;

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          stepAdjacent(-1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          stepAdjacent(1);
        } else if (e.key === "Escape" && targetIdx !== null) {
          e.preventDefault();
          triggerGenie(null);
        }
      }}
      aria-label="Genie effect 4:3 image viewer"
      className="relative mx-auto flex w-full max-w-[460px] flex-col items-center gap-3.5 outline-none select-none focus-visible:ring-2 focus-visible:ring-zinc-400/50 focus-visible:ring-offset-4 rounded-[18px]"
    >
      {/* Full-span Warp Overlay Canvas (active only during Genie flights, 0% idle cost) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ visibility: "hidden" }}
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      />

      {/* Concentric Bevel 4:3 Preview Stage */}
      <div className="bevel-frame-outer w-full rounded-[16px] p-1">
        <div
          ref={heroRef}
          className="bevel-well relative aspect-[4/3] w-full overflow-hidden rounded-[12px]"
        >
          {/* Empty / Minimized Dock Well State */}
          {targetIdx === null && !isAnimating && (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
              <span className="bevel-pill rounded-full px-2.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                4:3 Stage Minimized
              </span>
              <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
                Click any of the 5 frames in the dock below to summon
              </p>
            </div>
          )}

          {/* Pre-mounted, GPU-decoded 4:3 Hero Layers (prevents mount/decode flash on settle) */}
          {safePhotos.map((photo, idx) => {
            const isVisible = showSettledHero && settledIdx === idx;
            return (
              <div
                key={photo.id}
                aria-hidden={!isVisible}
                className={cn(
                  "absolute inset-0 h-full w-full",
                  isVisible ? "opacity-100" : "pointer-events-none opacity-0"
                )}
                style={{
                  background: `linear-gradient(135deg, ${photo.fallback[0]}, ${photo.fallback[1]})`,
                }}
              >
                {!brokenUrls[photo.src] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo.src}
                    alt={isVisible ? photo.title : ""}
                    decoding="sync"
                    loading="eager"
                    draggable={false}
                    onError={() =>
                      setBrokenUrls((prev) => ({ ...prev, [photo.src]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
            );
          })}

          {/* Specular Inner Rim */}
          {showSettledHero && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 rounded-[12px] ring-1 ring-white/20 ring-inset"
            />
          )}

          {/* Prev / Next Quick Step Triggers + Bottom Caption */}
          {activeMetaPhoto && (
            <div
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3.5 pt-14 text-white transition-opacity duration-200",
                isAnimating ? "opacity-0" : "opacity-100"
              )}
            >
              <div className="min-w-0 drop-shadow-xs">
                <p className="truncate text-sm font-semibold tracking-tight">
                  {activeMetaPhoto.title}
                </p>
                <p className="truncate font-mono text-[10.5px] text-white/85">
                  {activeMetaPhoto.location} · {activeMetaPhoto.meta}
                </p>
              </div>

              <div className="pointer-events-auto flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => stepAdjacent(-1)}
                  aria-label="Previous image"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/20 backdrop-blur-md transition-colors hover:bg-white/25 active:scale-95"
                >
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                    <path d="M9.5 4 5.5 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => stepAdjacent(1)}
                  aria-label="Next image"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/20 backdrop-blur-md transition-colors hover:bg-white/25 active:scale-95"
                >
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
                    <path d="m6.5 4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom 5-Thumbnail macOS-Style Tactile Dock */}
      <div
        role="toolbar"
        aria-label="Image dock"
        onMouseLeave={() => setHoveredDockIdx(null)}
        className="bevel-surface inline-flex items-end gap-2 rounded-[14px] px-2.5 pt-2 pb-2.5"
      >
        {safePhotos.map((photo, idx) => {
          const isCurrent = targetIdx === idx;
          const dist =
            hoveredDockIdx === null ? 99 : Math.abs(hoveredDockIdx - idx);
          const dockLift =
            compact
              ? ""
              : dist === 0
                ? "-translate-y-1.5 scale-[1.09]"
                : dist === 1
                  ? "-translate-y-0.5 scale-[1.03]"
                  : "scale-100";

          return (
            <div key={photo.id} className="relative flex flex-col items-center">
              <button
                ref={(el) => {
                  thumbRefs.current[idx] = el;
                }}
                type="button"
                onMouseEnter={() => setHoveredDockIdx(idx)}
                onFocus={() => setHoveredDockIdx(idx)}
                onBlur={() => setHoveredDockIdx(null)}
                onClick={() => handleThumbClick(idx)}
                aria-label={`${isCurrent ? "Minimize" : "Preview"} ${photo.title}`}
                aria-pressed={isCurrent}
                style={{
                  background: `linear-gradient(135deg, ${photo.fallback[0]}, ${photo.fallback[1]})`,
                }}
                className={cn(
                  "relative aspect-[4/3] w-13 cursor-pointer overflow-hidden rounded-[7px] shadow-xs transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] sm:w-14 motion-reduce:transition-none",
                  dockLift,
                  isCurrent
                    ? "ring-2 ring-zinc-900 dark:ring-zinc-100"
                    : "opacity-85 ring-1 ring-black/15 hover:opacity-100 dark:ring-white/15"
                )}
              >
                {!brokenUrls[photo.src] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo.src}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    onError={() =>
                      setBrokenUrls((prev) => ({ ...prev, [photo.src]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[7px] ring-1 ring-white/25 ring-inset"
                />
              </button>

              {/* macOS Dock Active Dot Indicator */}
              <span
                aria-hidden="true"
                className={cn(
                  "mt-1 h-1 w-1 rounded-full transition-all duration-200",
                  isCurrent
                    ? "scale-100 bg-zinc-900 dark:bg-zinc-100"
                    : "scale-0 bg-transparent"
                )}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function GenieViewerDemo({ compact = false }: { compact?: boolean }) {
  return <GenieViewer compact={compact} />;
}

export default GenieViewer;
