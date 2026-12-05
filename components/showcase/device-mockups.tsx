"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { useInView, visibleLoop } from "@/lib/use-in-view";
import {
  AutoFit,
  EASE_OUT,
  FloorShadow,
  MOCKUP_SKIN,
  SPRING,
  Slab,
  VARIANT_TABS,
  usePointerTilt,
  type MockupVariant,
} from "./mockup-kit";

/* -------------------------------------------------------------------------- */
/* Skins                                                                       */
/* -------------------------------------------------------------------------- */

type Tone = "face" | "screen" | "key" | "well" | "line";

function skin(v: MockupVariant, tone: Tone): CSSProperties {
  if (v === "hairline") {
    switch (tone) {
      case "key":
      case "well":
        return { border: "1px solid var(--mk-faint)" };
      case "line":
        return { background: "var(--mk-line)" };
      default:
        return { border: "1px solid var(--mk-line)" };
    }
  }
  switch (tone) {
    case "screen":
      return {
        background: "#0a0a0c",
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)",
      };
    case "key":
      return {
        background: "var(--mk-key)",
        boxShadow: "0 1px 0 rgba(0,0,0,0.22), inset 0 1px 0 var(--mk-hi), inset 0 0 0 0.5px rgba(0,0,0,0.12)",
      };
    case "well":
      return {
        background: "var(--mk-face-2)",
        boxShadow: "inset 0 1px 2px rgba(0,0,0,0.14), inset 0 0 0 1px rgba(0,0,0,0.05)",
      };
    case "line":
      return { background: "rgba(255,255,255,0.85)" };
    default:
      return {
        background: "linear-gradient(160deg, var(--mk-face), var(--mk-face-2))",
        boxShadow: "inset 0 1px 0 var(--mk-hi), inset 0 0 0 1px rgba(0,0,0,0.07)",
      };
  }
}

function slices(v: MockupVariant) {
  return v === "hairline"
    ? { slices: 2, sliceStyle: () => ({ border: "1px solid var(--mk-faint)" }) }
    : {
        sliceStyle: (t: number) => ({
          background: t < 0.5 ? "var(--mk-edge-2)" : "var(--mk-edge)",
        }),
      };
}

function Caption({ children }: { children: ReactNode }) {
  return <span className="text-[11px] text-zinc-500 dark:text-zinc-400">{children}</span>;
}

/* -------------------------------------------------------------------------- */
/* Hairline MacBook                                                            */
/* -------------------------------------------------------------------------- */

const KEY_ROWS: readonly (readonly number[])[] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.1],
  [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.8],
  [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.3],
  [1, 1, 1, 1.25, 5.2, 1.25, 1, 1, 1, 1],
];

const BAR_HEIGHTS = [38, 62, 46, 78, 54, 88, 70] as const;

function LaptopScreen({ v, on }: { v: MockupVariant; on: boolean }) {
  const filled = v === "filled";
  return (
    <div
      className="absolute inset-0 flex flex-col"
      style={{
        opacity: on ? 1 : 0,
        transform: on ? "scale(1)" : "scale(0.96)",
        transition: `opacity 500ms ${EASE_OUT} ${on ? 380 : 0}ms, transform 700ms ${EASE_OUT} ${on ? 380 : 0}ms`,
        background: filled
          ? "radial-gradient(120% 90% at 18% 0%, #52525b 0%, #27272a 45%, #0c0c0e 100%)"
          : undefined,
      }}
    >
      {/* menu bar */}
      <div
        className="flex h-[7%] items-center gap-[3%] px-[4%]"
        style={{ borderBottom: filled ? "none" : "1px solid var(--mk-faint)", background: filled ? "rgba(255,255,255,0.06)" : undefined }}
      >
        {[18, 10, 12, 9].map((w, i) => (
          <span key={i} className="h-[2px] rounded-full" style={{ width: `${w}%`, ...(filled ? { background: "rgba(255,255,255,0.5)" } : { background: "var(--mk-faint)" }) }} />
        ))}
      </div>
      {/* window */}
      <div
        className="relative mx-[7%] mt-[5%] flex flex-1 overflow-hidden rounded-[4px]"
        style={filled ? { background: "rgba(24,24,27,0.92)", boxShadow: "0 10px 24px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08), inset 0 0 0 1px rgba(255,255,255,0.06)" } : { border: "1px solid var(--mk-line)" }}
      >
        <div className="flex w-[26%] flex-col gap-[6%] p-[4%]" style={{ borderRight: filled ? "1px solid rgba(255,255,255,0.06)" : "1px solid var(--mk-faint)" }}>
          <div className="flex gap-[6%]">
            {[0, 1, 2].map((i) => (
              <span key={i} className="aspect-square w-[14%] rounded-full" style={filled ? { background: ["#f87171", "#fbbf24", "#4ade80"][i] } : { border: "1px solid var(--mk-faint)" }} />
            ))}
          </div>
          {[70, 52, 60, 44].map((w, i) => (
            <span key={i} className="h-[2px] rounded-full" style={{ width: `${w}%`, background: filled ? "rgba(255,255,255,0.28)" : "var(--mk-faint)" }} />
          ))}
        </div>
        <div className="flex flex-1 flex-col p-[4%]">
          <span className="h-[3px] w-[40%] rounded-full" style={{ background: filled ? "rgba(255,255,255,0.7)" : "var(--mk-line)" }} />
          <div className="mt-auto flex h-[66%] items-end gap-[5%]">
            {BAR_HEIGHTS.map((h, i) => (
              <span
                key={i}
                className="flex-1 rounded-t-[2px]"
                style={{
                  height: on ? `${h}%` : "4%",
                  transition: `height 800ms ${SPRING} ${on ? 520 + i * 60 : 0}ms`,
                  ...(filled
                    ? { background: i === 5 ? "#fafafa" : "rgba(255,255,255,0.28)" }
                    : { border: "1px solid var(--mk-line)", borderBottom: "none" }),
                }}
              />
            ))}
          </div>
        </div>
      </div>
      {/* dock */}
      <div
        className="mx-auto my-[4%] flex h-[10%] items-center gap-[4%] rounded-[5px] px-[3%]"
        style={filled ? { background: "rgba(255,255,255,0.12)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.12)" } : { border: "1px solid var(--mk-faint)" }}
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className="aspect-square h-[62%] rounded-[3px]"
            style={{
              transform: on ? "translateY(0)" : "translateY(140%)",
              transition: `transform 600ms ${SPRING} ${on ? 700 + i * 50 : 0}ms`,
              ...(filled
                ? { background: ["#e4e4e7", "#a1a1aa", "#71717a", "#d4d4d8", "#52525b", "#f4f4f5"][i] }
                : { border: "1px solid var(--mk-line)" }),
            }}
          />
        ))}
      </div>
    </div>
  );
}

