"use client";

import { useState, type CSSProperties } from "react";
import SegmentedTabs from "@/components/ui/segmented-tabs";

const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

/* -------------------------------------------------------------------------- */
/* 3D Book                                                                     */
/* -------------------------------------------------------------------------- */

export type BookCover = "blue" | "sage" | "navy" | "clay" | "bone";

/** Plain cloth-bound colourways: flat cover, slightly darker spine, warm pages. */
export const BOOK_COVERS: Record<BookCover, { cover: string; spine: string; ink: string; endpaper: string }> = {
  blue: { cover: "#2f80d1", spine: "#2670bb", ink: "#f4f8ff", endpaper: "#e6eef8" },
  sage: { cover: "#7d8f74", spine: "#6a7b62", ink: "#f3f1e8", endpaper: "#e9e4d3" },
  navy: { cover: "#26344f", spine: "#1d2940", ink: "#e8e2d0", endpaper: "#d9d2bd" },
  clay: { cover: "#b4644a", spine: "#9b543d", ink: "#fbf1e6", endpaper: "#efe0cc" },
  bone: { cover: "#e6dfcf", spine: "#d4ccb9", ink: "#2b2a26", endpaper: "#f4efe2" },
};

const COVER_TABS: readonly { id: BookCover; label: string }[] = [
  { id: "blue", label: "Blue" },
  { id: "sage", label: "Sage" },
  { id: "navy", label: "Navy" },
  { id: "clay", label: "Clay" },
  { id: "bone", label: "Bone" },
];

