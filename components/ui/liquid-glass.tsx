"use client";

import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { GlassSwap } from "./glass-swap";

/* -------------------------------------------------------------------------- */
/* Snell's Law Corner-Weighted Rounded-Rect Displacement Map Generator        */
/* -------------------------------------------------------------------------- */

interface DisplacementMapResult {
  url: string;
  maxDisp: number;
}

const DISPLACEMENT_CACHE = new Map<string, DisplacementMapResult>();
const MAX_CACHE_ENTRIES = 64;

function sdRoundedBox(
  px: number,
  py: number,
  hx: number,
  hy: number,
  r: number
) {
  const qx = Math.abs(px) - hx + r;
  const qy = Math.abs(py) - hy + r;
  const ox = Math.max(qx, 0);
  const oy = Math.max(qy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
}

function buildDisplacementMap(
  width: number,
  height: number,
  radius: number,
  bevel: number
): DisplacementMapResult | null {
  if (typeof document === "undefined" || width <= 4 || height <= 4) {
    return null;
  }

  const clampedR = Math.min(radius, width / 2, height / 2);
  const clampedBevel = Math.max(
    4,
    Math.min(bevel, Math.min(width, height) * 0.46)
  );
  const key = `v4-${Math.round(width)}x${Math.round(height)}-r${Math.round(clampedR)}-b${Math.round(clampedBevel)}`;

  const cached = DISPLACEMENT_CACHE.get(key);
  if (cached) return cached;

  const scale = Math.min(1, 360 / Math.max(width, height));
  const cw = Math.max(64, Math.round(width * scale));
  const ch = Math.max(64, Math.round(height * scale));
  const hx = cw / 2;
  const hy = ch / 2;
  const r = clampedR * scale;
  const bw = Math.max(4, clampedBevel * scale);

  // Silky C2 quintic-sine bevel profile: zero infinite-slope spike at the outer edge
  const H = new Float32Array(cw * ch);
  for (let y = 0; y < ch; y++) {
    const py = y + 0.5 - hy;
    for (let x = 0; x < cw; x++) {
      const px = x + 0.5 - hx;
      const sd = sdRoundedBox(px, py, hx, hy, r);
      const s = -sd;
      if (s <= 0) continue;
      const u = Math.min(1, s / bw);
      const smooth = u * u * u * (u * (u * 6 - 15) + 10);
      H[y * cw + x] = Math.sin(smooth * Math.PI * 0.5);
    }
  }

  // 3 separable Gaussian smoothing passes for buttery-smooth continuous gradients
  let src = H;
  const tmp = new Float32Array(cw * ch);
  let dst = new Float32Array(cw * ch);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < ch; y++) {
      const row = y * cw;
      for (let x = 0; x < cw; x++) {
        const l = x > 0 ? src[row + x - 1] : src[row + x];
        const rVal = x + 1 < cw ? src[row + x + 1] : src[row + x];
        tmp[row + x] = 0.25 * l + 0.5 * src[row + x] + 0.25 * rVal;
      }
    }
    for (let y = 0; y < ch; y++) {
      const ym = y > 0 ? (y - 1) * cw : 0;
      const y0 = y * cw;
      const yp = y + 1 < ch ? (y + 1) * cw : (ch - 1) * cw;
      for (let x = 0; x < cw; x++) {
        dst[y0 + x] = 0.25 * tmp[ym + x] + 0.5 * tmp[y0 + x] + 0.25 * tmp[yp + x];
      }
    }
    const swap = src;
    src = dst;
    dst = swap;
  }
  const H2 = src;

  const gradX = new Float32Array(cw * ch);
  const gradY = new Float32Array(cw * ch);
  let maxGrad = 0.0001;

  for (let y = 0; y < ch; y++) {
    const ym = y > 0 ? y - 1 : 0;
    const yp = y + 1 < ch ? y + 1 : ch - 1;
    const ny = (y + 0.5 - hy) / Math.max(1, hy);
    for (let x = 0; x < cw; x++) {
      const xm = x > 0 ? x - 1 : 0;
      const xp = x + 1 < cw ? x + 1 : cw - 1;
      const nx = (x + 0.5 - hx) / Math.max(1, hx);
      const i = y * cw + x;
      const interior = H2[i];
      const gx = (H2[y * cw + xp] - H2[y * cw + xm]) * 0.55 - nx * interior * 0.032;
      const gy = (H2[yp * cw + x] - H2[ym * cw + x]) * 0.55 - ny * interior * 0.032;
      gradX[i] = gx;
      gradY[i] = gy;
      const mag = Math.hypot(gx, gy);
      if (mag > maxGrad) maxGrad = mag;
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(cw, ch);
  const data = img.data;

  for (let i = 0; i < cw * ch; i++) {
    const o = i * 4;
    const dxNorm = Math.max(-1, Math.min(1, gradX[i] / maxGrad));
    const dyNorm = Math.max(-1, Math.min(1, gradY[i] / maxGrad));
    data[o] = Math.round(128 + dxNorm * 127);
    data[o + 1] = Math.round(128 + dyNorm * 127);
    data[o + 2] = 128;
    data[o + 3] = 255;
  }

  ctx.putImageData(img, 0, 0);
  const maxDisp = Math.min(20, Math.max(9, clampedBevel * 1.05));
  const result = { url: canvas.toDataURL("image/png"), maxDisp };

  if (DISPLACEMENT_CACHE.size >= MAX_CACHE_ENTRIES) {
    const firstKey = DISPLACEMENT_CACHE.keys().next().value;
    if (firstKey) DISPLACEMENT_CACHE.delete(firstKey);
  }
  DISPLACEMENT_CACHE.set(key, result);
  return result;
}

/* -------------------------------------------------------------------------- */
/* Core <LiquidGlass> Reusable Optical Surface                                */
/* -------------------------------------------------------------------------- */

export interface LiquidGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  radius?: number | "full";
  bevel?: number;
  refraction?: number;
  dispersion?: number;
  frost?: number;
  tint?: string;
  surface?: "light" | "dark" | "auto";
  interactive?: boolean;
}