export interface HairlineMacbookProps {
  variant?: MockupVariant;
  width?: number;
  defaultOpen?: boolean;
}

export function HairlineMacbook({ variant = "hairline", width = 240, defaultOpen = true }: HairlineMacbookProps) {
  const [open, setOpen] = useState(defaultOpen);
  const { tilt, bind } = usePointerTilt(6, 16);
  const W = width;
  const D = Math.round(W * 0.68);
  const T = Math.max(5, Math.round(W * 0.03));
  const LT = Math.max(3, Math.round(T * 0.55));
  const v = variant;
  const sl = slices(v);
  let keyIndex = 0;

  return (
    <div
      {...bind}
      className={`relative ${MOCKUP_SKIN}`}
      style={{ width: W * 1.25, height: W * 1.1, perspective: 1100 }}
    >
      <FloorShadow width={W * 1.05} bottom={W * 0.08} opacity={v === "filled" ? 1 : 0.5} />
      <button
        type="button"
        aria-label={open ? "Close laptop lid" : "Open laptop lid"}
        aria-pressed={open}
        onClick={() => setOpen((o) => !o)}
        className="absolute left-1/2 cursor-pointer outline-none"
        style={{
          width: W,
          height: D,
          top: `${W * 1.1 * 0.78 - D / 2}px`,
          marginLeft: -W / 2,
          transformStyle: "preserve-3d",
          transform: `rotateX(${58 + tilt.x}deg) rotateZ(${-tilt.y}deg)`,
          transition: `transform 500ms ${EASE_OUT}`,
        }}
      >
        {/* base */}
        <Slab
          w={W}
          h={D}
          d={T}
          r={Math.round(W * 0.04)}
          {...sl}
          frontStyle={skin(v, "face")}
          backStyle={skin(v, "face")}
          front={
            <div className="absolute inset-0">
              {/* hinge strip */}
              <span className="absolute inset-x-[6%] top-0 h-[4%] rounded-b-[3px]" style={v === "filled" ? { background: "rgba(0,0,0,0.12)" } : { borderBottom: "1px solid var(--mk-faint)", borderLeft: "1px solid var(--mk-faint)", borderRight: "1px solid var(--mk-faint)" }} />
              {/* keyboard */}
              <div className="absolute inset-x-[7%] top-[9%] flex h-[47%] flex-col gap-[2.4%] rounded-[3px] p-[1.2%]" style={v === "filled" ? { background: "rgba(0,0,0,0.08)" } : undefined}>
                {KEY_ROWS.map((row, r) => (
                  <div key={r} className="flex flex-1 gap-[0.9%]" style={r === 0 ? { flex: 0.6 } : undefined}>
                    {row.map((grow, k) => {
                      const i = keyIndex++;
                      return (
                        <span
                          key={k}
                          className="rounded-[1.5px]"
                          style={{
                            flexGrow: grow,
                            flexBasis: 0,
                            opacity: open ? 1 : 0.35,
                            transition: `opacity 400ms ${EASE_OUT} ${open ? 300 + i * 6 : 0}ms`,
                            ...skin(v, "key"),
                          }}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
              {/* trackpad */}
              <span className="absolute left-1/2 top-[61%] h-[31%] w-[38%] -translate-x-1/2 rounded-[4px]" style={skin(v, "well")} />
              {/* front lip */}
              <span className="absolute bottom-[3%] left-1/2 h-[2%] w-[12%] -translate-x-1/2 rounded-full" style={{ background: "var(--mk-faint)" }} />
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
            transform: `translateZ(${T / 2 + LT / 2 + 0.5}px) rotateX(${open ? 106 : 0}deg)`,
            transition: `transform 1100ms cubic-bezier(0.3, 1.25, 0.5, 1)`,
          }}
        >
          <Slab
            w={W}
            h={D}
            d={LT}
            r={Math.round(W * 0.04)}
            backAxis="x"
            {...sl}
            frontStyle={skin(v, "face")}
            front={
              <span
                className="absolute left-1/2 top-1/2 aspect-square w-[12%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={v === "filled" ? { background: "radial-gradient(circle at 40% 35%, var(--mk-hi), transparent 70%)", opacity: 0.8 } : { border: "1px solid var(--mk-faint)" }}
              />
            }
            backStyle={v === "filled" ? { background: "#050506", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" } : skin(v, "face")}
            back={
              <div className="absolute inset-[3.5%] overflow-hidden rounded-[3px]" style={v === "filled" ? { background: "#000" } : { border: "1px solid var(--mk-faint)" }}>
                <LaptopScreen v={v} on={open} />
                {/* notch */}
                <span className="absolute left-1/2 top-0 h-[5%] w-[14%] -translate-x-1/2 rounded-b-[3px]" style={v === "filled" ? { background: "#050506" } : { borderBottom: "1px solid var(--mk-line)", borderLeft: "1px solid var(--mk-line)", borderRight: "1px solid var(--mk-line)" }} />
              </div>
            }
          />
        </div>
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Hairline Phone                                                              */
/* -------------------------------------------------------------------------- */

export interface HairlinePhoneProps {
  variant?: MockupVariant;
  width?: number;
}

export function HairlinePhone({ variant = "hairline", width = 112 }: HairlinePhoneProps) {
  const [flipped, setFlipped] = useState(false);
  const [awake, setAwake] = useState(false);
  const { tilt, bind } = usePointerTilt(10, 18);
  const W = width;
  const H = Math.round(W * 2.05);
  const d = Math.max(6, Math.round(W * 0.075));
  const r = Math.round(W * 0.19);
  const v = variant;
  const filled = v === "filled";
  const line = filled ? "rgba(255,255,255,0.9)" : "var(--mk-line)";
  const faint = filled ? "rgba(255,255,255,0.22)" : "var(--mk-faint)";

  const sideBtn = (side: "l" | "r", top: string, h: string) => (
    <span
      aria-hidden="true"
      className="absolute rounded-full"
      style={{
        [side === "l" ? "left" : "right"]: -2.5,
        top,
        height: h,
        width: 3,
        ...(filled ? { background: "var(--mk-edge-2)" } : { border: "1px solid var(--mk-line)" }),
      }}
    />
  );

  return (
    <div
      {...bind}
      onPointerEnter={() => setAwake(true)}
      onPointerLeave={() => {
        bind.onPointerLeave();
        setAwake(false);
      }}
      className={`relative flex items-center justify-center ${MOCKUP_SKIN}`}
      style={{ width: W * 1.9, height: H + 48, perspective: 900 }}
    >
      <FloorShadow width={W * 0.95} bottom={4} opacity={filled ? 0.9 : 0.45} />
      <button
        type="button"
        aria-label={flipped ? "Show phone front" : "Show phone back"}
        aria-pressed={flipped}
        onClick={() => setFlipped((f) => !f)}
        onFocus={() => setAwake(true)}
        onBlur={() => setAwake(false)}
        className="relative cursor-pointer outline-none"
        style={{
          width: W,
          height: H,
          transformStyle: "preserve-3d",
          transform: `rotateX(${4 + tilt.x}deg) rotateY(${(flipped ? 180 : 0) - 16 + tilt.y}deg)`,
          transition: `transform 900ms ${SPRING}`,
        }}
      >
        <Slab
          w={W}
          h={H}
          d={d}
          r={r}
          {...slices(v)}
          frontStyle={skin(v, "face")}
          backStyle={skin(v, "face")}
          front={
            <div className="absolute inset-[4.5%] overflow-hidden" style={{ borderRadius: r * 0.78, ...(filled ? skin(v, "screen") : { border: "1px solid var(--mk-faint)" }) }}>
              {filled && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background: "radial-gradient(120% 70% at 30% 10%, #71717a 0%, #27272a 50%, #09090b 100%)",
                    opacity: awake ? 1 : 0.25,
                    transition: `opacity 600ms ${EASE_OUT}`,
                  }}
                />
              )}
              {/* island */}
              <span className="absolute left-1/2 top-[3%] h-[4.5%] w-[34%] -translate-x-1/2 rounded-full" style={filled ? { background: "#000", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)" } : { border: `1px solid ${line}` }} />
              {/* clock */}
              <div
                className="absolute inset-x-0 top-[13%] flex flex-col items-center"
                style={{ opacity: awake ? 1 : 0.35, transform: awake ? "translateY(0)" : "translateY(6%)", transition: `all 600ms ${EASE_OUT}` }}
              >
                <span className="text-[9px] font-medium tracking-wide" style={{ color: faint === "var(--mk-faint)" ? "var(--mk-line)" : "rgba(255,255,255,0.7)" }}>
                  Friday 5
                </span>
                <span className="font-extralight leading-none tabular-nums" style={{ fontSize: W * 0.27, color: filled ? "#fff" : "var(--mk-line)" }}>
                  9:41
                </span>
              </div>
              {/* notifications */}
              <div className="absolute inset-x-[7%] bottom-[12%] flex flex-col gap-[5px]">
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    className="flex items-center gap-[6px] rounded-[8px] p-[6px]"
                    style={{
                      opacity: awake ? 1 : 0,
                      transform: awake ? "translateY(0) scale(1)" : "translateY(14px) scale(0.94)",
                      transition: `all 600ms ${SPRING} ${awake ? 120 + i * 90 : 0}ms`,
                      ...(filled ? { background: "rgba(255,255,255,0.14)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.12)" } : { border: `1px solid ${faint}` }),
                    }}
                  >
                    <span className="aspect-square w-[18%] rounded-[4px]" style={filled ? { background: i ? "#a1a1aa" : "#fafafa" } : { border: `1px solid ${line}` }} />
                    <span className="flex flex-1 flex-col gap-[3px]">
                      <span className="h-[2px] w-[60%] rounded-full" style={{ background: line }} />
                      <span className="h-[2px] w-[85%] rounded-full" style={{ background: faint }} />
                    </span>
                  </div>
                ))}
              </div>
              {/* home indicator */}
              <span className="absolute bottom-[2.5%] left-1/2 h-[1.5%] w-[34%] -translate-x-1/2 rounded-full" style={{ background: line, opacity: 0.8 }} />
            </div>
          }
          back={
            <div className="absolute inset-0">
              <div
                className="absolute left-[7%] top-[4%] aspect-square w-[44%] rounded-[22%]"
                style={filled ? { background: "linear-gradient(145deg, var(--mk-face-2), var(--mk-edge))", boxShadow: "0 2px 4px rgba(0,0,0,0.18), inset 0 1px 0 var(--mk-hi)" } : { border: "1px solid var(--mk-line)" }}
              >
                {[
                  { l: "10%", t: "10%" },
                  { l: "10%", t: "52%" },
                  { l: "52%", t: "31%" },
                ].map((p, i) => (
                  <span
                    key={i}
                    className="absolute aspect-square w-[38%] rounded-full"
                    style={{
                      left: p.l,
                      top: p.t,
                      ...(filled
                        ? { background: "radial-gradient(circle at 40% 35%, #3f3f46 0 18%, #0a0a0c 30% 62%, #3f3f46 66%, #18181b 100%)", boxShadow: "0 0 0 1.5px var(--mk-edge-2)" }
                        : { border: "1px solid var(--mk-line)", boxShadow: "inset 0 0 0 3px transparent, inset 0 0 0 4px var(--mk-faint)" }),
                    }}
                  />
                ))}
                <span className="absolute right-[12%] top-[12%] aspect-square w-[12%] rounded-full" style={filled ? { background: "#fef3c7" } : { border: "1px solid var(--mk-faint)" }} />
              </div>
            </div>
          }
        >
          {sideBtn("l", "20%", "6%")}
          {sideBtn("l", "29%", "10%")}
          {sideBtn("l", "41%", "10%")}
          {sideBtn("r", "30%", "14%")}
        </Slab>
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Hairline Music Pod                                                          */
/* -------------------------------------------------------------------------- */

const TRACKS = [
  { title: "Quiet Interfaces", artist: "Hale", len: 214 },
  { title: "Springs", artist: "Novak", len: 188 },
  { title: "On Motion", artist: "Ito", len: 242 },
  { title: "Bevel & Glow", artist: "Okafor", len: 201 },
  { title: "Small Details", artist: "Ferreira", len: 176 },
] as const;

function fmt(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

function PodIcon({ kind, color }: { kind: "next" | "prev" | "play"; color: string }) {
  const common = { fill: color, stroke: "none" } as const;
  return (
    <svg viewBox="0 0 16 10" width="12" height="8" aria-hidden="true">
      {kind === "next" && (
        <>
          <path d="M1 1 L6 5 L1 9 Z M6 1 L11 5 L6 9 Z" {...common} />
          <rect x="12" y="1" width="1.6" height="8" {...common} />
        </>
      )}
      {kind === "prev" && (
        <>
          <path d="M15 1 L10 5 L15 9 Z M10 1 L5 5 L10 9 Z" {...common} />
          <rect x="2.4" y="1" width="1.6" height="8" {...common} />
        </>
      )}
      {kind === "play" && (
        <>
          <path d="M2 1 L7 5 L2 9 Z" {...common} />
          <rect x="9" y="1" width="1.8" height="8" {...common} />
          <rect x="12.4" y="1" width="1.8" height="8" {...common} />
        </>
      )}
    </svg>
  );
}

export interface HairlineMusicPodProps {
  variant?: MockupVariant;
  width?: number;
}

export function HairlineMusicPod({ variant = "hairline", width = 124 }: HairlineMusicPodProps) {
  const [sel, setSel] = useState(0);
  const [view, setView] = useState<"list" | "playing">("list");
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [eq, setEq] = useState<readonly number[]>([40, 70, 55, 80, 35]);
  const [wheelAngle, setWheelAngle] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ cx: number; cy: number; last: number; acc: number } | null>(null);
  const { tilt, bind } = usePointerTilt(8, 14);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(rootRef);

  const W = width;
  const H = Math.round(W * 1.66);
  const d = Math.max(7, Math.round(W * 0.085));
  const r = Math.round(W * 0.13);
  const v = variant;
  const filled = v === "filled";
  const ink = filled ? "#18181b" : "var(--mk-line)";
  const faint = filled ? "rgba(24,24,27,0.25)" : "var(--mk-faint)";
  const track = TRACKS[sel];

  useEffect(() => {
    if (!playing || !inView) return;
    const id = window.setInterval(() => {
      setElapsed((e) => (e + 1) % track.len);
      setEq((prev) => prev.map(() => 20 + Math.random() * 80));
    }, 260);
    return () => window.clearInterval(id);
  }, [playing, inView, track.len]);

  const step = (dir: 1 | -1) => {
    setSel((s) => (s + dir + TRACKS.length) % TRACKS.length);
    setElapsed(0);
  };

  const angleAt = (e: ReactPointerEvent, cx: number, cy: number) =>
    (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;

  const wheelSize = W * 0.7;

  return (
    <div
      ref={rootRef}
      {...(dragging ? {} : bind)}
      className={`relative flex items-center justify-center ${MOCKUP_SKIN}`}
      style={{ width: W * 1.9, height: H + 44, perspective: 900 }}
    >
      <FloorShadow width={W * 0.9} bottom={2} opacity={filled ? 0.9 : 0.45} />
      <div
        className="relative"
        style={{
          width: W,
          height: H,
          transformStyle: "preserve-3d",
          transform: `rotateX(${6 + tilt.x}deg) rotateY(${-14 + tilt.y}deg)`,
          transition: `transform 600ms ${EASE_OUT}`,
        }}
      >
        <Slab
          w={W}
          h={H}
          d={d}
          r={r}
          {...slices(v)}
          frontStyle={skin(v, "face")}
          backStyle={filled ? { background: "linear-gradient(160deg, #f4f4f5, #a1a1aa)", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.8)" } : skin(v, "face")}
          front={
            <div className="absolute inset-0">
              {/* screen */}
              <div
                className="absolute inset-x-[9%] top-[6%] h-[41%] overflow-hidden rounded-[5px]"
                style={filled ? { background: "linear-gradient(180deg, #f8fafc, #e4e4e7)", boxShadow: "inset 0 0 0 2px #18181b, inset 0 0 0 3px rgba(255,255,255,0.4)" } : { border: "1px solid var(--mk-line)" }}
              >
                <div className="flex items-center justify-between px-[6%] py-[3%] text-[6.5px] font-semibold" style={{ color: ink, borderBottom: `1px solid ${faint}` }}>
                  <span>{view === "list" ? "Songs" : "Now Playing"}</span>
                  <span className="flex items-center gap-[3px]">
                    {playing && <span className="text-[6px]">▶</span>}
                    <span className="inline-block h-[5px] w-[10px] rounded-[1px]" style={{ border: `1px solid ${ink}`, boxShadow: `inset 6px 0 0 ${ink}` }} />
                  </span>
                </div>
                {/* list view */}
                <div
                  className="absolute inset-x-0 bottom-0 top-[22%]"
                  style={{
                    opacity: view === "list" ? 1 : 0,
                    transform: view === "list" ? "translateX(0)" : "translateX(-30%)",
                    transition: `all 420ms ${EASE_OUT}`,
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-[3%] h-[20%] rounded-[2px]"
                    style={{
                      top: 0,
                      transform: `translateY(${sel * 100}%)`,
                      transition: `transform 260ms ${SPRING}`,
                      ...(filled ? { background: "linear-gradient(180deg, #52525b, #27272a)" } : { border: "1px solid var(--mk-line)" }),
                    }}
                  />
                  {TRACKS.map((t, i) => (
                    <div
                      key={t.title}
                      className="relative flex h-[20%] items-center justify-between px-[7%] text-[6.5px]"
                      style={{ color: filled && i === sel ? "#fff" : ink, transition: "color 200ms" }}
                    >
                      <span className="truncate">{t.title}</span>
                      {i === sel && <span>›</span>}
                    </div>
                  ))}
                </div>
                {/* playing view */}
                <div
                  className="absolute inset-x-0 bottom-0 top-[22%] flex flex-col px-[8%] pt-[6%]"
                  style={{
                    color: ink,
                    opacity: view === "playing" ? 1 : 0,
                    transform: view === "playing" ? "translateX(0)" : "translateX(30%)",
                    transition: `all 420ms ${EASE_OUT}`,
                  }}
                >
                  <div className="flex items-center gap-[8%]">
                    <span className="flex aspect-square w-[34%] items-end justify-center gap-[6%] rounded-[3px] p-[8%]" style={filled ? { background: "linear-gradient(145deg, #3f3f46, #09090b)" } : { border: `1px solid ${ink}` }}>
                      {eq.map((h, i) => (
                        <span
                          key={i}
                          className="w-[12%] rounded-t-[1px]"
                          style={{ height: "100%", transform: `scaleY(${(playing ? h : 18) / 100})`, transformOrigin: "bottom", background: filled ? "#fafafa" : ink, transition: "transform 240ms ease-out" }}
                        />
                      ))}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-[7px] font-semibold">{track.title}</span>
                      <span className="text-[6px] opacity-60">{track.artist}</span>
                    </span>
                  </div>
                  <div className="mt-auto mb-[10%]">
                    <div className="relative h-[3px] w-full rounded-full" style={{ background: faint }}>
                      <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${(elapsed / track.len) * 100}%`, background: ink, transition: "width 260ms linear" }} />
                    </div>
                    <div className="mt-[3px] flex justify-between text-[5.5px] tabular-nums opacity-70">
                      <span>{fmt(elapsed)}</span>
                      <span>-{fmt(track.len - elapsed)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* click wheel */}
              <div
                role="slider"
                tabIndex={0}
                aria-label="Click wheel"
                aria-valuemin={1}
                aria-valuemax={TRACKS.length}
                aria-valuenow={sel + 1}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" || e.key === "ArrowRight") step(1);
                  if (e.key === "ArrowUp" || e.key === "ArrowLeft") step(-1);
                }}
                onPointerDown={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const cx = rect.left + rect.width / 2;
                  const cy = rect.top + rect.height / 2;
                  drag.current = { cx, cy, last: angleAt(e, cx, cy), acc: 0 };
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDragging(true);
                }}
                onPointerMove={(e) => {
                  const g = drag.current;
                  if (!g) return;
                  const a = angleAt(e, g.cx, g.cy);
                  let delta = a - g.last;
                  if (delta > 180) delta -= 360;
                  if (delta < -180) delta += 360;
                  g.last = a;
                  g.acc += delta;
                  setWheelAngle((w) => w + delta);
                  while (g.acc >= 30) {
                    g.acc -= 30;
                    step(1);
                  }
                  while (g.acc <= -30) {
                    g.acc += 30;
                    step(-1);
                  }
                }}
                onPointerUp={() => {
                  drag.current = null;
                  setDragging(false);
                }}
                onPointerCancel={() => {
                  drag.current = null;
                  setDragging(false);
                }}
                className="absolute left-1/2 top-[73%] -translate-x-1/2 -translate-y-1/2 touch-none rounded-full outline-none"
                style={{
                  width: wheelSize,
                  height: wheelSize,
                  cursor: dragging ? "grabbing" : "grab",
                  ...(filled
                    ? { background: "linear-gradient(180deg, var(--mk-face-2), var(--mk-face))", boxShadow: "inset 0 1px 2px rgba(0,0,0,0.12), inset 0 0 0 1px rgba(0,0,0,0.06), 0 1px 0 var(--mk-hi)" }
                    : { border: "1px solid var(--mk-line)" }),
                }}
              >
                {/* rotating tick shows the scroll */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{ transform: `rotate(${wheelAngle}deg)`, transition: dragging ? "none" : `transform 500ms ${EASE_OUT}` }}
                >
                  <span className="absolute left-1/2 top-[6%] h-[6%] w-px -translate-x-1/2" style={{ background: "var(--mk-faint)" }} />
                </span>
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setView("list")}
                  className="absolute left-1/2 top-[7%] -translate-x-1/2 text-[6.5px] font-bold tracking-wider"
                  style={{ color: filled ? "#a1a1aa" : "var(--mk-line)" }}
                >
                  MENU
                </button>
                <button type="button" aria-label="Next track" onPointerDown={(e) => e.stopPropagation()} onClick={() => step(1)} className="absolute right-[6%] top-1/2 -translate-y-1/2 p-1">
                  <PodIcon kind="next" color={filled ? "#a1a1aa" : "var(--mk-line)"} />
                </button>
                <button type="button" aria-label="Previous track" onPointerDown={(e) => e.stopPropagation()} onClick={() => step(-1)} className="absolute left-[6%] top-1/2 -translate-y-1/2 p-1">
                  <PodIcon kind="prev" color={filled ? "#a1a1aa" : "var(--mk-line)"} />
                </button>
                <button
                  type="button"
                  aria-label={playing ? "Pause" : "Play"}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setPlaying((p) => !p)}
                  className="absolute bottom-[6%] left-1/2 -translate-x-1/2 p-1"
                >
                  <PodIcon kind="play" color={filled ? "#a1a1aa" : "var(--mk-line)"} />
                </button>
                {/* center button */}
                <button
                  type="button"
                  aria-label="Select"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    if (view === "list") {
                      setView("playing");
                      setPlaying(true);
                    } else setPlaying((p) => !p);
                  }}
                  className="absolute left-1/2 top-1/2 aspect-square w-[38%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-150 active:scale-95"
                  style={filled ? { background: "linear-gradient(180deg, var(--mk-face), var(--mk-face-2))", boxShadow: "0 1px 2px rgba(0,0,0,0.16), inset 0 1px 0 var(--mk-hi), 0 0 0 1px rgba(0,0,0,0.06)" } : { border: "1px solid var(--mk-line)" }}
                />
              </div>
            </div>
          }
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Hairline Cube (customisable cuboid)                                         */
/* -------------------------------------------------------------------------- */

export type CubeEdges = "dashed" | "xray" | "none";

export interface HairlineCubeProps {
  width?: number;
  height?: number;
  depth?: number;
  /** Grid subdivisions drawn on every face. */
  divisions?: number;
  variant?: MockupVariant;
  /** How the faces turned away from you are drawn. */
  edges?: CubeEdges;
  autoRotate?: boolean;
  showVertices?: boolean;
}

const FACE_SHADE = [0, 0.14, 0.06, 0.1, -0.04, 0.18] as const;

export function HairlineCube({
  width = 110,
  height = 110,
  depth = 110,
  divisions = 1,
  variant = "hairline",
  edges = "dashed",
  autoRotate = true,
  showVertices = true,
}: HairlineCubeProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rot = useRef({ x: -22, y: 32 });
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const [grabbing, setGrabbing] = useState(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    let applied = "";
    // Only spin while the cube is on screen.
    return visibleLoop(el, (now) => {
      const dt = Math.min(now - last, 50);
      last = now;
      if (autoRotate && !reduced && !dragRef.current) rot.current.y += dt * 0.018;
      const next = `rotateX(${rot.current.x}deg) rotateY(${rot.current.y}deg)`;
      if (next !== applied) el.style.transform = applied = next;
    });
  }, [autoRotate]);

  const w = width;
  const h = height;
  const dp = depth;
  const filled = variant === "filled";
  const div = Math.max(1, Math.round(divisions));
  const morph = `width 650ms ${SPRING}, height 650ms ${SPRING}, left 650ms ${SPRING}, top 650ms ${SPRING}, transform 650ms ${SPRING}, background 400ms ${EASE_OUT}`;

  const faces: { fw: number; fh: number; t: string }[] = [
    { fw: w, fh: h, t: `translateZ(${dp / 2}px)` },
    { fw: w, fh: h, t: `rotateY(180deg) translateZ(${dp / 2}px)` },
    { fw: dp, fh: h, t: `rotateY(90deg) translateZ(${w / 2}px)` },
    { fw: dp, fh: h, t: `rotateY(-90deg) translateZ(${w / 2}px)` },
    { fw: w, fh: dp, t: `rotateX(90deg) translateZ(${h / 2}px)` },
    { fw: w, fh: dp, t: `rotateX(-90deg) translateZ(${h / 2}px)` },
  ];

  const grid = (fw: number, fh: number): CSSProperties =>
    div > 1
      ? {
          backgroundImage: `linear-gradient(to right, var(--mk-faint) 1px, transparent 1px), linear-gradient(to bottom, var(--mk-faint) 1px, transparent 1px)`,
          backgroundSize: `${fw / div}px ${fh / div}px`,
          backgroundPosition: "-0.5px -0.5px",
        }
      : {};

  const vertices: [number, number, number][] = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) vertices.push([sx, sy, sz]);

  const size = Math.max(w, h, dp) * 1.75;

  return (
    <div
      className={`relative flex touch-none select-none items-center justify-center ${MOCKUP_SKIN}`}
      style={{ width: Math.max(size, 200), height: Math.max(size, 200), perspective: 900, cursor: grabbing ? "grabbing" : "grab" }}
      onPointerDown={(e) => {
        dragRef.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
        setGrabbing(true);
      }}
      onPointerMove={(e) => {
        const g = dragRef.current;
        if (!g) return;
        rot.current.y += (e.clientX - g.x) * 0.6;
        rot.current.x = Math.max(-80, Math.min(80, rot.current.x - (e.clientY - g.y) * 0.6));
        g.x = e.clientX;
        g.y = e.clientY;
      }}
      onPointerUp={() => {
        dragRef.current = null;
        setGrabbing(false);
      }}
      onPointerCancel={() => {
        dragRef.current = null;
        setGrabbing(false);
      }}
    >
      <FloorShadow width={Math.max(w, dp) * 1.1} bottom={6} opacity={filled ? 0.9 : 0.35} />
      <div ref={stageRef} className="relative h-0 w-0" style={{ transformStyle: "preserve-3d", transform: "rotateX(-22deg) rotateY(32deg)" }}>
        {faces.map((f, i) => (
          <div
            key={i}
            className="absolute"
            style={{
              width: f.fw,
              height: f.fh,
              left: -f.fw / 2,
              top: -f.fh / 2,
              transform: f.t,
              transformStyle: "preserve-3d",
              transition: morph,
            }}
          >
            {/* face toward the viewer */}
            <span
              className="absolute inset-0"
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transition: "background 400ms",
                ...(filled
                  ? {
                      background: `linear-gradient(160deg, var(--mk-face), var(--mk-face-2)), rgba(0,0,0,${Math.max(0, FACE_SHADE[i])})`,
                      backgroundBlendMode: "multiply",
                      boxShadow: `inset 0 0 0 1px rgba(0,0,0,0.08), inset 0 1px 0 var(--mk-hi)${FACE_SHADE[i] > 0 ? `, inset 0 0 0 999px rgba(0,0,0,${FACE_SHADE[i]})` : ""}`,
                      ...(div > 1 ? { backgroundImage: `linear-gradient(to right, rgba(0,0,0,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.08) 1px, transparent 1px), linear-gradient(160deg, var(--mk-face), var(--mk-face-2))`, backgroundSize: `${f.fw / div}px ${f.fh / div}px, ${f.fw / div}px ${f.fh / div}px, 100% 100%` } : {}),
                    }
                  : { border: "1px solid var(--mk-line)", background: "var(--mk-ghost)", ...grid(f.fw, f.fh) }),
              }}
            />
            {/* face turned away: hidden-line style */}
            {!filled && edges !== "none" && (
              <span
                className="absolute inset-0"
                style={{
                  transform: "rotateY(180deg)",
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  border: `1px ${edges === "dashed" ? "dashed" : "solid"} var(--mk-faint)`,
                }}
              />
            )}
          </div>
        ))}
        {!filled &&
          showVertices &&
          vertices.map(([sx, sy, sz], i) => (
            <span
              key={`v${i}`}
              aria-hidden="true"
              className="absolute -ml-[2.5px] -mt-[2.5px] size-[5px] bg-white dark:bg-zinc-900"
              style={{
                border: "1px solid var(--mk-line)",
                transform: `translate3d(${(sx * w) / 2}px, ${(sy * h) / 2}px, ${(sz * dp) / 2}px)`,
                transition: `transform 650ms ${SPRING}`,
              }}
            />
          ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Demos                                                                       */
/* -------------------------------------------------------------------------- */

function VariantShell({
  compact,
  initial = "hairline",
  hint,
  render,
}: {
  compact?: boolean;
  initial?: MockupVariant;
  hint: string;
  render: (v: MockupVariant) => ReactNode;
}) {
  const [v, setV] = useState<MockupVariant>(initial);
  return (
    <div className="flex w-full flex-col items-center gap-2">
      {!compact && <SegmentedTabs options={VARIANT_TABS} value={v} onChange={setV} ariaLabel="Mockup style" />}
      <AutoFit>{render(v)}</AutoFit>
      {!compact && <Caption>{hint}</Caption>}
    </div>
  );
}

export function HairlineMacbookDemo({ compact = false, initial }: { compact?: boolean; initial?: MockupVariant }) {
  return (
    <VariantShell
      compact={compact}
      initial={initial}
      hint="Move to tilt · click to open or close the lid"
      render={(v) => <HairlineMacbook variant={v} width={compact ? 200 : 250} />}
    />
  );
}

export function HairlinePhoneDemo({ compact = false, initial }: { compact?: boolean; initial?: MockupVariant }) {
  return (
    <VariantShell
      compact={compact}
      initial={initial}
      hint="Hover to wake · click to flip"
      render={(v) => <HairlinePhone variant={v} width={compact ? 96 : 112} />}
    />
  );
}

export function HairlineMusicPodDemo({ compact = false, initial }: { compact?: boolean; initial?: MockupVariant }) {
  return (
    <VariantShell
      compact={compact}
      initial={initial}
      hint="Spin the wheel to scroll · center to play"
      render={(v) => <HairlineMusicPod variant={v} width={compact ? 108 : 124} />}
    />
  );
}

type CubePreset = "cube" | "slab" | "tower" | "plank";

const CUBE_PRESETS: Record<CubePreset, { w: number; h: number; d: number }> = {
  cube: { w: 110, h: 110, d: 110 },
  slab: { w: 150, h: 44, d: 120 },
  tower: { w: 70, h: 160, d: 70 },
  plank: { w: 170, h: 26, d: 64 },
};

const PRESET_TABS: readonly { id: CubePreset; label: string }[] = [
  { id: "cube", label: "Cube" },
  { id: "slab", label: "Slab" },
  { id: "tower", label: "Tower" },
  { id: "plank", label: "Plank" },
];

const EDGE_TABS: readonly { id: CubeEdges; label: string }[] = [
  { id: "dashed", label: "Dashed" },
  { id: "xray", label: "X-ray" },
  { id: "none", label: "Hidden" },
];

function DimSlider({ label, value, onChange, min = 20, max = 170 }: { label: string; value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  return (
    <label className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
      <span className="w-3 font-medium text-zinc-700 dark:text-zinc-300">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1 flex-1 cursor-pointer accent-zinc-900 dark:accent-zinc-100"
      />
      <span className="w-7 text-right font-mono tabular-nums">{value}</span>
    </label>
  );
}

export function HairlineCubeDemo({ compact = false }: { compact?: boolean }) {
  const [dims, setDims] = useState(CUBE_PRESETS.cube);
  const [preset, setPreset] = useState<CubePreset | null>("cube");
  const [div, setDiv] = useState(3);
  const [edges, setEdges] = useState<CubeEdges>("dashed");
  const [variant, setVariant] = useState<MockupVariant>("hairline");

  if (compact) {
    return <HairlineCube width={96} height={96} depth={96} divisions={3} />;
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <SegmentedTabs
          options={PRESET_TABS}
          value={preset ?? ("" as CubePreset)}
          onChange={(p) => {
            setPreset(p);
            setDims(CUBE_PRESETS[p]);
          }}
          ariaLabel="Cube shape"
        />
        <SegmentedTabs options={VARIANT_TABS} value={variant} onChange={setVariant} ariaLabel="Cube style" />
      </div>
      <AutoFit>
        <HairlineCube width={dims.w} height={dims.h} depth={dims.d} divisions={div} edges={edges} variant={variant} />
      </AutoFit>
      <div className="bevel-frame-outer w-full max-w-[320px] rounded-[12px] p-1">
        <div className="bevel-frame-inner flex flex-col gap-2 rounded-[8px] p-3">
          <DimSlider label="W" value={dims.w} onChange={(n) => { setPreset(null); setDims((d) => ({ ...d, w: n })); }} />
          <DimSlider label="H" value={dims.h} onChange={(n) => { setPreset(null); setDims((d) => ({ ...d, h: n })); }} />
          <DimSlider label="D" value={dims.d} onChange={(n) => { setPreset(null); setDims((d) => ({ ...d, d: n })); }} />
          <DimSlider label="#" value={div} min={1} max={6} onChange={setDiv} />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 [&_button]:whitespace-nowrap">
            <span className="whitespace-nowrap font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
              {dims.w} × {dims.h} × {dims.d}
            </span>
            {variant === "hairline" && <SegmentedTabs options={EDGE_TABS} value={edges} onChange={setEdges} ariaLabel="Hidden edges" />}
          </div>
        </div>
      </div>
      <Caption>Drag to rotate · pick a preset or shape it with the sliders</Caption>
    </div>
  );
}