const face = (style: CSSProperties): CSSProperties => ({ position: "absolute", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", ...style });

/**
 * A real box: front cover (hinged on the spine), back cover, spine, and three
 * page edges with ruled paper. Tilts toward the pointer and opens on click.
 */
export function Book3D({
  cover = "blue",
  title = "The Bevel Handbook",
  author = "ComposeUI",
  width = 160,
  depth = 30,
}: {
  cover?: BookCover;
  title?: string;
  author?: string;
  width?: number;
  depth?: number;
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [open, setOpen] = useState(false);
  const c = BOOK_COVERS[cover];
  const W = width;
  const H = Math.round(width * 1.45);
  const D = depth;
  const inset = 4; // page block sits inside the boards

  // Rest pose turns the fore-edge slightly toward you so the page block shows.
  const restY = open ? -8 : -16;
  const restX = open ? 4 : 3;

  const pages =
    "repeating-linear-gradient(90deg, #f7f3ea 0 1px, #e8e1d1 1px 2px), #f3eee2";
  const pagesV =
    "repeating-linear-gradient(0deg, #f7f3ea 0 1px, #e8e1d1 1px 2px), #f3eee2";

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ perspective: 1200, width: W * 2.3, height: H + 70 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -10, y: ((e.clientX - r.left) / r.width - 0.5) * 22 });
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
    >
      {/* contact shadow */}
      <span
        aria-hidden="true"
        className="absolute rounded-[50%] bg-black/25 blur-xl dark:bg-black/60"
        style={{
          width: open ? W * 1.9 : W * 1.1,
          height: 26,
          bottom: 18,
          transform: `translateX(${open ? 0 : W * 0.06}px)`,
          transition: `width 800ms ${EASE_OUT}, transform 800ms ${EASE_OUT}`,
        }}
      />
      <button
        type="button"
        aria-label={open ? `Close ${title}` : `Open ${title}`}
        aria-pressed={open}
        onClick={() => setOpen((o) => !o)}
        className="relative cursor-pointer outline-none"
        style={{
          width: W,
          height: H,
          transformStyle: "preserve-3d",
          transform: `translateX(${open ? W * 0.5 : 0}px) rotateX(${restX + tilt.x}deg) rotateY(${restY + tilt.y}deg)`,
          transition: `transform 900ms ${SPRING}`,
        }}
      >
        {/* back board */}
        <span style={face({ inset: 0, background: c.cover, borderRadius: "9px 3px 3px 9px", transform: `translateZ(${-D / 2}px) rotateY(180deg)` })} />
        {/* spine */}
        <span
          style={face({
            top: 0,
            height: H,
            left: -D / 2,
            width: D,
            background: `linear-gradient(90deg, ${c.spine}, ${c.cover} 45%, ${c.spine})`,
            transform: "rotateY(-90deg)",
            borderRadius: 3,
          })}
          className="flex items-center justify-center"
        >
          <span
            className="text-[10.5px] font-medium tracking-[0.04em] whitespace-nowrap"
            style={{ color: c.ink, opacity: 0.85, writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            {title}
          </span>
          <span className="absolute top-3 inset-x-1.5 h-px" style={{ background: c.ink, opacity: 0.35 }} />
          <span className="absolute bottom-3 inset-x-1.5 h-px" style={{ background: c.ink, opacity: 0.35 }} />
        </span>
        {/* fore-edge (right) */}
        <span
          style={face({
            top: inset,
            height: H - inset * 2,
            left: W - inset - (D - 4) / 2,
            width: D - 4,
            background: pages,
            transform: "rotateY(90deg)",
            boxShadow: "inset 0 0 6px rgba(120,100,70,0.25)",
          })}
        />
        {/* top edge */}
        <span
          style={face({
            left: 2,
            width: W - inset - 2,
            top: inset - (D - 4) / 2,
            height: D - 4,
            background: pagesV,
            transform: "rotateX(90deg)",
          })}
        />
        {/* bottom edge */}
        <span
          style={face({
            left: 2,
            width: W - inset - 2,
            top: H - inset - (D - 4) / 2,
            height: D - 4,
            background: pagesV,
            transform: "rotateX(-90deg)",
          })}
        />
        {/* first page, visible once the cover swings open */}
        <span
          style={face({
            top: inset,
            bottom: inset,
            left: 2,
            right: inset,
            background: `linear-gradient(90deg, rgba(0,0,0,0.12), transparent 14%), #fbf8f1`,
            transform: `translateZ(${D / 2 - 4}px)`,
            borderRadius: "1px 3px 3px 1px",
            // Only exists while the cover is (or is becoming) open, so it can never
            // poke through the closed board in browsers with loose 3D sorting.
            visibility: open ? "visible" : "hidden",
            transition: `visibility 0s linear ${open ? 0 : 900}ms`,
          })}
          className="flex flex-col justify-between p-4 text-left text-zinc-700"
        >
          <span className="text-[13px] leading-tight font-semibold tracking-[-0.01em] text-zinc-800">Chapter one</span>
          <span className="space-y-[7px]" aria-hidden="true">
            {[96, 100, 88, 100, 72, 94, 100, 64].map((w, i) => (
              <span
                key={i}
                className="block h-[2.5px] rounded-full bg-zinc-300"
                style={{ width: `${w}%`, opacity: open ? 1 : 0, transform: `translateX(${open ? 0 : -6}px)`, transition: `opacity 300ms ease ${500 + i * 45}ms, transform 500ms ${EASE_OUT} ${500 + i * 45}ms` }}
              />
            ))}
          </span>
          <span className="font-mono text-[9px] text-zinc-400">1</span>
        </span>
        {/* front board, hinged on the spine */}
        <span
          className="absolute inset-0"
          style={{
            transformStyle: "preserve-3d",
            transformOrigin: "left center",
            transform: `translateZ(${D / 2}px) rotateY(${open ? -168 : 0}deg)`,
            // No overshoot when closing: a spring would swing the board through the pages.
            transition: `transform ${open ? 1000 : 850}ms ${EASE_OUT}`,
          }}
        >
          {/* outside: flat cloth board, linen weave, hinge groove, title top-left */}
          <span
            style={face({ inset: 0, background: c.cover, borderRadius: "3px 9px 9px 3px", color: c.ink, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)" })}
            className="flex flex-col justify-between overflow-hidden p-4 pl-6 text-left"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, rgba(255,255,255,0.045) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(0,0,0,0.05) 0 1px, transparent 1px 3px)",
              }}
            />
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[9px]" style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.18), rgba(0,0,0,0.04))" }} />
            <span aria-hidden="true" className="absolute inset-y-0 left-[9px] w-px" style={{ background: "rgba(255,255,255,0.18)" }} />
            <span aria-hidden="true" className="absolute inset-y-0 left-[12px] w-[2px]" style={{ background: "rgba(0,0,0,0.12)" }} />
            <span aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(120deg, rgba(255,255,255,0.08), transparent 45%, rgba(0,0,0,0.10))" }} />
            <span className="relative block text-[19px] leading-[1.12] font-medium tracking-[-0.015em]" style={{ textShadow: "0 1px 0 rgba(0,0,0,0.12)" }}>
              {title}
            </span>
            <span className="relative text-[10px] font-medium tracking-[0.02em] opacity-70">{author}</span>
          </span>
          {/* inside (endpaper) */}
          <span
            style={face({ inset: 0, background: c.endpaper, borderRadius: "9px 3px 3px 9px", transform: "rotateY(180deg)" })}
            className="flex items-end justify-center p-4"
          >
            <span className="text-[9px] tracking-[0.18em] text-zinc-500 uppercase">ex libris</span>
          </span>
        </span>
      </button>
    </div>
  );
}

