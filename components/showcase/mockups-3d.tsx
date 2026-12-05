"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { AutoFit, EASE_OUT, FloorShadow, Glare, SPRING, Slab, TAB_SCROLLER, usePointerTilt } from "./mockup-kit";

/* -------------------------------------------------------------------------- */
/* Colour helpers                                                              */
/* -------------------------------------------------------------------------- */

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
}

function mix(a: string, b: string, t: number) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

/** Brushed-metal edge: bright through the middle of the band, darker toward the faces. */
function metalEdge(light: string, dark: string) {
  return (t: number): CSSProperties => ({ background: mix(dark, light, 1 - Math.abs(t - 0.55) * 1.7) });
}

function Hint({ children }: { children: ReactNode }) {
  return <span className="text-[11px] text-zinc-500 dark:text-zinc-400">{children}</span>;
}

const GLASS = "#060607";

/* -------------------------------------------------------------------------- */
/* Screen                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * A powered-off display: deep black glass with a faint diagonal reflection.
 * `span` lets two halves of a folding screen share one continuous sheen.
 */
function BlankScreen({ span }: { span?: "l" | "r" }) {
  return (
    <span aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ background: "#040405" }}>
      <span
        className="absolute inset-y-0"
        style={{
          width: span ? "200%" : "100%",
          left: span === "r" ? "-100%" : 0,
          background:
            "linear-gradient(118deg, transparent 34%, rgba(255,255,255,0.05) 46%, rgba(255,255,255,0.015) 52%, transparent 62%), radial-gradient(130% 90% at 15% 0%, #151519 0%, #070709 55%, #030304 100%)",
        }}
      />
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Tablet                                                                      */
/* -------------------------------------------------------------------------- */

export type MetalFinish = "space" | "silver";

const ALU: Record<MetalFinish, { light: string; dark: string; back: string }> = {
  space: { light: "#8b8c91", dark: "#3a3b3f", back: "linear-gradient(150deg, #6b6c71 0%, #4a4b50 55%, #3d3e42 100%)" },
  silver: { light: "#f1f2f3", dark: "#a9abaf", back: "linear-gradient(150deg, #f2f3f4 0%, #d9dadc 55%, #c8c9cc 100%)" },
};

export function TabletMockup({ finish = "space", width = 300 }: { finish?: MetalFinish; width?: number }) {
  const [portrait, setPortrait] = useState(false);
  const { tilt, bind } = usePointerTilt(10, 16);
  const W = width;
  const H = Math.round(W * 0.7);
  const d = Math.max(5, Math.round(W * 0.02));
  const r = Math.round(W * 0.06);
  const a = ALU[finish];

  return (
    <div
      {...bind}
      className="relative flex items-center justify-center"
      style={{ width: W * 1.2, height: portrait ? W * 1.15 : H * 1.4, perspective: 1200, transition: `height 700ms ${EASE_OUT}` }}
    >
      <FloorShadow width={portrait ? H * 0.9 : W * 0.9} bottom={portrait ? W * 0.02 : H * 0.06} />
      <button
        type="button"
        aria-label={portrait ? "Rotate to landscape" : "Rotate to portrait"}
        aria-pressed={portrait}
        onClick={() => setPortrait((p) => !p)}
        className="relative cursor-pointer outline-none"
        style={{
          width: W,
          height: H,
          transformStyle: "preserve-3d",
          transform: `rotateX(${8 + tilt.x}deg) rotateY(${-18 + tilt.y}deg) rotateZ(${portrait ? -90 : 0}deg)`,
          transition: `transform 900ms ${SPRING}`,
        }}
      >
        <Slab
          w={W}
          h={H}
          d={d}
          r={r}
          slices={12}
          bulge={1}
          sliceStyle={metalEdge(a.light, a.dark)}
          frontStyle={{ background: GLASS, boxShadow: `inset 0 0 0 1.5px ${a.dark}` }}
          backStyle={{ background: a.back }}
          front={
            <>
              <div className="absolute inset-[3.4%] overflow-hidden" style={{ borderRadius: r * 0.62 }}>
                <BlankScreen />
              </div>
              <span className="absolute left-1/2 top-[1.3%] size-[5px] -translate-x-1/2 rounded-full" style={{ background: "radial-gradient(circle at 40% 35%, #3a3a52, #050507 70%)" }} />
              <Glare tilt={tilt} strength={0.12} />
            </>
          }
          back={
            <div className="absolute left-[3.5%] top-[5%] aspect-square w-[15%] rounded-[24%]" style={{ background: a.back, boxShadow: "0 1px 3px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.25), inset 0 0 0 1px rgba(0,0,0,0.12)" }}>
              {["16%", "54%"].map((t, i) => (
                <span key={i} className="absolute left-[16%] aspect-square w-[34%] rounded-full" style={{ top: t, background: "radial-gradient(circle at 40% 35%, #4a4a5a 0 15%, #050507 28% 60%, #3f3f46 64%, #141416 100%)" }} />
              ))}
              <span className="absolute right-[18%] top-[22%] aspect-square w-[16%] rounded-full bg-amber-50" />
            </div>
          }
        />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MacBook                                                                     */
/* -------------------------------------------------------------------------- */

export type LaptopFinish = "space" | "silver" | "midnight";

const LAPTOP: Record<LaptopFinish, { light: string; dark: string; deck: string; lid: string }> = {
  space: { light: "#7c7d82", dark: "#35363a", deck: "linear-gradient(180deg, #5d5e63, #46474b)", lid: "linear-gradient(160deg, #6a6b70, #47484c)" },
  silver: { light: "#eceef0", dark: "#a5a7ab", deck: "linear-gradient(180deg, #e7e8ea, #d3d4d7)", lid: "linear-gradient(160deg, #f0f1f2, #cfd0d3)" },
  midnight: { light: "#4b5263", dark: "#1b1f28", deck: "linear-gradient(180deg, #343a48, #262b36)", lid: "linear-gradient(160deg, #3a4050, #232833)" },
};

const KEY_ROW_UNITS: readonly (readonly number[])[] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.1],
  [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.8],
  [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.3],
  [1, 1, 1, 1.25, 5.2, 1.25, 1, 1, 1, 1],
];

