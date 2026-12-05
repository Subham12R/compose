"use client";

import { useEffect, useState, type ReactNode } from "react";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { AutoFit, TAB_SCROLLER } from "./mockup-kit";

/* -------------------------------------------------------------------------- */
/* Standard flat device frames                                                 */
/*                                                                             */
/* Front-facing, pure CSS frames for MacBook, iPhone, iPad, a browser window   */
/* and a terminal. Every frame takes `children` (anything) or `src` (an image) */
/* as its screen. No images, no SVG assets, no 3D.                             */
/* -------------------------------------------------------------------------- */

/** "auto" follows the site theme; "light" / "dark" pin the frame to one. */
export type FrameAppearance = "auto" | "light" | "dark";

const scopeOf = (a: FrameAppearance) => (a === "auto" ? undefined : a);
const px = (n: number) => Math.round(n);

function Hint({ children }: { children: ReactNode }) {
  return <span className="text-[11px] text-zinc-500 dark:text-zinc-400">{children}</span>;
}

/** Screen content: children win, then an image, then a gradient wallpaper. */
function ScreenFill({ src, alt, children, wallpaper = "neon" }: { src?: string; alt?: string; children?: ReactNode; wallpaper?: WallpaperName }) {
  if (children) return <>{children}</>;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt ?? ""} draggable={false} className="absolute inset-0 h-full w-full object-cover" />;
  }
  return <Wallpaper name={wallpaper} />;
}

/* -------------------------------------------------------------------------- */
/* Wallpapers                                                                  */
/* -------------------------------------------------------------------------- */

export type WallpaperName = "neon" | "aurora" | "dusk" | "mono";

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

interface Blob {
  /** left, top, width, height in % of the screen. */
  box: [number, number, number, number];
  color: string;
  /** Ring thickness in cqw; omitted = solid blob. */
  ring?: number;
  blur: number;
  opacity?: number;
  rotate?: number;
}

const WALLPAPERS: Record<WallpaperName, { base: string; blobs: Blob[]; grain: number }> = {
  neon: {
    base: "#020402",
    grain: 0.22,
    blobs: [
      { box: [-30, 18, 120, 120], color: "#36d14a", ring: 9, blur: 3.2 },
      { box: [-18, 30, 92, 108], color: "#1c3cff", ring: 6, blur: 2.4 },
      { box: [-8, -42, 130, 96], color: "#ff4b1f", ring: 4, blur: 2.2, rotate: -8 },
      { box: [12, -36, 120, 92], color: "#f6e45a", ring: 2.2, blur: 1.8, rotate: -6, opacity: 0.7 },
      { box: [58, -30, 60, 80], color: "#46e25a", ring: 7, blur: 3.4 },
      { box: [62, 46, 40, 60], color: "#2f6dff", ring: 3, blur: 2.6, opacity: 0.8 },
      { box: [8, 40, 40, 50], color: "#2fae3c", blur: 9, opacity: 0.55 },
      { box: [40, 34, 34, 36], color: "#000000", blur: 6, opacity: 0.85 },
    ],
  },
  aurora: {
    base: "#04061a",
    grain: 0.18,
    blobs: [
      { box: [-20, 40, 90, 80], color: "#1ee3b5", blur: 7, opacity: 0.85 },
      { box: [30, -30, 90, 90], color: "#7a3cff", blur: 8, opacity: 0.9 },
      { box: [-10, -20, 120, 100], color: "#36b6ff", ring: 5, blur: 3, rotate: 12, opacity: 0.8 },
      { box: [60, 50, 60, 70], color: "#ff4fb4", blur: 8, opacity: 0.75 },
    ],
  },
  dusk: {
    base: "#140612",
    grain: 0.2,
    blobs: [
      { box: [-20, 45, 140, 90], color: "#ff7a2f", blur: 8 },
      { box: [10, 20, 80, 70], color: "#ff3d6e", blur: 9, opacity: 0.85 },
      { box: [40, -30, 80, 70], color: "#6c2cff", blur: 9, opacity: 0.8 },
      { box: [-10, -10, 120, 110], color: "#ffd36b", ring: 2.5, blur: 2.2, rotate: -10, opacity: 0.7 },
    ],
  },
  mono: {
    base: "#0b0b0d",
    grain: 0.16,
    blobs: [
      { box: [-25, 25, 110, 110], color: "#d4d4d8", ring: 8, blur: 3.6, opacity: 0.9 },
      { box: [40, -40, 90, 90], color: "#71717a", blur: 8, opacity: 0.9 },
      { box: [-5, -50, 120, 100], color: "#fafafa", ring: 2.5, blur: 2, rotate: -8, opacity: 0.6 },
    ],
  },
};

/**
 * Grainy gradient wallpaper built from blurred rings and blobs. Sizes are in
 * container units, so it looks the same at any screen size.
 */