export function LiquidGlass({
  children,
  className,
  style,
  radius = "full",
  bevel = 15,
  refraction = 1.0,
  dispersion = 0.06,
  frost = 1.2,
  tint,
  surface = "auto",
  interactive = true,
  onPointerMove,
  ...props
}: LiquidGlassProps) {
  const rawId = useId().replace(/:/g, "");
  const filterId = `lg-opt-${rawId}`;
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      setSize((prev) =>
        prev.width === w && prev.height === h ? prev : { width: w, height: h }
      );
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const numericRadius =
    radius === "full"
      ? Math.max(12, Math.min(size.width || 48, size.height || 48) / 2)
      : radius;

  const mapData = useMemo(
    () =>
      size.width > 0 && size.height > 0
        ? buildDisplacementMap(size.width, size.height, numericRadius, bevel)
        : null,
    [size.width, size.height, numericRadius, bevel]
  );

  const isDark = surface === "dark";
  // SVG feDisplacementMap maps [0..255] onto [-0.5*scale .. +0.5*scale], so multiply by 2
  const baseScale = (mapData?.maxDisp ?? 14) * 2 * refraction;
  const rScale = baseScale * (1 + dispersion);
  const gScale = baseScale;
  const bScale = baseScale * Math.max(0.2, 1 - dispersion);

  const isClear = frost <= 2;
  const bodyBackground = tint
    ? `linear-gradient(155deg, color-mix(in srgb, ${tint} 18%, rgba(255,255,255,0.14)) 0%, color-mix(in srgb, ${tint} 8%, rgba(255,255,255,0.03)) 100%)`
    : isClear
      ? isDark
        ? "linear-gradient(155deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.015) 50%, rgba(255,255,255,0.06) 100%)"
        : "linear-gradient(155deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.02) 48%, rgba(255,255,255,0.12) 100%)"
      : isDark
        ? "linear-gradient(155deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.06) 55%, rgba(255,255,255,0.12) 100%)"
        : "linear-gradient(155deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.14) 55%, rgba(255,255,255,0.24) 100%)";

  const rimBoxShadow = isDark
    ? "inset 0 1.25px 1px rgba(255,255,255,0.62), inset 0 -1.25px 1.5px rgba(255,255,255,0.22), inset 1px 0 1px rgba(255,255,255,0.24), inset 0 0 14px rgba(0,0,0,0.22), 0 16px 36px -10px rgba(0,0,0,0.58), 0 0 0 0.75px rgba(255,255,255,0.26)"
    : "inset 0 1.25px 1px rgba(255,255,255,0.92), inset 0 -1.25px 1.5px rgba(255,255,255,0.42), inset 1px 0 1px rgba(255,255,255,0.38), inset 0 0 12px rgba(0,0,0,0.08), 0 14px 32px -10px rgba(0,0,0,0.32), 0 0 0 0.75px rgba(255,255,255,0.48)";

  return (
    <div
      ref={hostRef}
      onPointerMove={(e) => {
        if (interactive) {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
          const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
          e.currentTarget.style.setProperty("--lg-mx", `${x.toFixed(1)}%`);
          e.currentTarget.style.setProperty("--lg-my", `${y.toFixed(1)}%`);
        }
        onPointerMove?.(e);
      }}
      style={{
        borderRadius: radius === "full" ? "9999px" : `${radius}px`,
        ...style,
      }}
      className={cn("group/glass relative isolate overflow-hidden", className)}
      {...props}
    >
      {/* Inline SVG Snell's-law RGB Dispersion Filter */}
      {mapData && size.width > 0 && size.height > 0 && (
        <svg aria-hidden="true" className="sr-only h-0 w-0" focusable="false">
          <defs>
            <filter
              id={filterId}
              filterUnits="userSpaceOnUse"
              primitiveUnits="userSpaceOnUse"
              x="0"
              y="0"
              width={size.width}
              height={size.height}
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={mapData.url}
                x="0"
                y="0"
                width={size.width}
                height={size.height}
                preserveAspectRatio="none"
                result="dispMap"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale={rScale}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispR"
              />
              <feColorMatrix
                in="dispR"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="chanR"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale={gScale}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispG"
              />
              <feColorMatrix
                in="dispG"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="chanG"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale={bScale}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispB"
              />
              <feColorMatrix
                in="dispB"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="chanB"
              />
              <feBlend in="chanR" in2="chanG" mode="screen" result="rg" />
              <feBlend in="rg" in2="chanB" mode="screen" result="rgb" />
              <feGaussianBlur in="rgb" stdDeviation="0.45" />
            </filter>
          </defs>
        </svg>
      )}

      {/* Layer 1: Snell's Law Chromatic Refraction directly on crisp backdrop */}
      {mapData && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            backdropFilter: `url(#${filterId}) saturate(165%) contrast(1.06)`,
            WebkitBackdropFilter: `url(#${filterId}) saturate(165%) contrast(1.06)`,
          }}
        />
      )}

      {/* Layer 2: Crystal-clear or frosted optical body */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          background: bodyBackground,
          backdropFilter:
            frost > 0.5
              ? `blur(${frost}px) saturate(150%) brightness(${isDark ? 1.06 : 1.03})`
              : `saturate(135%) brightness(${isDark ? 1.05 : 1.02})`,
          WebkitBackdropFilter:
            frost > 0.5
              ? `blur(${frost}px) saturate(150%) brightness(${isDark ? 1.06 : 1.03})`
              : `saturate(135%) brightness(${isDark ? 1.05 : 1.02})`,
        }}
      />

      {/* Layer 3a: Angled Apple Corner Specular Rim Catchlights */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          padding: "1.5px",
          background:
            "conic-gradient(from 215deg, rgba(255,255,255,0.92) 0deg, rgba(255,255,255,0.16) 70deg, rgba(255,255,255,0.06) 150deg, rgba(255,255,255,0.82) 195deg, rgba(255,255,255,0.14) 265deg, rgba(255,255,255,0.92) 360deg)",
          mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
        }}
      />

      {/* Layer 3b: Double-Bevel Lip + Pointer Specular Sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
        style={{
          boxShadow: rimBoxShadow,
          background: interactive
            ? "radial-gradient(100px circle at var(--lg-mx, 28%) var(--lg-my, 18%), rgb(255 255 255 / var(--lg-light, .28)), transparent 75%)"
            : undefined,
        }}
      />

      {/* Layer 4: Crisp Foreground Content */}
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        {children}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Ready-to-Use Liquid Glass UI Primitives                                    */
/* -------------------------------------------------------------------------- */