export function MacbookMockup({ finish = "space", width = 300, defaultOpen = true }: { finish?: LaptopFinish; width?: number; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const { tilt, bind } = usePointerTilt(6, 16);
  const c = LAPTOP[finish];
  const W = width;
  const D = Math.round(W * 0.68);
  const T = Math.max(6, Math.round(W * 0.028));
  const LT = Math.max(3, Math.round(W * 0.014));
  const R = Math.round(W * 0.035);
  const grille = `radial-gradient(circle, rgba(0,0,0,0.45) 0.6px, transparent 0.9px) 0 0 / 3px 3px`;

  return (
    <div {...bind} className="relative" style={{ width: W * 1.22, height: W * 1.08, perspective: 1200 }}>
      <FloorShadow width={W * 1.05} bottom={W * 0.07} />
      <button
        type="button"
        aria-label={open ? "Close laptop" : "Open laptop"}
        aria-pressed={open}
        onClick={() => setOpen((o) => !o)}
        className="absolute left-1/2 cursor-pointer outline-none"
        style={{
          width: W,
          height: D,
          marginLeft: -W / 2,
          top: W * 1.08 * 0.78 - D / 2,
          transformStyle: "preserve-3d",
          transform: `rotateX(${58 + tilt.x}deg) rotateZ(${-tilt.y}deg)`,
          transition: `transform 500ms ${EASE_OUT}`,
        }}
      >
        <Slab
          w={W}
          h={D}
          d={T}
          r={R}
          slices={7}
          sliceStyle={metalEdge(c.light, c.dark)}
          backStyle={{ background: c.dark }}
          frontStyle={{ background: c.deck, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }}
          front={
            <div className="absolute inset-0">
              <span className="absolute inset-x-[5%] top-0 h-[3.5%] rounded-b-[4px] bg-black/25" />
              {/* speaker grilles */}
              <span className="absolute left-[2.2%] top-[9%] h-[47%] w-[4%] rounded-[2px] opacity-70" style={{ background: grille }} />
              <span className="absolute right-[2.2%] top-[9%] h-[47%] w-[4%] rounded-[2px] opacity-70" style={{ background: grille }} />
              {/* keyboard well */}
              <div className="absolute inset-x-[7.5%] top-[9%] flex h-[47%] flex-col gap-[2.2%] rounded-[3px] bg-black/30 p-[1%]" style={{ boxShadow: "inset 0 1px 2px rgba(0,0,0,0.35)" }}>
                {KEY_ROW_UNITS.map((row, ri) => (
                  <div key={ri} className="flex gap-[0.8%]" style={{ flex: ri === 0 ? 0.6 : 1 }}>
                    {row.map((g, k) => (
                      <span
                        key={k}
                        className="rounded-[1.5px]"
                        style={{
                          flexGrow: g,
                          flexBasis: 0,
                          background: "linear-gradient(180deg, #1c1c1f, #0d0d0f)",
                          boxShadow: open
                            ? "inset 0 1px 0 rgba(255,255,255,0.09), 0 0 3px rgba(255,255,255,0.08)"
                            : "inset 0 1px 0 rgba(255,255,255,0.06)",
                          transition: `box-shadow 600ms ${EASE_OUT} ${open ? 600 + ri * 60 : 0}ms`,
                        }}
                      />
                    ))}
                  </div>
                ))}
              </div>
              {/* trackpad */}
              <span className="absolute left-1/2 top-[61%] h-[32%] w-[40%] -translate-x-1/2 rounded-[5px]" style={{ background: c.deck, boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.12), inset 0 1px 2px rgba(0,0,0,0.12), 0 1px 0 rgba(255,255,255,0.12)" }} />
              <span className="absolute bottom-0 left-1/2 h-[2.5%] w-[13%] -translate-x-1/2 rounded-t-full bg-black/20" />
            </div>
          }
        />
        {/* lid */}
        <div
          className="absolute left-0 top-0"
          style={{
            width: W,
            height: D,
            transformStyle: "preserve-3d",
            transformOrigin: "50% 0",
            transform: `translateZ(${T / 2 + LT / 2 + 0.5}px) rotateX(${open ? 104 : 0}deg)`,
            transition: `transform 1200ms cubic-bezier(0.3, 1.2, 0.5, 1)`,
          }}
        >
          <Slab
            w={W}
            h={D}
            d={LT}
            r={R}
            slices={4}
            backAxis="x"
            sliceStyle={metalEdge(c.light, c.dark)}
            frontStyle={{ background: c.lid, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }}
            front={<Glare tilt={tilt} strength={0.18} />}
            backStyle={{ background: GLASS, boxShadow: `inset 0 0 0 1px ${c.dark}` }}
            back={
              <>
                <div className="absolute inset-x-[2.6%] bottom-[5.5%] top-[2.6%] overflow-hidden rounded-[3px] bg-black">
                  <BlankScreen />
                  <span className="absolute left-1/2 top-0 h-[5%] w-[13%] -translate-x-1/2 rounded-b-[4px]" style={{ background: GLASS }} />
                </div>
                <span className="absolute bottom-[1.6%] left-1/2 h-[2%] w-[16%] -translate-x-1/2 rounded-full bg-white/[0.04]" />
                <Glare tilt={tilt} strength={0.1} />
              </>
            }
          />
        </div>
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Phones                                                                      */
/* -------------------------------------------------------------------------- */

export type IphoneFinish = "blue" | "natural" | "black" | "white" | "desert";
export type GalaxyFinish = "titanium" | "black" | "violet" | "silver";

const IPHONE: Record<IphoneFinish, { light: string; dark: string; back: string; tint: string }> = {
  blue: { light: "#6a7290", dark: "#262b3d", back: "#363c52", tint: "#93c5fd" },
  natural: { light: "#d2ccc2", dark: "#8a857c", back: "#cfc9bf", tint: "#e7e5e4" },
  black: { light: "#5b5b5f", dark: "#1f1f21", back: "#2f2f32", tint: "#a1a1aa" },
  white: { light: "#f2f1ee", dark: "#b6b4ae", back: "#ecebe7", tint: "#f4f4f5" },
  desert: { light: "#dcc4a8", dark: "#9a7f64", back: "#d3bca2", tint: "#fcd9b6" },
};

const GALAXY: Record<GalaxyFinish, { light: string; dark: string; back: string; tint: string }> = {
  titanium: { light: "#a6a8ad", dark: "#55575b", back: "#6e7176", tint: "#cbd5e1" },
  black: { light: "#4a4b4f", dark: "#18191b", back: "#222326", tint: "#a1a1aa" },
  violet: { light: "#c9bcd9", dark: "#7c6f92", back: "#ab9dc0", tint: "#ddd6fe" },
  silver: { light: "#cad4df", dark: "#7c8a9b", back: "#b0bccb", tint: "#dbeafe" },
};

function Lens({ size, style }: { size: number | string; style?: CSSProperties }) {
  return (
    <span
      className="absolute rounded-full"
      style={{
        width: size,
        aspectRatio: "1",
        background:
          "radial-gradient(circle at 38% 32%, rgba(140,150,255,0.55) 0 6%, #0b0b12 14% 46%, #2b2b33 50%, #050507 58%, #3b3b42 72%, #1a1a1d 100%)",
        boxShadow: "0 1px 2px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.08)",
        ...style,
      }}
    />
  );
}

/** iPhone Pro lens: machined ring in the frame colour, black bezel, layered glass with a coated reflection. */
function ProLens({ ring, style }: { ring: { light: string; dark: string }; style?: CSSProperties }) {
  return (
    <span
      className="absolute aspect-square w-[25%] rounded-full"
      style={{
        background: `conic-gradient(from 210deg, ${ring.light}, ${ring.dark} 25%, ${ring.light} 50%, ${ring.dark} 75%, ${ring.light})`,
        boxShadow: "0 2px 4px -1px rgba(0,0,0,0.45), 0 0 0 1px rgba(0,0,0,0.18)",
        ...style,
      }}
    >
      <span className="absolute inset-[9%] rounded-full" style={{ background: "#0a0a0c", boxShadow: "inset 0 1px 2px rgba(0,0,0,0.8)" }}>
        <span
          className="absolute inset-[13%] rounded-full"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, #050508 0 22%, #15151d 30%, #07070a 42%, #202029 52%, #0b0b0f 64%, #18181f 100%)",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)",
          }}
        >
          <span className="absolute left-[28%] top-[24%] h-[18%] w-[18%] rounded-full" style={{ background: "radial-gradient(circle, rgba(150,140,255,0.75), rgba(90,110,255,0) 70%)" }} />
          <span className="absolute right-[26%] bottom-[28%] h-[9%] w-[9%] rounded-full bg-white/25" />
        </span>
      </span>
    </span>
  );
}

function SideKey({ side, top, h, color }: { side: "l" | "r"; top: string; h: string; color: string }) {
  return (
    <span
      aria-hidden="true"
      className="absolute rounded-full"
      style={{ [side === "l" ? "left" : "right"]: -2.2, top, height: h, width: 3, background: color }}
    />
  );
}

function usePhoneFlip() {
  const [flipped, setFlipped] = useState(false);
  const { tilt, bind } = usePointerTilt(10, 20);
  return { flipped, toggle: () => setFlipped((f) => !f), tilt, bind };
}

export function IphoneMockup({ finish = "blue", width = 124 }: { finish?: IphoneFinish; width?: number }) {
  const { flipped, toggle, tilt, bind } = usePhoneFlip();
  const f = IPHONE[finish];
  const W = width;
  const H = Math.round(W * 2.06);
  const d = Math.max(7, Math.round(W * 0.07));
  const r = Math.round(W * 0.2);
  const bulge = 1.6;
  const faceR = Math.round((r - bulge) * 100) / 100;

  return (
    <div {...bind} className="relative flex items-center justify-center" style={{ width: W * 2, height: H + 52, perspective: 1000 }}>
      <FloorShadow width={W} bottom={4} />
      <button
        type="button"
        aria-label={flipped ? "Show front" : "Show back"}
        aria-pressed={flipped}
        onClick={toggle}
        className="relative cursor-pointer outline-none"
        style={{
          width: W,
          height: H,
          transformStyle: "preserve-3d",
          transform: `rotateX(${4 + tilt.x}deg) rotateY(${(flipped ? 180 : 0) - 18 + tilt.y}deg)`,
          transition: `transform 950ms ${SPRING}`,
        }}
      >
        <Slab
          w={W}
          h={H}
          d={d}
          r={r}
          slices={20}
          bulge={bulge}
          sliceStyle={metalEdge(f.light, f.dark)}
          frontStyle={{ background: GLASS, boxShadow: `inset 0 0 0 1.5px ${f.dark}` }}
          backStyle={{ background: `linear-gradient(160deg, ${mix(f.back, "#ffffff", 0.12)}, ${f.back} 50%, ${mix(f.back, "#000000", 0.08)})`, boxShadow: `inset 0 0 0 1.5px ${f.dark}` }}
          front={
            <>
              <div className="absolute inset-[3.6%] overflow-hidden" style={{ borderRadius: r * 0.84 }}>
                <BlankScreen />
                <span className="absolute left-1/2 top-[2.4%] h-[4.6%] w-[33%] -translate-x-1/2 rounded-full bg-black" />
              </div>
              <Glare tilt={tilt} strength={0.16} />
            </>
          }
          back={
            <>
              {/* edge-to-edge camera plateau: same outer radius as the back, so its corners follow the body exactly */}
              <div
                className="absolute inset-x-0 top-0 h-[28%]"
                style={{
                  borderRadius: `${faceR}px ${faceR}px ${Math.round(W * 0.05)}px ${Math.round(W * 0.05)}px`,
                  background: `linear-gradient(180deg, ${mix(f.back, "#ffffff", 0.1)}, ${mix(f.back, "#000000", 0.04)})`,
                  boxShadow: `0 1px 0 ${mix(f.back, "#ffffff", 0.18)}, 0 2px 5px -1px rgba(0,0,0,0.35), inset 0 -1px 0 ${mix(f.back, "#000000", 0.2)}`,
                }}
              >
                {[
                  { l: "6%", t: "7%" },
                  { l: "6%", t: "53%" },
                  { l: "34%", t: "30%" },
                ].map((p, i) => (
                  <ProLens key={i} ring={f} style={{ left: p.l, top: p.t }} />
                ))}
                <span className="absolute right-[9%] top-[12%] aspect-square w-[11%] rounded-full" style={{ background: "radial-gradient(circle at 45% 40%, #fffdf5 0 22%, #efe9da 45%, #c9c2b0 75%, #8d887c 100%)", boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.2), 0 0 0 1.5px rgba(0,0,0,0.12)" }} />
                <span className="absolute right-[14%] top-[52%] size-[2px] rounded-full bg-black/45" />
                <span className="absolute bottom-[12%] right-[9.5%] aspect-square w-[10%] rounded-full" style={{ background: "radial-gradient(circle at 40% 35%, #26262b, #050506 70%)", boxShadow: `0 0 0 1.5px ${mix(f.back, "#000000", 0.25)}, inset 0 1px 1px rgba(255,255,255,0.1)` }} />
              </div>
              {/* soft satin sheen instead of a hard streak */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ borderRadius: faceR, boxShadow: `inset 0 0 0 1.5px ${f.dark}`, background: `linear-gradient(${125 - tilt.y}deg, transparent 35%, rgba(255,255,255,0.06) 55%, transparent 75%)` }}
              />
            </>
          }
        >
          <SideKey side="l" top="19%" h="5%" color={f.dark} />
          <SideKey side="l" top="28%" h="9%" color={f.dark} />
          <SideKey side="l" top="39%" h="9%" color={f.dark} />
          <SideKey side="r" top="30%" h="14%" color={f.dark} />
        </Slab>
      </button>
    </div>
  );
}

export function SamsungMockup({ finish = "titanium", width = 120 }: { finish?: GalaxyFinish; width?: number }) {
  const { flipped, toggle, tilt, bind } = usePhoneFlip();
  const f = GALAXY[finish];
  const W = width;
  const H = Math.round(W * 2.14);
  const d = Math.max(6, Math.round(W * 0.064));
  const r = Math.round(W * 0.1);

  return (
    <div {...bind} className="relative flex items-center justify-center" style={{ width: W * 2, height: H + 52, perspective: 1000 }}>
      <FloorShadow width={W} bottom={4} />
      <button
        type="button"
        aria-label={flipped ? "Show front" : "Show back"}
        aria-pressed={flipped}
        onClick={toggle}
        className="relative cursor-pointer outline-none"
        style={{
          width: W,
          height: H,
          transformStyle: "preserve-3d",
          transform: `rotateX(${4 + tilt.x}deg) rotateY(${(flipped ? 180 : 0) - 18 + tilt.y}deg)`,
          transition: `transform 950ms ${SPRING}`,
        }}
      >
        <Slab
          w={W}
          h={H}
          d={d}
          r={r}
          slices={16}
          bulge={0.7}
          sliceStyle={metalEdge(f.light, f.dark)}
          frontStyle={{ background: GLASS, boxShadow: `inset 0 0 0 1px ${f.dark}` }}
          backStyle={{ background: `linear-gradient(165deg, ${mix(f.back, "#ffffff", 0.16)}, ${f.back} 45%, ${mix(f.back, "#000000", 0.1)})`, boxShadow: `inset 0 0 0 1px ${f.dark}` }}
          front={
            <>
              <div className="absolute inset-[2.6%] overflow-hidden" style={{ borderRadius: r * 0.7 }}>
                <BlankScreen />
                <span className="absolute left-1/2 top-[1.8%] aspect-square w-[6.5%] -translate-x-1/2 rounded-full bg-black" style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }} />
              </div>
              <Glare tilt={tilt} strength={0.16} />
            </>
          }
          back={
            <>
              {["4%", "15%", "26%"].map((t) => (
                <span
                  key={t}
                  className="absolute left-[9%] aspect-square w-[22%] rounded-full"
                  style={{ top: t, background: `linear-gradient(150deg, ${f.light}, ${f.dark})`, boxShadow: "0 1.5px 3px rgba(0,0,0,0.35)" }}
                >
                  <Lens size="78%" style={{ left: "11%", top: "11%" }} />
                </span>
              ))}
              <span className="absolute left-[36%] top-[6%] aspect-square w-[8%] rounded-full" style={{ background: "radial-gradient(circle, #fff7e6, #d6c8a8)" }} />
              <Glare tilt={{ x: tilt.x, y: -tilt.y }} strength={0.14} />
            </>
          }
        >
          <SideKey side="r" top="22%" h="11%" color={f.dark} />
          <SideKey side="r" top="36%" h="6%" color={f.dark} />
        </Slab>
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Dual-screen foldable                                                        */
/* -------------------------------------------------------------------------- */

export type DuoPosture = "closed" | "back" | "peek" | "book" | "flat" | "tent" | "compose";
export type DuoFinish = "white" | "black";

const POSTURES: Record<DuoPosture, { hinge: number; a: number; b: number; c: number; e: number; f: number; ty: number; label: string }> = {
  closed: { hinge: 0, a: 8, b: 62, c: 0, e: 0, f: -0.5, ty: 0, label: "Closed" },
  back: { hinge: 0, a: 8, b: -62, c: 0, e: 0, f: -0.5, ty: 0, label: "Back" },
  peek: { hinge: 34, a: 8, b: -54, c: 0, e: 0, f: -0.44, ty: 0, label: "Peek" },
  book: { hinge: 140, a: 6, b: 0, c: 0, e: 0, f: -0.14, ty: 0, label: "Book" },
  flat: { hinge: 180, a: 12, b: 0, c: 0, e: 0, f: 0, ty: 0, label: "Flat" },
  tent: { hinge: 296, a: -16, b: 22, c: 90, e: 90, f: 0, ty: -0.04, label: "Tent" },
  compose: { hinge: 98, a: -20, b: -18, c: 48, e: 90, f: 0, ty: 0.24, label: "Laptop" },
};

const POSTURE_ORDER = Object.keys(POSTURES) as DuoPosture[];
const POSTURE_TABS = POSTURE_ORDER.map((id) => ({ id, label: POSTURES[id].label }));

const DUO: Record<DuoFinish, { light: string; dark: string; back: string }> = {
  white: { light: "#f1f1f2", dark: "#a2a3a8", back: "linear-gradient(160deg, #fdfdfc, #efefed 50%, #e2e2df)" },
  black: { light: "#6b6c71", dark: "#232326", back: "linear-gradient(160deg, #3a3a3e, #2a2a2d 50%, #1f1f22)" },
};

/** Book-style foldable: one inner display across the fold, a cover screen and a camera bar outside. */
export function DuoMockup({
  width = 120,
  finish = "white",
  posture: controlled,
  defaultPosture = "book",
}: {
  width?: number;
  finish?: DuoFinish;
  posture?: DuoPosture;
  defaultPosture?: DuoPosture;
}) {
  const [internal, setInternal] = useState<DuoPosture>(defaultPosture);
  const posture = controlled ?? internal;
  const { tilt, bind } = usePointerTilt(6, 10);
  const p = POSTURES[posture];
  const c = DUO[finish];
  const W = width;
  const H = Math.round(W * 1.42);
  const d = Math.max(4, Math.round(W * 0.042));
  const R = Math.round(W * 0.16);
  const s = (180 - p.hinge) / 2;
  // Fold around the screen surface (inward) or the back surface (outward) so the halves never gap.
  const pivotZ = s >= 0 ? d / 2 : -d / 2;
  const t = `transform 1000ms cubic-bezier(0.3, 1.15, 0.45, 1), transform-origin 1000ms ${EASE_OUT}`;

  const pane = (side: "l" | "r") => {
    const outer = side === "l" ? "left" : "right";
    const inner = side === "l" ? "right" : "left";
    return (
      <div
        className="absolute top-0"
        style={{
          width: W,
          height: H,
          left: side === "l" ? -W : 0,
          transformStyle: "preserve-3d",
          transformOrigin: `${side === "l" ? "100%" : "0%"} 50% ${pivotZ}px`,
          transform: `rotateY(${side === "l" ? s : -s}deg)`,
          transition: t,
        }}
      >
        <Slab
          w={W}
          h={H}
          d={d}
          r={side === "l" ? `${R}px ${R * 0.22}px ${R * 0.22}px ${R}px` : `${R * 0.22}px ${R}px ${R}px ${R * 0.22}px`}
          slices={10}
          sliceStyle={metalEdge(c.light, c.dark)}
          frontStyle={{ background: "#000" }}
          front={
            <>
              {/* inner display runs edge to edge across the fold */}
              <div
                className="absolute overflow-hidden"
                style={{
                  top: "3.2%",
                  bottom: "3.2%",
                  [outer]: "4.6%",
                  [inner]: 0,
                  borderRadius: side === "l" ? `${R * 0.72}px 0 0 ${R * 0.72}px` : `0 ${R * 0.72}px ${R * 0.72}px 0`,
                }}
              >
                <BlankScreen span={side} />
                <span className="absolute inset-y-0 w-px bg-white/[0.02]" style={{ [inner]: 0 }} />
                {side === "r" && <span className="absolute right-[9%] top-[2.6%] size-[5px] rounded-full bg-black" style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }} />}
              </div>
              <Glare tilt={tilt} strength={0.08} />
            </>
          }
          backStyle={side === "l" ? { background: "#000", boxShadow: `inset 0 0 0 1px ${c.dark}` } : { background: c.back, boxShadow: `inset 0 0 0 1px ${c.dark}` }}
          back={
            side === "l" ? (
              /* cover screen (seen from behind, its outer edge is on the right) */
              <div className="absolute inset-[4.2%] overflow-hidden" style={{ borderRadius: R * 0.72 }}>
                <BlankScreen />
                <span className="absolute right-[7%] top-[3%] flex h-[5.5%] w-[17%] items-center justify-end gap-[12%] rounded-full bg-black px-[3%]" style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)" }}>
                  <span className="aspect-square h-[46%] rounded-full bg-zinc-800" />
                </span>
              </div>
            ) : (
              <>
                {/* camera bar */}
                <div
                  className="absolute left-[7%] top-[4%] flex h-[17%] w-[68%] items-center gap-[5%] rounded-full pl-[3%]"
                  style={{ background: c.back, boxShadow: `0 2px 5px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.5), inset 0 0 0 1px ${mix(c.dark, "#ffffff", 0.3)}` }}
                >
                  {[0, 1].map((i) => (
                    <span key={i} className="relative aspect-square h-[84%] shrink-0 rounded-full" style={{ background: `linear-gradient(150deg, ${c.light}, ${c.dark})`, boxShadow: "0 1.5px 3px rgba(0,0,0,0.3)" }}>
                      <Lens size="80%" style={{ left: "10%", top: "10%" }} />
                    </span>
                  ))}
                  <span className="ml-[3%] flex flex-col items-center gap-[5px]">
                    <span className="h-[3px] w-[7px] rounded-full bg-black/40" />
                    <span className="size-[8px] rounded-full" style={{ background: "radial-gradient(circle, #fff 0 30%, #e8e4da 60%, #b9b4aa)" }} />
                  </span>
                </div>
                <Glare tilt={{ x: tilt.x, y: -tilt.y }} strength={0.12} />
              </>
            )
          }
        >
          <SideKey side={side === "l" ? "l" : "r"} top="18%" h="8%" color={c.dark} />
          {side === "r" && <SideKey side="r" top="30%" h="12%" color={c.dark} />}
        </Slab>
      </div>
    );
  };

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-3">
      {!controlled && (
        <div className={TAB_SCROLLER}>
          <SegmentedTabs options={POSTURE_TABS} value={posture} onChange={setInternal} ariaLabel="Fold posture" />
        </div>
      )}
      <AutoFit>
      <div {...bind} className="relative flex items-center justify-center" style={{ width: W * 2.7, height: H * 1.55, perspective: 1100 }}>
        <FloorShadow width={posture === "flat" ? W * 2.2 : W * 1.3} bottom={6} />
        <button
          type="button"
          aria-label={`Fold posture: ${p.label}. Click for next posture`}
          onClick={() => setInternal(POSTURE_ORDER[(POSTURE_ORDER.indexOf(posture) + 1) % POSTURE_ORDER.length])}
          className="relative cursor-pointer outline-none"
          style={{
            width: 0,
            height: H,
            transformStyle: "preserve-3d",
            transform: `translateY(${p.ty * H}px) rotateX(${p.a + tilt.x}deg) rotateY(${p.b + tilt.y}deg) rotateX(${p.c}deg) rotateZ(${p.e}deg) translateZ(${p.f * W}px)`,
            transition: t,
          }}
        >
          {pane("l")}
          {pane("r")}
        </button>
      </div>
      </AutoFit>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Earbuds case                                                                */