export function Book3DDemo({ compact = false }: { compact?: boolean }) {
  const [cover, setCover] = useState<BookCover>("blue");
  return (
    <div className="flex w-full flex-col items-center gap-2">
      {!compact && <SegmentedTabs options={COVER_TABS} value={cover} onChange={setCover} ariaLabel="Book cover" />}
      <Book3D cover={cover} width={compact ? 120 : 150} />
      {!compact && <span className="text-[11px] text-zinc-500">Move to tilt · click to open</span>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Bookshelf                                                                   */
/* -------------------------------------------------------------------------- */

interface ShelfBook {
  title: string;
  author: string;
  year: number;
  pages: number;
  rating: number;
  color: string;
  ink: string;
  w: number;
  h: number;
  style: "bands" | "plain" | "label" | "dots" | "split";
}

const SHELF: readonly ShelfBook[] = [
  { title: "Quiet Interfaces", author: "R. Hale", year: 2019, pages: 212, rating: 4, color: "#2f3e46", ink: "#e9e5d6", w: 30, h: 178, style: "bands" },
  { title: "On Motion", author: "M. Ito", year: 2021, pages: 148, rating: 5, color: "#c96f53", ink: "#fff4e8", w: 24, h: 160, style: "plain" },
  { title: "The Grid Book", author: "J. Bakker", year: 2016, pages: 320, rating: 4, color: "#e7dfcc", ink: "#26241f", w: 38, h: 192, style: "label" },
  { title: "Springs", author: "A. Novak", year: 2022, pages: 96, rating: 3, color: "#6b7f5e", ink: "#f2f0e4", w: 20, h: 150, style: "dots" },
  { title: "Type & Tone", author: "S. Okafor", year: 2018, pages: 264, rating: 5, color: "#1f2a44", ink: "#e6c98a", w: 34, h: 186, style: "split" },
  { title: "Small Details", author: "L. Ferreira", year: 2020, pages: 180, rating: 4, color: "#a3483c", ink: "#f6e7d8", w: 26, h: 170, style: "bands" },
  { title: "Color Notes", author: "K. Sato", year: 2017, pages: 140, rating: 4, color: "#d9a441", ink: "#2c2414", w: 22, h: 158, style: "plain" },
  { title: "Systems", author: "E. Lind", year: 2023, pages: 412, rating: 5, color: "#4a4e69", ink: "#ecebf3", w: 42, h: 196, style: "label" },
];

function Spine({ b }: { b: ShelfBook }) {
  const bandColor = b.ink;
  return (
    <>
      {/* cylindrical shading: matte cloth, light from the left */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-[3px]"
        style={{
          background: `linear-gradient(90deg, rgba(0,0,0,0.28), rgba(255,255,255,0.08) 22%, rgba(255,255,255,0.02) 55%, rgba(0,0,0,0.22))`,
        }}
      />
      <span aria-hidden="true" className="absolute inset-0 rounded-[3px] opacity-25 mix-blend-multiply" style={{ backgroundImage: "var(--bevel-noise)" }} />
      {b.style === "bands" && (
        <>
          <span aria-hidden="true" className="absolute inset-x-0 top-[10px] h-[3px]" style={{ background: bandColor, opacity: 0.7 }} />
          <span aria-hidden="true" className="absolute inset-x-0 top-[16px] h-px" style={{ background: bandColor, opacity: 0.5 }} />
          <span aria-hidden="true" className="absolute inset-x-0 bottom-[16px] h-px" style={{ background: bandColor, opacity: 0.5 }} />
          <span aria-hidden="true" className="absolute inset-x-0 bottom-[10px] h-[3px]" style={{ background: bandColor, opacity: 0.7 }} />
        </>
      )}
      {b.style === "label" && (
        <span aria-hidden="true" className="absolute inset-x-[4px] top-[18px] h-[46px] rounded-[2px]" style={{ background: b.ink, opacity: 0.12, boxShadow: `inset 0 0 0 1px ${b.ink}55` }} />
      )}
      {b.style === "dots" && (
        <span aria-hidden="true" className="absolute inset-x-0 top-3 flex flex-col items-center gap-[3px]">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-[3px] w-[3px] rounded-full" style={{ background: b.ink, opacity: 0.7 }} />
          ))}
        </span>
      )}
      {b.style === "split" && (
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[38%] rounded-b-[3px]" style={{ background: "rgba(0,0,0,0.25)" }} />
      )}
      <span
        className="absolute inset-0 flex items-center justify-center text-[10px] font-medium tracking-[0.03em] whitespace-nowrap"
        style={{ color: b.ink, writingMode: "vertical-rl", transform: "rotate(180deg)" }}
      >
        {b.title}
      </span>
      {/* publisher mark */}
      <span
        aria-hidden="true"
        className="absolute bottom-[24px] left-1/2 h-[7px] w-[7px] -translate-x-1/2 rounded-full border"
        style={{ borderColor: b.ink, opacity: 0.55 }}
      />
      {/* page-top sliver */}
      <span aria-hidden="true" className="absolute inset-x-[3px] -top-[2px] h-[3px] rounded-t-[1px]" style={{ background: "#efe9dc" }} />
    </>
  );
}

function Plant() {
  return (
    <svg viewBox="0 0 70 110" className="plant-sway h-[110px] w-[70px] origin-bottom" aria-hidden="true">
      <path d="M35 68 C30 48 14 42 6 30 C20 30 32 40 35 60" fill="#5f7d4f" />
      <path d="M35 66 C38 44 52 30 64 22 C60 38 48 50 37 62" fill="#6f8f5c" />
      <path d="M35 70 C34 50 36 30 34 10 C42 26 42 48 37 68" fill="#7fa36a" />
      <path d="M35 70 C26 60 16 62 8 56 C18 52 30 56 35 66" fill="#557246" />
      <path d="M17 70 h36 l-4 36 a4 4 0 0 1 -4 4 h-20 a4 4 0 0 1 -4 -4z" fill="#c9b8a0" />
      <path d="M15 66 h40 v6 h-40z" fill="#b5a389" />
      <path d="M21 80 h28" stroke="rgba(0,0,0,0.08)" strokeWidth="2" />
    </svg>
  );
}

function Stars({ n, show, size = "h-3.5 w-3.5" }: { n: number; show: boolean; size?: string }) {
  return (
    <span className="flex gap-0.5" aria-label={`${n} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 16 16"
          className={`${size} ${i < n ? "text-amber-400" : "text-current opacity-30"}`}
          style={{ transform: `scale(${show ? 1 : 0})`, transition: `transform 420ms ${SPRING} ${200 + i * 60}ms` }}
          aria-hidden="true"
        >
          <path fill="currentColor" d="M8 1.6l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.4l-3.8 2 .7-4.3-3.1-3 4.3-.6z" />
        </svg>
      ))}
    </span>
  );
}

/** Front cover shown when a book is turned to face the reader. */
function ShelfCover({ b, show }: { b: ShelfBook; show: boolean }) {
  const reveal = (d: number): CSSProperties => ({
    opacity: show ? 1 : 0,
    transform: `translateY(${show ? 0 : 6}px)`,
    transition: `opacity 260ms ease ${show ? d : 0}ms, transform 520ms ${SPRING} ${show ? d : 0}ms`,
  });
  return (
    <span className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[2px_5px_5px_2px] p-2.5 pl-3.5 text-left" style={{ color: b.ink }}>
      {/* cloth grain, hinge groove and a soft light falloff */}
      <span aria-hidden="true" className="absolute inset-0 opacity-25 mix-blend-multiply" style={{ backgroundImage: "var(--bevel-noise)" }} />
      <span aria-hidden="true" className="absolute inset-y-0 left-[6px] w-[2px]" style={{ background: "rgba(0,0,0,0.18)", boxShadow: "1px 0 0 rgba(255,255,255,0.12)" }} />
      <span aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(115deg, rgba(255,255,255,0.10), transparent 40%, rgba(0,0,0,0.14))" }} />
      <span className="relative font-mono text-[7px] tracking-[0.2em] uppercase opacity-70" style={reveal(380)}>
        {b.year}
      </span>
      <span className="relative">
        <span className="block h-px w-5" style={{ background: b.ink, opacity: 0.5, ...reveal(430) }} />
        <span className="mt-1.5 block text-[13.5px] leading-[1.1] font-semibold tracking-[-0.015em]" style={reveal(470)}>
          {b.title}
        </span>
        <span className="mt-1 block text-[8.5px] opacity-75" style={reveal(520)}>
          {b.author}
        </span>
        <span className="mt-1.5 flex items-center gap-1.5 text-[8px] opacity-80" style={reveal(570)}>
          <Stars n={b.rating} show={show} size="h-2.5 w-2.5" />
          <span className="tabular-nums">{b.pages}p</span>
        </span>
      </span>
    </span>
  );
}

/**
 * A single wooden shelf: books of varied height and thickness with cloth-like
 * spines, a leaning volume, a plant on a small stack and a bookend. Hover lifts
 * a book; click turns it in place to face you with its front cover.
 */
export function Bookshelf() {
  const [hover, setHover] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const sel = picked !== null ? SHELF[picked] : null;

  return (
    <div className="w-full max-w-[560px]">
      <div className="bevel-frame-outer rounded-[20px] p-1">
        <div className="bevel-frame-inner relative overflow-hidden rounded-[16px] px-5 pt-8">
          {/* back wall light */}
          <span aria-hidden="true" className="pointer-events-none absolute -top-16 left-1/3 h-48 w-72 rounded-full bg-white/60 blur-3xl dark:bg-white/[0.04]" />

          <div
            className="relative flex items-end gap-[3px]"
            style={{ perspective: 900 }}
            role="listbox"
            aria-label="Bookshelf"
            onPointerLeave={() => setHover(null)}
          >
            {/* bookend */}
            <span aria-hidden="true" className="relative mr-1 h-[86px] w-[12px] shrink-0 rounded-t-[3px] bg-gradient-to-r from-zinc-500 to-zinc-400 shadow-[inset_-1px_0_0_rgba(255,255,255,0.25)] dark:from-zinc-700 dark:to-zinc-600">
              <span className="absolute -right-[10px] bottom-0 h-[5px] w-[22px] rounded-r-[2px] bg-zinc-500 dark:bg-zinc-700" />
            </span>

            {SHELF.map((b, i) => {
              const isPicked = picked === i;
              const isHover = hover === i && !isPicked;
              const near = hover !== null && picked === null ? Math.abs(hover - i) : 99;
              const lift = isPicked ? 4 : isHover ? 12 : near === 1 ? 3 : 0;
              const cw = Math.round(b.h * 0.68); // cover width
              return (
                <button
                  key={b.title}
                  type="button"
                  role="option"
                  aria-selected={isPicked}
                  aria-label={`${b.title} by ${b.author}, ${b.year}, ${b.pages} pages, rated ${b.rating} of 5`}
                  onPointerEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onClick={() => setPicked(isPicked ? null : i)}
                  className="shelf-book relative shrink-0 cursor-pointer rounded-[3px] outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/40 dark:focus-visible:ring-white/40"
                  style={{
                    width: isPicked ? cw : b.w,
                    height: b.h,
                    animationDelay: `${i * 70}ms`,
                    transform: `translateY(${-lift}px) rotate(${isHover ? -1.2 : 0}deg)`,
                    zIndex: isPicked ? 5 : isHover ? 4 : 1,
                    transition: `width ${isPicked ? 640 : 540}ms ${isPicked ? SPRING : EASE_OUT}, transform 520ms ${SPRING}`,
                  }}
                >
                  {/* the book as a box: spine faces out, the cover sits 90° round the corner */}
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2"
                    style={{
                      width: 0,
                      height: b.h,
                      transformStyle: "preserve-3d",
                      transform: `rotateY(${isPicked ? -90 : 0}deg)`,
                      // Avoid overshoot when closing so the page-block face never swings past 0deg and leaks.
                      transition: `transform ${isPicked ? 760 : 620}ms ${isPicked ? SPRING : EASE_OUT}`,
                    }}
                  >
                    <span
                      style={face({
                        top: 0,
                        left: -b.w / 2,
                        width: b.w,
                        height: b.h,
                        background: b.color,
                        borderRadius: 3,
                        transform: `translateZ(${cw / 2}px)`,
                        boxShadow: isHover ? "0 16px 18px -12px rgba(0,0,0,0.45)" : "0 2px 2px -1px rgba(0,0,0,0.25)",
                        transition: "box-shadow 400ms ease",
                      })}
                    >
                      <Spine b={b} />
                    </span>
                    <span
                      style={face({
                        top: 0,
                        left: -cw / 2,
                        width: cw,
                        height: b.h,
                        background: b.color,
                        borderRadius: "2px 5px 5px 2px",
                        transform: `rotateY(90deg) translateZ(${b.w / 2}px)`,
                        boxShadow: "0 22px 26px -16px rgba(0,0,0,0.55)",
                      })}
                    >
                      <ShelfCover b={b} show={isPicked} />
                    </span>
                    {/* page block, seen on the fore-edge mid-turn */}
                    <span
                      style={face({
                        top: 3,
                        left: -cw / 2 + 2,
                        width: cw - 4,
                        height: b.h - 6,
                        background: "repeating-linear-gradient(90deg, #f7f3ea 0 1px, #e8e1d1 1px 2px), #f3eee2",
                        transform: `rotateY(-90deg) translateZ(${b.w / 2 - 1}px)`,
                        opacity: isPicked ? 1 : 0,
                        transition: `opacity ${isPicked ? 120 : 220}ms ease`,
                      })}
                    />
                  </span>
                </button>
              );
            })}

            {/* leaning book */}
            <span
              aria-hidden="true"
              className="relative ml-[2px] h-[168px] w-[24px] shrink-0 origin-bottom-left rounded-[3px]"
              style={{ background: "#8a6f5a", transform: "rotate(-9deg) translateX(12px)", boxShadow: "-4px 6px 10px -6px rgba(0,0,0,0.5)" }}
            >
              <span className="absolute inset-0 rounded-[3px]" style={{ background: "linear-gradient(90deg, rgba(0,0,0,0.25), rgba(255,255,255,0.08) 25%, rgba(0,0,0,0.2))" }} />
              <span className="absolute inset-x-0 top-[12px] h-[2px] bg-[#e9dccb]/60" />
            </span>

            {/* plant sitting on a small horizontal stack */}
            <span className="ml-auto flex shrink-0 flex-col items-center" aria-hidden="true">
              <Plant />
              <span className="h-[12px] w-[78px] rounded-[2px] bg-[#c4b49a] shadow-[inset_0_-2px_0_rgba(0,0,0,0.12)]" />
              <span className="h-[15px] w-[88px] -translate-x-1 rounded-[2px] bg-[#3d4a5c] shadow-[inset_0_-2px_0_rgba(0,0,0,0.2)]" />
            </span>
          </div>

          {/* the plank */}
          <div aria-hidden="true" className="relative -mx-5">
            <div
              className="h-[16px] border-t border-[#e7cfa8]/60"
              style={{
                background:
                  "repeating-linear-gradient(91deg, rgba(0,0,0,0.05) 0 2px, transparent 2px 9px), repeating-linear-gradient(89.4deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 23px), linear-gradient(180deg, #c89b67, #a97a49)",
              }}
            />
            <div className="h-[10px] bg-gradient-to-b from-[#8c6239] to-[#6e4a29]" />
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] text-zinc-500" aria-live="polite">
        {sel ? (
          <span key={sel.title} className="swap-word inline-block">
            {sel.title} · click again to put it back
          </span>
        ) : (
          "Hover to lift · click to turn a book around"
        )}
      </p>
    </div>
  );
}