export interface LiquidGlassButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "sm" | "md" | "lg" | "icon";
  active?: boolean;
  tint?: string;
  surface?: "light" | "dark" | "auto";
  refraction?: number;
  dispersion?: number;
  frost?: number;
  pull?: boolean;
}

const BUTTON_SIZE_CLASSES: Record<
  NonNullable<LiquidGlassButtonProps["size"]>,
  string
> = {
  sm: "h-8 px-3.5 text-xs",
  md: "h-9 px-4 text-[13px]",
  lg: "h-11 px-5 text-sm",
  icon: "h-10 w-10 p-0",
};

export function LiquidGlassButton({
  children,
  className,
  size = "md",
  active = false,
  tint,
  surface = "auto",
  refraction = 1.0,
  dispersion = 0.06,
  frost = 1.2,
  pull = true,
  style,
  onPointerDown,
  onClick,
  ...props
}: LiquidGlassButtonProps) {
  const stopPull = useRef<(() => void) | undefined>(undefined);
  const dragged = useRef(false);

  useEffect(() => () => stopPull.current?.(), []);

  function beginPull(event: React.PointerEvent<HTMLButtonElement>) {
    onPointerDown?.(event);
    if (event.defaultPrevented || !event.isPrimary || event.button !== 0 || stopPull.current) return;
    dragged.current = false;
    if (!pull || style?.transform || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const button = event.currentTarget;
    const { clientX, clientY, pointerId } = event;
    const move = (movement: PointerEvent) => {
      if (movement.pointerId !== pointerId) return;
      const dx = movement.clientX - clientX;
      const dy = movement.clientY - clientY;
      const x = Math.tanh(dx / 32);
      const y = Math.tanh(dy / 32);
      if (Math.hypot(dx, dy) > 8) dragged.current = true;
      button.style.setProperty("--lg-x", `${x * 10}px`);
      button.style.setProperty("--lg-y", `${y * 8}px`);
      button.style.setProperty("--lg-sx", String(1 + Math.abs(x) * .16 - Math.abs(y) * .07));
      button.style.setProperty("--lg-sy", String(1 + Math.abs(y) * .16 - Math.abs(x) * .07));
    };
    const cleanup = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      window.removeEventListener("blur", cleanup);
      stopPull.current = undefined;
      delete button.dataset.glassPull;
      for (const property of ["--lg-x", "--lg-y", "--lg-sx", "--lg-sy", "--lg-light"]) {
        button.style.removeProperty(property);
      }
    };
    const end = (up: PointerEvent) => {
      if (up.pointerId === pointerId) cleanup();
    };
    stopPull.current = cleanup;
    button.dataset.glassPull = "";
    button.style.setProperty("--lg-light", ".52");
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    window.addEventListener("blur", cleanup);
  }

  return (
    <button
      type="button"
      className={cn(
        "inline-flex cursor-pointer items-center justify-center rounded-full font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-safe:transition-[transform,scale] motion-safe:duration-[470ms] motion-safe:ease-[cubic-bezier(.22,1.45,.36,1)] motion-safe:hover:scale-[1.05] motion-safe:active:scale-[.96] data-[glass-pull]:duration-100 disabled:pointer-events-none disabled:opacity-50",
        pull && "touch-pan-y",
        className
      )}
      style={{
        transform: "translate3d(var(--lg-x, 0px), var(--lg-y, 0px), 0) scale(var(--lg-sx, 1), var(--lg-sy, 1))",
        ...style,
      }}
      onPointerDown={beginPull}
      onClick={(event) => {
        if (event.detail === 0 || !dragged.current) onClick?.(event);
      }}
      {...props}
    >
      <LiquidGlass
        radius="full"
        bevel={size === "icon" ? 14 : 13}
        refraction={refraction}
        dispersion={dispersion}
        frost={frost}
        tint={tint ?? (active ? "#ffffff" : undefined)}
        surface={surface}
        className={cn(
          "inline-flex items-center justify-center gap-1.5",
          BUTTON_SIZE_CLASSES[size]
        )}
      >
        <GlassSwap value={typeof children === "string" ? children : String(active)} className="inline-flex items-center gap-1.5 font-medium tracking-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
          {children}
        </GlassSwap>
      </LiquidGlass>
    </button>
  );
}