/* -------------------------------------------------------------------------- */

const CASE_FACE =
  "linear-gradient(90deg, rgba(0,0,0,0.05) 0%, transparent 9%, transparent 91%, rgba(0,0,0,0.07) 100%), linear-gradient(180deg, #ffffff 0%, #f6f6f7 38%, #ebebed 78%, #dcdcdf 100%)";

/** One earbud: glossy head, silicone tip pointing toward the center, sensor, stem with metal cap. */
function Earbud({ side, size }: { side: "l" | "r"; size: number }) {
  const S = size; // head diameter
  return (
    <span aria-hidden="true" className="relative block" style={{ width: S * 1.5, height: S * 2.05, transform: side === "r" ? "scaleX(-1)" : undefined }}>
      {/* stem */}
      <span
        className="absolute rounded-[40%/12%]"
        style={{
          left: S * 0.3,
          top: S * 0.62,
          width: S * 0.3,
          height: S * 1.4,
          background: "linear-gradient(90deg, #d8d8da 0%, #ffffff 35%, #f4f4f5 60%, #cfcfd2 100%)",
          boxShadow: "0 4px 8px -4px rgba(0,0,0,0.25)",
        }}
      >
        <span className="absolute inset-x-0 bottom-0 h-[13%] rounded-b-[40%]" style={{ background: "linear-gradient(90deg, #a1a1a6, #e4e4e7 45%, #9a9a9f)" }} />
        <span
          className="absolute inset-x-0 top-[52%] text-center font-light text-zinc-400"
          style={{ fontSize: Math.max(6, S * 0.2), transform: side === "r" ? "scaleX(-1)" : undefined }}
        >
          {side === "l" ? "L" : "R"}
        </span>
      </span>
      {/* head */}
      <span
        className="absolute rounded-[46%_54%_50%_50%/50%_50%_46%_54%]"
        style={{
          left: 0,
          top: 0,
          width: S,
          height: S * 0.92,
          background: "radial-gradient(70% 70% at 35% 28%, #ffffff 0%, #f7f7f8 45%, #e2e2e5 85%, #d4d4d8 100%)",
          boxShadow: "0 6px 12px -6px rgba(0,0,0,0.3), inset -2px -3px 6px rgba(0,0,0,0.06)",
        }}
      >
        <span className="absolute rounded-full bg-zinc-900" style={{ left: S * 0.22, top: S * 0.2, width: S * 0.2, height: S * 0.13, transform: "rotate(-24deg)" }} />
      </span>
      {/* silicone tip, pointing inward */}
      <span
        className="absolute rounded-[50%]"
        style={{
          left: S * 0.46,
          top: S * 0.34,
          width: S * 0.8,
          height: S * 0.74,
          background: "radial-gradient(70% 70% at 40% 30%, #ffffff 0%, #f1f1f3 55%, #d9d9dd 100%)",
          boxShadow: "-3px 4px 8px -3px rgba(0,0,0,0.22)",
        }}
      >
        <span
          className="absolute rounded-[50%]"
          style={{
            left: "30%",
            top: "26%",
            width: "36%",
            height: "50%",
            background: "radial-gradient(circle, #6b6b70 0 1px, #3f3f46 1.5px) 0 0 / 3px 3px, #4b4b52",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.5), 0 0 0 2px #e9e9ec",
          }}
        />
      </span>
    </span>
  );
}