export function Wallpaper({ name = "neon", children, className = "" }: { name?: WallpaperName; children?: ReactNode; className?: string }) {
  const w = WALLPAPERS[name];
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} style={{ background: w.base, containerType: "size" }}>
      {w.blobs.map((b, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="absolute rounded-[50%]"
          style={{
            left: `${b.box[0]}%`,
            top: `${b.box[1]}%`,
            width: `${b.box[2]}%`,
            height: `${b.box[3]}%`,
            background: b.ring ? "transparent" : b.color,
            border: b.ring ? `${b.ring}cqw solid ${b.color}` : undefined,
            filter: `blur(${b.blur}cqw)`,
            opacity: b.opacity ?? 1,
            transform: b.rotate ? `rotate(${b.rotate}deg)` : undefined,
          }}
        />
      ))}
      <span aria-hidden="true" className="absolute inset-0 mix-blend-overlay" style={{ backgroundImage: GRAIN, opacity: w.grain * 3 }} />
      {children && <div className="absolute inset-0">{children}</div>}
    </div>
  );
}

/** Faint diagonal reflection laid over a glass screen. */
function GlassSheen({ radius }: { radius?: number | string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{ borderRadius: radius, background: "linear-gradient(115deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 38%, transparent 38.2%)" }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* MacBook                                                                     */
/* -------------------------------------------------------------------------- */

export type MacbookFinish = "silver" | "space-black";

const MACBOOK_FINISH: Record<MacbookFinish, { rim: string; base: string; lip: string; groove: string; foot: string }> = {
  silver: {
    rim: "linear-gradient(180deg, #d9d9dc, #a9a9ae)",
    base: "linear-gradient(180deg, #e9e9eb 0%, #c4c4c8 30%, #a3a3a8 78%, #8a8a8f 100%)",
    lip: "#f4f4f5",
    groove: "linear-gradient(180deg, #8d8d92, #b4b4b9)",
    foot: "#5f5f64",
  },
  "space-black": {
    rim: "linear-gradient(180deg, #4a4a4f, #232326)",
    base: "linear-gradient(180deg, #5a5a5f 0%, #3a3a3e 30%, #2a2a2d 78%, #1d1d20 100%)",
    lip: "#77777c",
    groove: "linear-gradient(180deg, #19191b, #303034)",
    foot: "#0c0c0d",
  },
};

export interface MacbookFrameProps {
  /** Width of the base in px. The lid is 86% of it. */
  width?: number;
  finish?: MacbookFinish;
  /** Image for the screen. Ignored when children are passed. */
  src?: string;
  alt?: string;
  /** Wallpaper shown when there are no children and no src. */
  wallpaper?: WallpaperName;
  notch?: boolean;
  className?: string;
  /** Anything to render on the screen (16:10.4). */
  children?: ReactNode;
}

/** Front-on MacBook Pro: notched display, thin black bezel, aluminium base. */
export function MacbookFrame({ width = 640, finish = "silver", src, alt, wallpaper, notch = true, className = "", children }: MacbookFrameProps) {
  const f = MACBOOK_FINISH[finish];
  const lidW = px(width * 0.86);
  const rim = Math.max(2, px(width * 0.004));
  const bezel = px(lidW * 0.017);
  const chin = px(lidW * 0.024);
  const screenW = lidW - rim * 2 - bezel * 2;
  const screenH = px(screenW / 1.54);
  const lidR = px(lidW * 0.034);
  const baseH = px(width * 0.032);
  const notchW = px(screenW * 0.1);
  const notchH = px(screenW * 0.021);

  return (
    <div className={`relative select-none ${className}`} style={{ width, paddingBottom: Math.max(2, px(baseH * 0.22)) }}>
      {/* Lid */}
      <div className="relative mx-auto" style={{ width: lidW, padding: rim, borderRadius: `${lidR}px ${lidR}px 0 0`, background: f.rim }}>
        <div className="relative bg-[#0a0a0b]" style={{ padding: `${bezel}px ${bezel}px ${chin}px`, borderRadius: `${lidR - rim}px ${lidR - rim}px 0 0` }}>
          <div className="relative overflow-hidden bg-black" style={{ width: screenW, height: screenH, borderRadius: `${px(lidR * 0.45)}px ${px(lidR * 0.45)}px 2px 2px` }}>
            <ScreenFill src={src} alt={alt} wallpaper={wallpaper}>
              {children}
            </ScreenFill>
            <GlassSheen />
          </div>
          {notch && (
            <span
              aria-hidden="true"
              className="absolute left-1/2 flex -translate-x-1/2 items-center justify-center bg-[#0a0a0b]"
              style={{ top: bezel - 1, width: notchW, height: notchH + 1, borderRadius: `0 0 ${px(notchH * 0.6)}px ${px(notchH * 0.6)}px` }}
            >
              <span className="rounded-full bg-[#1d2330] shadow-[inset_0_0_0_1px_rgba(90,110,160,0.35)]" style={{ width: px(notchH * 0.42), height: px(notchH * 0.42) }} />
            </span>
          )}
          {/* Hinge shadow at the bottom of the lid */}
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-gradient-to-b from-[#161618] to-[#060607]" style={{ height: px(chin * 0.55) }} />
        </div>
      </div>
      {/* Base */}
      <div className="relative" style={{ height: baseH, borderRadius: `${px(baseH * 0.22)}px ${px(baseH * 0.22)}px ${px(baseH * 0.9)}px ${px(baseH * 0.9)}px / ${px(baseH * 0.22)}px ${px(baseH * 0.22)}px ${px(baseH * 0.85)}px ${px(baseH * 0.85)}px`, background: f.base }}>
        <span aria-hidden="true" className="absolute inset-x-[1%] top-0 h-px" style={{ background: f.lip, opacity: 0.9 }} />
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-0 -translate-x-1/2"
          style={{ width: px(width * 0.15), height: px(baseH * 0.38), borderRadius: `0 0 ${px(baseH * 0.4)}px ${px(baseH * 0.4)}px`, background: f.groove }}
        />
      </div>
      {/* Feet */}
      {[0.07, 0.87].map((x) => (
        <span key={x} aria-hidden="true" className="absolute bottom-0" style={{ left: `${x * 100}%`, width: px(width * 0.05), height: Math.max(2, px(baseH * 0.22)), borderRadius: `0 0 ${px(baseH)}px ${px(baseH)}px`, background: f.foot }} />
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* iPhone                                                                      */
/* -------------------------------------------------------------------------- */

export type IphoneFinish = "black" | "natural" | "white" | "blue";

const IPHONE_FINISH: Record<IphoneFinish, { rim: string; button: string }> = {
  black: { rim: "linear-gradient(135deg, #5b5b60, #2a2a2d 40%, #47474b 70%, #1e1e21)", button: "#3a3a3e" },
  natural: { rim: "linear-gradient(135deg, #d9d2c7, #9c968c 40%, #c8c1b6 70%, #8a857c)", button: "#a9a399" },
  white: { rim: "linear-gradient(135deg, #f4f4f2, #c9c9c6 40%, #e8e8e5 70%, #b7b7b3)", button: "#d2d2cf" },
  blue: { rim: "linear-gradient(135deg, #5b6577, #2f3746 40%, #4f596b 70%, #262c38)", button: "#3d4555" },
};

export interface IphoneFrameProps {
  /** Width in px; height follows a 1:2.05 ratio. */
  width?: number;
  finish?: IphoneFinish;
  src?: string;
  alt?: string;
  wallpaper?: WallpaperName;
  /** Status bar (time, signal, battery) over the screen. */
  statusBar?: boolean;
  /** Status bar and home indicator colour. */
  statusBarStyle?: "light" | "dark";
  homeIndicator?: boolean;
  className?: string;
  children?: ReactNode;
}

function StatusIcons({ size }: { size: number }) {
  const bar = (h: number) => <span className="rounded-[1px] bg-current" style={{ width: px(size * 0.17), height: px(size * h) }} />;
  return (
    <span className="flex items-center" style={{ gap: px(size * 0.32) }}>
      <span className="flex items-end" style={{ gap: px(size * 0.1), height: px(size * 0.7) }}>
        {bar(0.3)}
        {bar(0.42)}
        {bar(0.56)}
        {bar(0.7)}
      </span>
      <span
        className="relative rounded-[3px] border border-current/60"
        style={{ width: px(size * 1.45), height: px(size * 0.72), padding: 1 }}
      >
        <span className="block h-full rounded-[1.5px] bg-current" style={{ width: "78%" }} />
      </span>
    </span>
  );
}

/** Front-on iPhone with titanium rim, dynamic island, side keys and status bar. */
export function IphoneFrame({
  width = 300,
  finish = "black",
  src,
  alt,
  wallpaper = "aurora",
  statusBar = true,
  statusBarStyle = "light",
  homeIndicator = true,
  className = "",
  children,
}: IphoneFrameProps) {
  const f = IPHONE_FINISH[finish];
  const h = px(width * 2.05);
  const r = px(width * 0.165);
  const rim = Math.max(3, px(width * 0.012));
  const bezel = px(width * 0.04);
  const inner = r - rim;
  const screenR = Math.max(4, inner - bezel);
  const islandW = px(width * 0.31);
  const islandH = px(width * 0.092);
  const islandTop = px(width * 0.035);
  const fg = statusBarStyle === "light" ? "text-white" : "text-black";
  const keyW = Math.max(3, px(width * 0.011));
  const keys: { side: "l" | "r"; top: number; h: number }[] = [
    { side: "l", top: 0.17, h: 0.04 },
    { side: "l", top: 0.245, h: 0.075 },
    { side: "l", top: 0.34, h: 0.075 },
    { side: "r", top: 0.27, h: 0.115 },
  ];
  const sb = width * 0.05;

  return (
    <div className={`relative select-none ${className}`} style={{ width: width + keyW * 2, height: h, paddingInline: keyW }}>
      {keys.map((k, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="absolute"
          style={{
            [k.side === "l" ? "left" : "right"]: 0,
            top: px(h * k.top),
            width: keyW + 2,
            height: px(h * k.h),
            borderRadius: k.side === "l" ? "2px 0 0 2px" : "0 2px 2px 0",
            background: f.button,
            boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.25)",
          }}
        />
      ))}
      <div className="relative h-full" style={{ padding: rim, borderRadius: r, background: f.rim, boxShadow: "0 1px 0 rgba(255,255,255,0.25) inset" }}>
        <div className="relative h-full bg-black" style={{ padding: bezel, borderRadius: inner }}>
          <div className="relative h-full overflow-hidden bg-black" style={{ borderRadius: screenR }}>
            <ScreenFill src={src} alt={alt} wallpaper={wallpaper}>
              {children}
            </ScreenFill>
            {statusBar && (
              <div
                className={`pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between font-semibold ${fg}`}
                style={{ height: islandTop + islandH + px(width * 0.01) - bezel + px(width * 0.02), paddingInline: px(width * 0.09), fontSize: px(sb * 1.02) }}
              >
                <span className="tabular-nums tracking-tight">9:41</span>
                <StatusIcons size={sb} />
              </div>
            )}
            {homeIndicator && (
              <span
                aria-hidden="true"
                className={`absolute left-1/2 -translate-x-1/2 rounded-full ${statusBarStyle === "light" ? "bg-white/90" : "bg-black/85"}`}
                style={{ bottom: px(width * 0.022), width: px(width * 0.36), height: Math.max(3, px(width * 0.016)) }}
              />
            )}
            <GlassSheen radius={screenR} />
          </div>
          <span
            aria-hidden="true"
            className="absolute left-1/2 flex -translate-x-1/2 items-center justify-end rounded-full bg-black"
            style={{ top: bezel + islandTop, width: islandW, height: islandH, paddingRight: px(islandH * 0.3) }}
          >
            <span className="rounded-full bg-[#141a26] shadow-[inset_0_0_0_1px_rgba(80,100,150,0.4)]" style={{ width: px(islandH * 0.42), height: px(islandH * 0.42) }} />
          </span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* iPad                                                                        */
/* -------------------------------------------------------------------------- */

export type IpadFinish = "silver" | "space-black";

export interface IpadFrameProps {
  /** Width in px of the frame in its current orientation. */
  width?: number;
  orientation?: "portrait" | "landscape";
  finish?: IpadFinish;
  src?: string;
  alt?: string;
  wallpaper?: WallpaperName;
  className?: string;
  children?: ReactNode;
}

/** Front-on iPad Pro: uniform bezel, rounded display, landscape-edge camera. */
export function IpadFrame({ width = 420, orientation = "portrait", finish = "space-black", src, alt, wallpaper = "dusk", className = "", children }: IpadFrameProps) {
  const ratio = 1.43;
  const landscape = orientation === "landscape";
  const h = px(landscape ? width / ratio : width * ratio);
  const short = landscape ? h : width;
  const r = px(short * 0.075);
  const rim = Math.max(2, px(short * 0.008));
  const bezel = px(short * 0.048);
  const inner = r - rim;
  const screenR = Math.max(4, inner - bezel + 2);
  const cam = Math.max(4, px(short * 0.014));
  const rimBg =
    finish === "silver" ? "linear-gradient(135deg, #e6e6e8, #b3b3b8 45%, #d6d6d9 75%, #a2a2a7)" : "linear-gradient(135deg, #55555a, #2a2a2d 45%, #434347 75%, #1f1f22)";

  return (
    <div className={`relative select-none ${className}`} style={{ width, height: h, padding: rim, borderRadius: r, background: rimBg }}>
      <div className="relative h-full bg-[#060607]" style={{ padding: bezel, borderRadius: inner }}>
        <div className="relative h-full overflow-hidden bg-black" style={{ borderRadius: screenR }}>
          <ScreenFill src={src} alt={alt} wallpaper={wallpaper}>
            {children}
          </ScreenFill>
          <GlassSheen radius={screenR} />
        </div>
        <span
          aria-hidden="true"
          className="absolute rounded-full bg-[#161b26] shadow-[inset_0_0_0_1px_rgba(80,100,150,0.35)]"
          style={
            landscape
              ? { top: px(bezel / 2 - cam / 2), left: "50%", width: cam, height: cam, transform: "translateX(-50%)" }
              : { left: px(bezel / 2 - cam / 2), top: "50%", width: cam, height: cam, transform: "translateY(-50%)" }
          }
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Window chrome (browser + terminal)                                          */
/* -------------------------------------------------------------------------- */

function TrafficLights({ size = 12 }: { size?: number }) {
  return (
    <span className="flex shrink-0 items-center" style={{ gap: px(size * 0.66) }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
        <span key={c} className="rounded-full shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.18)]" style={{ width: size, height: size, background: c }} />
      ))}
    </span>
  );
}

/** Outer window: a rounded frame that wraps chrome and content on every side. */
function WindowShell({
  appearance,
  glass,
  width,
  className = "",
  children,
}: {
  appearance: FrameAppearance;
  glass: boolean;
  width: number;
  className?: string;
  children: ReactNode;
}) {
  const skin = glass
    ? "border-white/60 bg-white/40 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_1px_0_rgba(255,255,255,0.7)_inset,0_30px_60px_-20px_rgba(15,15,20,0.45),0_2px_8px_-2px_rgba(15,15,20,0.15)] dark:border-white/[0.14] dark:bg-zinc-900/45 dark:shadow-[0_1px_0_rgba(255,255,255,0.12)_inset,0_30px_60px_-20px_rgba(0,0,0,0.85),0_2px_8px_-2px_rgba(0,0,0,0.5)]"
    : "border-zinc-300/80 bg-[#ececef] shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_30px_60px_-22px_rgba(24,24,27,0.38),0_2px_6px_-2px_rgba(24,24,27,0.12)] dark:border-white/[0.09] dark:bg-[#1d1d1d] dark:shadow-[0_1px_0_rgba(255,255,255,0.07)_inset,0_30px_60px_-22px_rgba(0,0,0,0.85),0_2px_6px_-2px_rgba(0,0,0,0.5)]";
  return (
    <div data-theme-scope={scopeOf(appearance)} className={`relative select-none rounded-[18px] border p-[5px] ${skin} ${className}`} style={{ width }}>
      {children}
    </div>
  );
}

/** The rounded inner panel that sits inset inside the window frame. */
function windowPanel(glass: boolean, see: "page" | "terminal") {
  if (!glass) return "border-zinc-300/70 bg-white dark:border-white/[0.07] dark:bg-[#0c0c0c]";
  return see === "page"
    ? "border-white/50 bg-white/90 dark:border-white/[0.08] dark:bg-zinc-950/90"
    : "border-white/50 bg-white/35 dark:border-white/[0.08] dark:bg-black/35";
}

function Chevron({ dir, className = "" }: { dir: "l" | "r"; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={`h-4 w-4 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === "l" ? "M10 3.5 5.5 8l4.5 4.5" : "M6 3.5 10.5 8 6 12.5"} />
    </svg>
  );
}

export interface BrowserFrameProps {
  width?: number;
  /** Height of the page area in px. Defaults to 10:6 of the width. */
  height?: number;
  url?: string;
  appearance?: FrameAppearance;
  /** Frosted, translucent window chrome. Put something behind it to see it. */
  glass?: boolean;
  src?: string;
  alt?: string;
  className?: string;
  children?: ReactNode;
}

/** Desktop browser window: one toolbar row, a wide address field and an inset page, framed all round. */
export function BrowserFrame({ width = 720, height, url = "composeui.dev", appearance = "auto", glass = false, src, alt, className = "", children }: BrowserFrameProps) {
  const pageH = height ?? px(width * 0.6);
  const icon = "h-[15px] w-[15px] shrink-0";
  return (
    <WindowShell appearance={appearance} glass={glass} width={width} className={className}>
      <div className="flex h-10 items-center gap-3 pr-1.5 pl-2.5 text-zinc-500 dark:text-zinc-400">
        <TrafficLights />
        <span className="ml-1 flex items-center gap-2">
          <Chevron dir="l" />
          <Chevron dir="r" className="opacity-40" />
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <path d="M13 8a5 5 0 1 1-1.5-3.55M13 2.5V5h-2.5" />
          </svg>
        </span>
        <div className="flex h-[30px] min-w-0 flex-1 items-center gap-2 rounded-[9px] bg-black/[0.045] px-3 text-[12.5px] text-zinc-700 shadow-[inset_0_0_0_1px_rgba(24,24,27,0.05)] dark:bg-white/[0.06] dark:text-zinc-200 dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]">
          <span className="truncate">{url}</span>
          <svg viewBox="0 0 16 16" className="ml-auto h-3.5 w-3.5 shrink-0 opacity-60" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 2.2 9.7 6l4.1.4-3.1 2.7.9 4-3.6-2.1-3.6 2.1.9-4L2.2 6.4 6.3 6 8 2.2Z" />
          </svg>
        </div>
        <span className="flex items-center gap-2.5">
          <svg viewBox="0 0 16 16" className={icon} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
            <path d="M6.5 2.5h3v2a1 1 0 0 0 2 0v-.5h2v3h-.5a1 1 0 0 0 0 2h.5v4.5h-11v-11h2V3a1 1 0 0 0 2 0Z" />
          </svg>
          <svg viewBox="0 0 16 16" className={icon} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
            <path d="M8 2.5v7.5M5 7l3 3 3-3M3 13.5h10" />
          </svg>
          <span className="h-[18px] w-[18px] rounded-full bg-gradient-to-br from-zinc-300 to-zinc-500 shadow-[0_0_0_1.5px_rgba(255,255,255,0.7)] dark:from-zinc-500 dark:to-zinc-700 dark:shadow-[0_0_0_1.5px_rgba(255,255,255,0.15)]" />
        </span>
      </div>
      <div className={`relative overflow-hidden rounded-[11px] border ${windowPanel(glass, "page")}`} style={{ height: pageH }}>
        {children ?? (src ? <ScreenFill src={src} alt={alt} /> : <SamplePage />)}
      </div>
    </WindowShell>
  );
}

/** Placeholder landing page shown when a browser frame has no content. */
function SamplePage() {
  return (
    <div className="flex h-full flex-col text-zinc-900 dark:text-zinc-100">
      <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-3 dark:border-zinc-900">
        <span className="flex items-center gap-2 text-[13px] font-semibold tracking-tight">
          <span className="h-4 w-4 rounded-[5px] bg-zinc-900 dark:bg-zinc-100" />
          Compose
        </span>
        <span className="flex items-center gap-5 text-[11px] text-zinc-500 dark:text-zinc-400">
          <span>Components</span>
          <span>Blocks</span>
          <span>Docs</span>
          <span className="rounded-full bg-zinc-900 px-3 py-1 text-white dark:bg-zinc-100 dark:text-zinc-900">Get started</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <span className="rounded-full border border-zinc-200 px-2.5 py-0.5 text-[10px] text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">New · Flat device frames</span>
        <h3 className="mt-3 text-[28px] leading-[1.1] font-semibold tracking-[-0.03em]">Interfaces that feel alive</h3>
        <p className="mt-2 max-w-[340px] text-[12px] leading-relaxed text-zinc-500 dark:text-zinc-400">Copy-paste React components with motion, depth and taste built in.</p>
        <div className="mt-4 flex gap-2">
          <span className="rounded-full bg-zinc-900 px-3.5 py-1.5 text-[11px] font-medium text-white dark:bg-zinc-100 dark:text-zinc-900">Browse components</span>
          <span className="rounded-full border border-zinc-200 px-3.5 py-1.5 text-[11px] font-medium dark:border-zinc-800">npx compose-ui-cli</span>
        </div>
        <div className="mt-7 grid w-full max-w-[520px] grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="relative h-20 overflow-hidden rounded-[10px] border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
              <span className="absolute left-3 top-3 h-2 w-12 rounded-full bg-zinc-200 dark:bg-zinc-800" />
              <span className="absolute left-3 top-7 h-2 w-20 rounded-full bg-zinc-200/70 dark:bg-zinc-800/70" />
              <span className="absolute right-3 bottom-3 h-7 w-7 rounded-full bg-zinc-200 dark:bg-zinc-800" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface TerminalFrameProps {
  width?: number;
  /** Height of the output area in px. Defaults to 10:4.2 of the width. */
  height?: number;
  title?: string;
  appearance?: FrameAppearance;
  /** Frosted, see-through window. Put something behind it to see it. */
  glass?: boolean;
  className?: string;
  /** Terminal output. Use <TerminalLine> for prompt lines. */
  children?: ReactNode;
}

/** A prompt line: `prompt` is shown dimmed before the command. */
export function TerminalLine({ prompt = "~", children, muted = false }: { prompt?: string | false; children?: ReactNode; muted?: boolean }) {
  return (
    <div className={`whitespace-pre-wrap ${muted ? "text-zinc-500 dark:text-zinc-500" : ""}`}>
      {prompt !== false && (
        <>
          <span className="text-emerald-600 dark:text-emerald-400">➜</span> <span className="text-sky-600 dark:text-sky-400">{prompt}</span>{" "}
        </>
      )}
      {children}
    </div>
  );
}

/** macOS-style terminal: the same rounded frame all round, with an inset output panel. */
export function TerminalFrame({ width = 640, height, title = "zsh — 80×24", appearance = "auto", glass = false, className = "", children }: TerminalFrameProps) {
  return (
    <WindowShell appearance={appearance} glass={glass} width={width} className={className}>
      <div className="relative flex h-8 items-center px-2.5">
        <TrafficLights />
        <span className="absolute inset-x-24 truncate text-center font-mono text-[11px] text-zinc-500 dark:text-zinc-400">{title}</span>
      </div>
      <div
        className={`overflow-hidden rounded-[11px] border p-4 font-mono text-[13px] leading-[1.65] text-zinc-800 dark:text-zinc-200 ${windowPanel(glass, "terminal")}`}
        style={{ height: height ?? px(width * 0.42) }}
      >
        {children ?? (
          <>
            <TerminalLine>npx compose-ui-cli add macbook-frame</TerminalLine>
            <TerminalLine prompt={false} muted>✔ Added components/showcase/flat-mockups.tsx</TerminalLine>
          </>
        )}
      </div>
    </WindowShell>
  );
}

/* -------------------------------------------------------------------------- */
/* Demos                                                                       */
/* -------------------------------------------------------------------------- */

const APPEARANCE_TABS = [
  { id: "auto", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
] as const;

function DemoShell<T extends string>({
  compact,
  options,
  value,
  onChange,
  label,
  hint,
  extra,
  children,
}: {
  compact?: boolean;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  hint?: string;
  /** Extra controls shown beside the tabs. */
  extra?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-3">
      {!compact && (
        <div className={`${TAB_SCROLLER} gap-2`}>
          <SegmentedTabs options={options} value={value} onChange={onChange} ariaLabel={label} />
          {extra}
        </div>
      )}
      <AutoFit>{children}</AutoFit>
      {!compact && hint && <Hint>{hint}</Hint>}
    </div>
  );
}

function WallpaperTitle({ size }: { size: number }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center text-white">
      <span className="font-semibold tracking-[-0.04em] drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]" style={{ fontSize: size, lineHeight: 1 }}>
        Compose
      </span>
      <span className="mt-1.5 font-mono tracking-[0.2em] text-white/70 uppercase" style={{ fontSize: Math.max(8, px(size * 0.2)) }}>
        Neon gradients
      </span>
    </div>
  );
}

export function MacbookFrameDemo({ compact = false }: { compact?: boolean }) {
  const [finish, setFinish] = useState<MacbookFinish>("silver");
  const w = compact ? 420 : 640;
  return (
    <DemoShell
      compact={compact}
      options={[{ id: "silver", label: "Silver" }, { id: "space-black", label: "Space Black" }] as const}
      value={finish}
      onChange={setFinish}
      label="Finish"
      hint="Pass children or src to fill the screen"
    >
      <MacbookFrame width={w} finish={finish}>
        <Wallpaper name="neon">
          <WallpaperTitle size={px(w * 0.06)} />
        </Wallpaper>
      </MacbookFrame>
    </DemoShell>
  );
}

function LockScreen({ width, dark = false }: { width: number; dark?: boolean }) {
  return (
    <div className={`flex h-full flex-col items-center ${dark ? "text-black" : "text-white"}`} style={{ paddingTop: px(width * 0.26) }}>
      <span className="font-medium opacity-80" style={{ fontSize: px(width * 0.055) }}>
        Saturday, December 5
      </span>
      <span className="font-semibold tracking-[-0.04em] tabular-nums" style={{ fontSize: px(width * 0.27), lineHeight: 1 }}>
        9:41
      </span>
      <div className="mt-auto flex w-full items-center justify-between" style={{ padding: `0 ${px(width * 0.12)}px ${px(width * 0.12)}px` }}>
        {[0, 1].map((i) => (
          <span key={i} className="rounded-full bg-white/15 backdrop-blur-md" style={{ width: px(width * 0.15), height: px(width * 0.15) }} />
        ))}
      </div>
    </div>
  );
}

export function IphoneFrameDemo({ compact = false }: { compact?: boolean }) {
  const [finish, setFinish] = useState<IphoneFinish>("black");
  const w = compact ? 200 : 290;
  return (
    <DemoShell
      compact={compact}
      options={[{ id: "black", label: "Black" }, { id: "natural", label: "Natural" }, { id: "white", label: "White" }, { id: "blue", label: "Blue" }] as const}
      value={finish}
      onChange={setFinish}
      label="Finish"
      hint="Status bar, island and home indicator included"
    >
      <IphoneFrame width={w} finish={finish}>
        <Wallpaper name="aurora">
          <LockScreen width={w} />
        </Wallpaper>
      </IphoneFrame>
    </DemoShell>
  );
}

function HomeGrid({ cols }: { cols: number }) {
  return (
    <div className="grid h-full content-start gap-[6%] p-[8%]" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {Array.from({ length: cols * 4 }, (_, i) => (
        <span key={i} className="aspect-square rounded-[24%] bg-white/18 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] backdrop-blur-sm" style={{ opacity: 1 - (i % 7) * 0.06 }} />
      ))}
    </div>
  );
}

export function IpadFrameDemo({ compact = false }: { compact?: boolean }) {
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("landscape");
  const landscape = orientation === "landscape";
  const w = compact ? (landscape ? 360 : 240) : landscape ? 560 : 380;
  return (
    <DemoShell
      compact={compact}
      options={[{ id: "landscape", label: "Landscape" }, { id: "portrait", label: "Portrait" }] as const}
      value={orientation}
      onChange={setOrientation}
      label="Orientation"
      hint="Camera stays on the landscape edge"
    >
      <IpadFrame width={w} orientation={orientation}>
        <Wallpaper name="dusk">
          <HomeGrid cols={landscape ? 6 : 4} />
        </Wallpaper>
      </IpadFrame>
    </DemoShell>
  );
}

const GLASS_TABS = [
  { id: "solid", label: "Solid" },
  { id: "glass", label: "Glass" },
] as const;

/** Shows a window on a wallpaper "desktop" in glass mode so the blur has something to frost. */
function Desk({ glass, children }: { glass: boolean; children: ReactNode }) {
  if (!glass) return <>{children}</>;
  return (
    <div className="relative overflow-hidden rounded-[22px] p-7">
      <Wallpaper name="aurora" />
      <div className="relative">{children}</div>
    </div>
  );
}

function useWindowControls() {
  const [appearance, setAppearance] = useState<FrameAppearance>("auto");
  const [mode, setMode] = useState<"solid" | "glass">("solid");
  const extra = <SegmentedTabs options={GLASS_TABS} value={mode} onChange={setMode} ariaLabel="Material" />;
  return { appearance, setAppearance, glass: mode === "glass", extra };
}

export function BrowserFrameDemo({ compact = false }: { compact?: boolean }) {
  const { appearance, setAppearance, glass, extra } = useWindowControls();
  return (
    <DemoShell compact={compact} options={APPEARANCE_TABS} value={appearance} onChange={setAppearance} label="Appearance" extra={extra} hint="Children render as the page">
      <Desk glass={glass}>
        <BrowserFrame width={compact ? 520 : 720} appearance={appearance} glass={glass} />
      </Desk>
    </DemoShell>
  );
}

const SCRIPT: { cmd?: string; out?: string }[] = [
  { cmd: "npx compose-ui-cli add macbook-frame iphone-frame" },
  { out: "✔ Checking registry" },
  { out: "✔ Installing dependencies" },
  { out: "✔ Created components/showcase/flat-mockups.tsx" },
  { out: "" },
  { out: "Done. Import { MacbookFrame } and drop in a screenshot." },
  { cmd: "npm run dev" },
  { out: "▲ Next.js ready on http://localhost:3000" },
];

/** Types the script out line by line, then loops. Static under reduced motion. */
function useTypedScript() {
  const total = SCRIPT.reduce((n, l) => n + (l.cmd ? l.cmd.length : 1), 0);
  const [step, setStep] = useState(total);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Starts from the finished script (what SSR renders), then loops the typing.
    let s = total;
    let id = 0;
    const tick = () => {
      s = s >= total ? 0 : s + 1;
      setStep(s);
      id = window.setTimeout(tick, s === total ? 3200 : s === 0 ? 300 : s % 11 === 0 ? 120 : 38);
    };
    id = window.setTimeout(tick, 1600);
    return () => window.clearTimeout(id);
  }, [total]);
  return step;
}

export function TerminalFrameDemo({ compact = false }: { compact?: boolean }) {
  const { appearance, setAppearance, glass, extra } = useWindowControls();
  const step = useTypedScript();
  let left = step;
  const lines: ReactNode[] = [];
  for (let i = 0; i < SCRIPT.length && left > 0; i++) {
    const l = SCRIPT[i];
    if (l.cmd) {
      const n = Math.min(left, l.cmd.length);
      left -= n;
      lines.push(
        <TerminalLine key={i} prompt="compose">
          {l.cmd.slice(0, n)}
          {n < l.cmd.length && <span className="ml-px inline-block h-[1.05em] w-[0.55em] translate-y-[0.2em] bg-current" />}
        </TerminalLine>
      );
    } else {
      left -= 1;
      lines.push(
        <TerminalLine key={i} prompt={false} muted={!l.out?.startsWith("✔")}>
          {l.out?.startsWith("✔") ? (
            <>
              <span className="text-emerald-600 dark:text-emerald-400">✔</span>
              {l.out.slice(1)}
            </>
          ) : (
            l.out || " "
          )}
        </TerminalLine>
      );
    }
  }
  return (
    <DemoShell compact={compact} options={APPEARANCE_TABS} value={appearance} onChange={setAppearance} label="Appearance" extra={extra} hint="Use <TerminalLine> for prompt lines">
      <Desk glass={glass}>
        <TerminalFrame width={compact ? 460 : 640} appearance={appearance} glass={glass} title="compose — zsh — 80×24">
          {lines}
        </TerminalFrame>
      </Desk>
    </DemoShell>
  );
}