export interface LiquidGlassPillProps
  extends React.HTMLAttributes<HTMLDivElement> {
  tint?: string;
  surface?: "light" | "dark" | "auto";
  refraction?: number;
  dispersion?: number;
  frost?: number;
}

export function LiquidGlassPill({
  children,
  className,
  tint,
  surface = "auto",
  refraction = 1.0,
  dispersion = 0.06,
  frost = 1.2,
  ...props
}: LiquidGlassPillProps) {
  return (
    <LiquidGlass
      radius="full"
      bevel={12}
      refraction={refraction}
      dispersion={dispersion}
      frost={frost}
      tint={tint}
      surface={surface}
      className={cn("inline-flex items-center px-3 py-1", className)}
      {...props}
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-medium tracking-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
        {children}
      </span>
    </LiquidGlass>
  );
}

export interface LiquidGlassDockOption<T extends string> {
  id: T;
  label: string;
}

export function LiquidGlassDock<T extends string>({
  options,
  value,
  onChange,
  refraction = 1.0,
  dispersion = 0.06,
  frost = 1.2,
  tint,
  surface = "auto",
  className,
}: {
  options: readonly LiquidGlassDockOption<T>[];
  value: T;
  onChange: (next: T) => void;
  refraction?: number;
  dispersion?: number;
  frost?: number;
  tint?: string;
  surface?: "light" | "dark" | "auto";
  className?: string;
}) {
  return (
    <LiquidGlass
      radius="full"
      bevel={15}
      refraction={refraction}
      dispersion={dispersion}
      frost={frost}
      tint={tint}
      surface={surface}
      className={cn("inline-flex items-center p-1", className)}
    >
      <div className="flex items-center gap-1">
        {options.map((opt) => {
          const isActive = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              className={cn(
                "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium tracking-tight transition-all duration-200",
                isActive
                  ? "bg-white/90 text-zinc-950 shadow-[0_1px_6px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,1)]"
                  : "text-white/92 drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)] hover:bg-white/15 hover:text-white"
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </LiquidGlass>
  );
}

/* -------------------------------------------------------------------------- */
/* Interactive Showcase Demo (Scenic Backdrop, Draggable Lens, Pills & Dock)  */
/* -------------------------------------------------------------------------- */

type BackdropPreset = "scenic" | "aurora" | "obsidian";
type GlassFinish = "clear" | "frosted" | "prismatic";
type DockTab = "home" | "explore" | "studio" | "saved";

const DOCK_OPTIONS: readonly LiquidGlassDockOption<DockTab>[] = [
  { id: "home", label: "Home" },
  { id: "explore", label: "Explore" },
  { id: "studio", label: "Studio" },
  { id: "saved", label: "Saved" },
];

const FINISH_PARAMS: Record<
  GlassFinish,
  { frost: number; refraction: number; dispersion: number; label: string }
> = {
  clear: { frost: 0.45, refraction: 1.15, dispersion: 0.08, label: "Clear" },
  frosted: { frost: 6.5, refraction: 0.75, dispersion: 0.04, label: "Frosted" },
  prismatic: {
    frost: 0.3,
    refraction: 1.45,
    dispersion: 0.18,
    label: "Prismatic",
  },
};

export function LiquidGlassDemo({
  compact = false,
  tint,
  fill = false,
}: {
  compact?: boolean;
  tint?: string;
  /** Fill the parent edge to edge: no own border or radius, height from the parent. */
  fill?: boolean;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragOrigin = useRef<{
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const [backdrop, setBackdrop] = useState<BackdropPreset>("scenic");
  const [finish, setFinish] = useState<GlassFinish>("clear");
  const [dockTab, setDockTab] = useState<DockTab>("studio");
  const [liked, setLiked] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [lensOffset, setLensOffset] = useState({ x: 0, y: 0 });

  const params = FINISH_PARAMS[finish];
  const surface = backdrop === "obsidian" ? "dark" : "light";

  function handleLensPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOrigin.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: lensOffset.x,
      startY: lensOffset.y,
    };
  }

  function handleLensPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragOrigin.current) return;
    const dx = e.clientX - dragOrigin.current.pointerX;
    const dy = e.clientY - dragOrigin.current.pointerY;
    const maxX = Math.max(96, (stageRef.current?.clientWidth ?? 360) * 0.3);
    const maxY = 64;
    setLensOffset({
      x: Math.max(-maxX, Math.min(maxX, dragOrigin.current.startX + dx)),
      y: Math.max(-maxY, Math.min(maxY, dragOrigin.current.startY + dy)),
    });
  }

  function handleLensPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (dragOrigin.current) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      dragOrigin.current = null;
    }
  }

  return (
    <div
      ref={stageRef}
      className={cn(
        "relative flex w-full flex-col justify-between overflow-hidden p-4 select-none",
        fill
          ? cn("h-full", !compact && "min-h-[340px] sm:min-h-[380px] sm:p-5")
          : cn(
              "rounded-[16px] border border-black/[0.08] shadow-sm dark:border-white/[0.1]",
              compact ? "h-[248px] sm:h-[268px]" : "min-h-[348px] sm:min-h-[380px] sm:p-5"
            )
      )}
    >
      {/* Scenic Print or Mesh Backdrop */}
      {backdrop === "scenic" ? (
        <Image
          src="/liquid-glass-street.jpg"
          alt="Chinatown street market backdrop"
          fill
          loading="eager"
          sizes="(max-width: 768px) 100vw, 840px"
          className="pointer-events-none object-cover object-center"
        />
      ) : backdrop === "aurora" ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(62% 72% at 14% 20%, #ff4d6d 0%, transparent 62%), radial-gradient(65% 75% at 86% 24%, #3b82f6 0%, transparent 60%), radial-gradient(60% 70% at 52% 92%, #f59e0b 0%, transparent 65%), linear-gradient(135deg, #1d4ed8 0%, #7c3aed 48%, #db2777 100%)",
          }}
        />
      ) : (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-[#070709]">
          {/* Sculpted monochrome obsidian studio light ribs */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(58% 68% at 18% 18%, rgba(255,255,255,0.16) 0%, transparent 62%), radial-gradient(50% 60% at 82% 78%, rgba(212,175,130,0.16) 0%, transparent 64%), radial-gradient(45% 45% at 50% 50%, rgba(161,161,170,0.09) 0%, transparent 70%), linear-gradient(155deg, #060608 0%, #121216 46%, #08080b 100%)",
            }}
          />
          {/* Subtle architectural ribbed texture so refraction bends crisp lines */}
          <div
            className="absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(112deg, rgba(255,255,255,0.5) 0px, transparent 1px, transparent 18px)",
            }}
          />
          {/* Rich tactile film-grain noise */}
          <div
            className="absolute inset-0 opacity-75 mix-blend-overlay"
            style={{
              backgroundImage: "var(--bevel-noise)",
              backgroundRepeat: "repeat",
            }}
          />
        </div>
      )}

      {/* Typography layer on synthetic backdrops only */}
      {backdrop !== "scenic" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center overflow-hidden"
        >
          <span className="font-sans text-[56px] leading-none font-bold tracking-[-0.04em] text-white/35 sm:text-[74px]">
            Liquid Glass
          </span>
          <span className="mt-1 font-sans text-xs text-white/40">
            Optical Refraction · IOR 1.52
          </span>
        </div>
      )}

      {/* Top Controls */}
      {!compact ? (
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-0.5 rounded-full border border-white/25 bg-black/30 p-0.5 backdrop-blur-md">
            {(["scenic", "aurora", "obsidian"] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setBackdrop(preset)}
                className={cn(
                  "cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium capitalize transition-colors",
                  backdrop === preset
                    ? "bg-white text-zinc-950"
                    : "text-white/88 hover:text-white"
                )}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-0.5 rounded-full border border-white/25 bg-black/30 p-0.5 backdrop-blur-md">
            {(["clear", "frosted", "prismatic"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFinish(mode)}
                className={cn(
                  "cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-colors",
                  finish === mode
                    ? "bg-white text-zinc-950"
                    : "text-white/88 hover:text-white"
                )}
              >
                {FINISH_PARAMS[mode].label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div />
      )}

      {/* Center Interactive Liquid Glass Surface & Controls */}
      <div className="relative z-10 my-auto flex flex-col items-center gap-3 py-2">
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {!compact ? (
            <div
              onPointerDown={handleLensPointerDown}
              onPointerMove={handleLensPointerMove}
              onPointerUp={handleLensPointerUp}
              onPointerCancel={handleLensPointerUp}
              style={{
                transform: `translate3d(${lensOffset.x}px, ${lensOffset.y}px, 0)`,
              }}
              className="cursor-grab touch-none active:cursor-grabbing"
              title="Drag across monastery roof, prayer flags & peaks to inspect corner refraction"
            >
              <LiquidGlass
                radius={20}
                bevel={18}
                refraction={params.refraction}
                dispersion={params.dispersion}
                frost={params.frost}
                tint={tint}
                surface={surface}
                className="px-4 py-2.5"
              >
                <span className="inline-flex items-center gap-2 text-xs font-medium tracking-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 12 12"
                    fill="currentColor"
                    className="h-2.5 w-2.5 opacity-85"
                  >
                    <circle cx="3" cy="3.5" r="1" />
                    <circle cx="9" cy="3.5" r="1" />
                    <circle cx="3" cy="8.5" r="1" />
                    <circle cx="9" cy="8.5" r="1" />
                  </svg>
                  <span>Drag optical tile</span>
                </span>
              </LiquidGlass>
            </div>
          ) : (
            <LiquidGlassPill
              refraction={params.refraction}
              dispersion={params.dispersion}
              frost={params.frost}
              tint={tint}
              surface={surface}
            >
              <span>Liquid Glass Pill</span>
            </LiquidGlassPill>
          )}

          <LiquidGlassPill
            refraction={params.refraction}
            dispersion={params.dispersion}
            frost={params.frost}
            tint={tint}
            surface={surface}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            <span>IOR 1.52</span>
          </LiquidGlassPill>
        </div>

        {/* Liquid Glass Action Buttons & Icon Triggers */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <LiquidGlassButton
            size={compact ? "sm" : "md"}
            tint={tint}
            surface={surface}
            refraction={params.refraction}
            dispersion={params.dispersion}
            frost={params.frost}
          >
            <span>Get Started</span>
          </LiquidGlassButton>

          <LiquidGlassButton
            size={compact ? "sm" : "md"}
            tint={tint}
            surface={surface}
            refraction={params.refraction}
            dispersion={params.dispersion}
            frost={params.frost}
          >
            <span>Inspect Rim</span>
          </LiquidGlassButton>

          <LiquidGlassButton
            size="icon"
            active={liked}
            tint={tint}
            surface={surface}
            refraction={params.refraction}
            dispersion={params.dispersion}
            frost={params.frost}
            onClick={() => setLiked((v) => !v)}
            aria-label={liked ? "Unlike" : "Like"}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill={liked ? "#fb7185" : "none"}
              stroke={liked ? "#fb7185" : "currentColor"}
              strokeWidth="1.5"
              className="h-4 w-4 transition-colors"
            >
              <path d="M8 13.7s-5-3.15-5-6.95A3.1 3.1 0 0 1 8 4.4a3.1 3.1 0 0 1 5 2.35c0 3.8-5 6.95-5 6.95Z" />
            </svg>
          </LiquidGlassButton>

          <LiquidGlassButton
            size="icon"
            active={playing}
            tint={tint}
            surface={surface}
            refraction={params.refraction}
            dispersion={params.dispersion}
            frost={params.frost}
            onClick={() => setPlaying((v) => !v)}
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="currentColor"
                className="h-3.5 w-3.5"
              >
                <rect x="4" y="3.25" width="2.75" height="9.5" rx="0.75" />
                <rect x="9.25" y="3.25" width="2.75" height="9.5" rx="0.75" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="currentColor"
                className="h-3.5 w-3.5 translate-x-[0.5px]"
              >
                <path d="M4.5 3.4a.6.6 0 0 1 .92-.5l6.8 4.6a.6.6 0 0 1 0 1l-6.8 4.6a.6.6 0 0 1-.92-.5V3.4Z" />
              </svg>
            )}
          </LiquidGlassButton>
        </div>
      </div>

      {/* Bottom Floating Liquid Glass Dock */}
      <div className="relative z-10 flex items-center justify-center">
        <LiquidGlassDock
          options={DOCK_OPTIONS}
          value={dockTab}
          onChange={setDockTab}
          tint={tint}
          surface={surface}
          refraction={params.refraction}
          dispersion={params.dispersion}
          frost={params.frost}
        />
      </div>
    </div>
  );
}

export function LiquidGlassCardDemo() {
  return (
    <article className="group relative flat-card rounded-[16px] p-5">
      <LiquidGlassDemo />
    </article>
  );
}

export default LiquidGlass;