export function AirpodsMockup({ width = 170, defaultOpen = false }: { width?: number; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const { tilt, bind } = usePointerTilt(6, 10);
  const W = width;
  const bodyH = W * 0.6;
  const lidH = W * 0.2;
  const deckH = W * 0.34;
  const bud = Math.round(W * 0.24);
  const rise = Math.round(bud * 1.1);
  const boxH = W * 1.42;
  const bodyTop = boxH - bodyH - W * 0.1;
  const battery = [
    { label: "L", v: 92 },
    { label: "Case", v: 74 },
    { label: "R", v: 88 },
  ];
  const hinge = "cubic-bezier(0.3, 1.2, 0.5, 1)";

  return (
    <div className="flex flex-col items-center gap-2">
      <div {...bind} className="relative" style={{ width: W * 1.3, height: boxH, perspective: 900 }}>
        <button
          type="button"
          aria-label={open ? "Close case" : "Open case"}
          aria-pressed={open}
          onClick={() => setOpen((o) => !o)}
          className="absolute inset-0 cursor-pointer outline-none"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${tilt.x * 0.6}deg) rotateY(${tilt.y * 0.8}deg)`,
            transition: `transform 500ms ${EASE_OUT}`,
          }}
        >
          <span
            aria-hidden="true"
            className="absolute rounded-[50%] bg-black/20 blur-xl dark:bg-black/60"
            style={{ left: "50%", width: W * 0.95, height: 22, top: bodyTop + bodyH - 6, transform: "translateX(-50%)" }}
          />

          {/* open: the cradle deck swings up from the hinge */}
          <span
            aria-hidden="true"
            className="absolute left-1/2"
            style={{
              width: W * 0.94,
              height: deckH,
              top: bodyTop - deckH + 2,
              marginLeft: -W * 0.47,
              borderRadius: `${W * 0.15}px / ${deckH * 0.42}px`,
              background: "linear-gradient(180deg, #ffffff, #f0f0f2)",
              boxShadow: "inset 0 0 0 1.5px #fafafa, inset 0 0 0 2.5px rgba(0,0,0,0.06), 0 -1px 0 rgba(0,0,0,0.04)",
              transformOrigin: "50% 100%",
              transform: open ? "rotateX(0deg)" : "rotateX(88deg)",
              opacity: open ? 1 : 0,
              transition: `transform 650ms ${hinge} ${open ? 180 : 0}ms, opacity 200ms linear ${open ? 180 : 260}ms`,
            }}
          >
            {[0, 1].map((i) => (
              <span
                key={i}
                className="absolute"
                style={{
                  top: "13%",
                  bottom: "13%",
                  width: "42%",
                  left: i === 0 ? "5.5%" : "52.5%",
                  borderRadius: `${W * 0.11}px / ${deckH * 0.3}px`,
                  background: "radial-gradient(80% 70% at 50% 75%, #f7f7f8 0%, #e7e7ea 60%, #d9d9dd 100%)",
                  boxShadow: "inset 0 6px 10px rgba(0,0,0,0.1), inset 0 -2px 3px rgba(255,255,255,0.9)",
                }}
              >
                {/* clip box: open above the hollow, closed at its floor, so the bud rises out of the case */}
                <span className="absolute overflow-hidden" style={{ left: "-30%", right: "-30%", bottom: "8%", top: -rise }}>
                  <span
                    className="absolute left-1/2"
                    style={{
                      top: rise - bud * 0.38,
                      marginLeft: -bud * 0.75,
                      transform: open ? "translateY(0)" : `translateY(${Math.round(bud * 2.4)}px)`,
                      transition: `transform 900ms ${SPRING} ${open ? 520 + i * 110 : 0}ms`,
                    }}
                  >
                    <Earbud side={i === 0 ? "l" : "r"} size={bud} />
                  </span>
                </span>
              </span>
            ))}
          </span>

          {/* hinge plate */}
          <span
            aria-hidden="true"
            className="absolute left-1/2 rounded-[3px]"
            style={{
              width: W * 0.27,
              height: W * 0.05,
              marginLeft: -W * 0.135,
              top: bodyTop - W * 0.035,
              background: "linear-gradient(180deg, #d4d4d8, #b4b4b9 55%, #c9c9cd)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), 0 1px 2px rgba(0,0,0,0.15)",
              opacity: open ? 1 : 0,
              transition: `opacity 250ms linear ${open ? 200 : 150}ms`,
            }}
          />

          {/* body */}
          <span
            aria-hidden="true"
            className="absolute left-1/2"
            style={{
              width: W,
              height: bodyH,
              top: bodyTop,
              marginLeft: -W / 2,
              borderRadius: `${open ? W * 0.05 : 0}px ${open ? W * 0.05 : 0}px ${W * 0.2}px ${W * 0.2}px / ${open ? W * 0.05 : 0}px ${open ? W * 0.05 : 0}px ${bodyH * 0.42}px ${bodyH * 0.42}px`,
              background: CASE_FACE,
              boxShadow: "inset 0 -10px 18px rgba(0,0,0,0.06), 0 18px 28px -16px rgba(0,0,0,0.35)",
              transition: `border-radius 200ms linear ${open ? 120 : 380}ms`,
            }}
          >
            {/* glossy highlight */}
            <span className="absolute inset-x-[8%] top-[10%] h-[30%] rounded-[50%] bg-white/50 blur-md" />
            {/* status light */}
            <span
              className="absolute left-1/2 top-[22%] -translate-x-1/2 rounded-full"
              style={{
                width: W * 0.022,
                height: W * 0.022,
                background: open ? "#4ade80" : "#3f3f46",
                boxShadow: open ? "0 0 6px 2px rgba(74,222,128,0.6)" : "none",
                transition: `all 400ms ${EASE_OUT} ${open ? 350 : 0}ms`,
              }}
            />
          </span>

          {/* closed: lid shell tips back as it opens */}
          <span
            aria-hidden="true"
            className="absolute left-1/2"
            style={{
              width: W,
              height: lidH,
              top: bodyTop - lidH + 1,
              marginLeft: -W / 2,
              borderRadius: `${W * 0.2}px ${W * 0.2}px 0 0 / ${lidH * 0.95}px ${lidH * 0.95}px 0 0`,
              background:
                "linear-gradient(90deg, rgba(0,0,0,0.05) 0%, transparent 9%, transparent 91%, rgba(0,0,0,0.07) 100%), linear-gradient(180deg, #f1f1f2 0%, #ffffff 40%, #ffffff 100%)",
              boxShadow: "inset 0 1px 0 #fff",
              transformOrigin: "50% 100%",
              transform: open ? "rotateX(-88deg)" : "rotateX(0deg)",
              opacity: open ? 0 : 1,
              transition: `transform 380ms ${EASE_OUT} ${open ? 0 : 380}ms, opacity 150ms linear ${open ? 230 : 380}ms`,
            }}
          >
            <span className="absolute inset-x-0 bottom-0 h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(0,0,0,0.045) 8%, rgba(0,0,0,0.045) 92%, transparent)" }} />
          </span>
        </button>
      </div>
      <div className="flex gap-1.5">
        {battery.map((b, i) => (
          <span
            key={b.label}
            className="bevel-pill flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-medium tabular-nums text-zinc-700 dark:text-zinc-200"
            style={{
              opacity: open ? 1 : 0,
              transform: open ? "translateY(0) scale(1)" : "translateY(8px) scale(0.9)",
              transition: `all 600ms ${SPRING} ${open ? 650 + i * 80 : 0}ms`,
            }}
          >
            {b.label}
            <span className="relative h-[6px] w-4 rounded-[2px] border border-current/40">
              <span className="absolute inset-y-[1px] left-[1px] rounded-[1px] bg-emerald-500" style={{ width: `calc(${b.v}% - 2px)` }} />
            </span>
            {b.v}%
          </span>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Demos                                                                       */
/* -------------------------------------------------------------------------- */

function FinishDemo<T extends string>({
  compact,
  options,
  initial,
  hint,
  render,
}: {
  compact?: boolean;
  options: readonly { id: T; label: string }[];
  initial: T;
  hint: string;
  render: (v: T) => ReactNode;
}) {
  const [v, setV] = useState<T>(initial);
  return (
    <div className="flex w-full flex-col items-center gap-2">
      {!compact && (
        <div className={TAB_SCROLLER}>
          <SegmentedTabs options={options} value={v} onChange={setV} ariaLabel="Finish" />
        </div>
      )}
      <AutoFit>{render(v)}</AutoFit>
      {!compact && <Hint>{hint}</Hint>}
    </div>
  );
}

export function TabletMockupDemo({ compact = false }: { compact?: boolean }) {
  return (
    <FinishDemo
      compact={compact}
      options={[{ id: "space", label: "Space Gray" }, { id: "silver", label: "Silver" }] as const}
      initial={"space" as MetalFinish}
      hint="Move to tilt · click to rotate"
      render={(v) => <TabletMockup finish={v} width={compact ? 230 : 290} />}
    />
  );
}

export function MacbookMockupDemo({ compact = false }: { compact?: boolean }) {
  return (
    <FinishDemo
      compact={compact}
      options={[{ id: "space", label: "Space Gray" }, { id: "silver", label: "Silver" }, { id: "midnight", label: "Midnight" }] as const}
      initial={"space" as LaptopFinish}
      hint="Move to tilt · click to open or close"
      render={(v) => <MacbookMockup finish={v} width={compact ? 240 : 300} />}
    />
  );
}

export function IphoneMockupDemo({ compact = false }: { compact?: boolean }) {
  return (
    <FinishDemo
      compact={compact}
      options={[{ id: "blue", label: "Blue" }, { id: "natural", label: "Natural" }, { id: "black", label: "Black" }, { id: "white", label: "White" }, { id: "desert", label: "Desert" }] as const}
      initial={"blue" as IphoneFinish}
      hint="Move to tilt · click to flip"
      render={(v) => <IphoneMockup finish={v} width={compact ? 104 : 124} />}
    />
  );
}

export function SamsungMockupDemo({ compact = false }: { compact?: boolean }) {
  return (
    <FinishDemo
      compact={compact}
      options={[{ id: "titanium", label: "Titanium" }, { id: "black", label: "Black" }, { id: "violet", label: "Violet" }, { id: "silver", label: "Silver" }] as const}
      initial={"titanium" as GalaxyFinish}
      hint="Move to tilt · click to flip"
      render={(v) => <SamsungMockup finish={v} width={compact ? 100 : 120} />}
    />
  );
}

export function DuoMockupDemo({ compact = false }: { compact?: boolean }) {
  if (compact) return <DuoMockup width={96} posture="book" />;
  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-1">
      <DuoMockup width={118} />
      <Hint>Pick a posture or click the device to cycle folds</Hint>
    </div>
  );
}

export function AirpodsMockupDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex w-full flex-col items-center gap-1">
      <AutoFit>
        <AirpodsMockup width={compact ? 150 : 180} defaultOpen={compact} />
      </AutoFit>
      {!compact && <Hint>Click to open the lid</Hint>}
    </div>
  );
}

type ShowcaseDevice = "tablet" | "macbook" | "iphone" | "samsung" | "duo" | "airpods";

const SHOWCASE_TABS: readonly { id: ShowcaseDevice; label: string }[] = [
  { id: "macbook", label: "MacBook" },
  { id: "tablet", label: "Tablet" },
  { id: "iphone", label: "iPhone" },
  { id: "samsung", label: "Samsung" },
  { id: "duo", label: "Duo" },
  { id: "airpods", label: "AirPods" },
];

/** All realistic mockups behind one device switcher. */
export function MockupsShowcase({ initial = "macbook" }: { initial?: ShowcaseDevice }) {
  const [device, setDevice] = useState<ShowcaseDevice>(initial);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className={TAB_SCROLLER}>
        <SegmentedTabs options={SHOWCASE_TABS} value={device} onChange={setDevice} ariaLabel="Device" />
      </div>
      <div key={device} className="flex min-h-[340px] items-center justify-center">
        {device === "tablet" && <TabletMockupDemo />}
        {device === "macbook" && <MacbookMockupDemo />}
        {device === "iphone" && <IphoneMockupDemo />}
        {device === "samsung" && <SamsungMockupDemo />}
        {device === "duo" && <DuoMockupDemo />}
        {device === "airpods" && <AirpodsMockupDemo />}
      </div>
    </div>
  );
}
