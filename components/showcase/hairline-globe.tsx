"use client";

import { geoOrthographic, geoPath } from "d3-geo";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { flagUrl } from "./globe-flags";
import { isLand, landRings } from "./globe-land-mask";
import { AutoFit, VARIANT_TABS, type MockupVariant } from "./mockup-kit";

/* -------------------------------------------------------------------------- */
/* Hairline Globe                                                              */
/* A dotted earth drawn on one canvas (dots, graticule, arcs, needles) with a  */
/* light DOM layer for labels, flags and value pills. Orthographic projection, */
/* drag with inertia, pauses off-screen and under reduced motion.             */
/* -------------------------------------------------------------------------- */

export type GlobeMarkerKind = "needle" | "pulse" | "flag" | "avatar" | "dot";

export interface GlobeMarker {
  id: string;
  lat: number;
  lng: number;
  /** Text chip next to the marker head. */
  label?: string;
  /** Defaults to the globe's `markerKind`. */
  kind?: GlobeMarkerKind;
  /** Image for `flag` / `avatar` markers (any URL or data URL). */
  image?: string;
  /** Needle length as a fraction of the radius. */
  height?: number;
}

export interface GlobeArc {
  /** Marker id the arc starts at. */
  from: string;
  /** Marker id the arc ends at. */
  to: string;
  /** Value pill at the top of the arc, e.g. "144k req/s". */
  label?: string;
}

export interface HairlineGlobeProps {
  /** Box size in px; the sphere takes ~74% of it so needles and pills fit. */
  size?: number;
  markers?: readonly GlobeMarker[];
  arcs?: readonly GlobeArc[];
  markerKind?: GlobeMarkerKind;
  /** Sphere samples tested against the land mask; ~30% become dots. */
  density?: number;
  /** Dot size in px at the center of the disc. */
  dotSize?: number;
  autoRotate?: boolean;
  /** Degrees per second. Negative spins west. */
  rotationSpeed?: number;
  /** Axial tilt toward the viewer in degrees. */
  tilt?: number;
  /** Longitude facing the viewer at start. */
  initialLng?: number;
  /** Arc peak height as a fraction of the radius. */
  arcAltitude?: number;
  /** Packets travelling along the arcs. */
  arcPackets?: boolean;
  /** Arcs draw themselves in, one after another, when they first connect. */
  arcDrawIn?: boolean;
  /** Dotted line-art, or a shaded sphere with solid landmasses. */
  variant?: "hairline" | "filled";
  /**
   * A soft band of light down the middle of the globe. Markers light up
   * and show their label as they pass through it.
   */
  sweep?: boolean;
  showLabels?: boolean;
  showPills?: boolean;
  showGraticule?: boolean;
  /** Faint dots for land on the far side. */
  xray?: boolean;
  showStars?: boolean;
  draggable?: boolean;
  /** Marker id to swing to the front. */
  focus?: string | null;
  onMarkerClick?: (marker: GlobeMarker) => void;
  className?: string;
}

/* ------------------------------- math ----------------------------------- */

const D2R = Math.PI / 180;
type V3 = [number, number, number];

function toVec(lat: number, lng: number): V3 {
  const p = lat * D2R;
  const l = lng * D2R;
  return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
}

/** Land dots on a Fibonacci sphere: even spacing, no crowding at the poles. */
function buildDots(n: number): Float32Array {
  const out: number[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const x = Math.cos(th) * r;
    const z = Math.sin(th) * r;
    const lat = Math.asin(y) / D2R;
    const lng = Math.atan2(x, z) / D2R;
    if (isLand(lat, lng)) out.push(x, y, z);
  }
  return new Float32Array(out);
}

function slerpArc(a: V3, b: V3, alt: number, steps: number): Float32Array {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const om = Math.acos(dot);
  const so = Math.sin(om) || 1;
  // Longer hops fly higher.
  const peak = alt * Math.min(1, 0.35 + om / 2);
  const pts = new Float32Array((steps + 1) * 3);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const k0 = om < 1e-4 ? 1 - t : Math.sin((1 - t) * om) / so;
    const k1 = om < 1e-4 ? t : Math.sin(t * om) / so;
    const lift = 1 + peak * Math.sin(Math.PI * t);
    pts[i * 3] = (a[0] * k0 + b[0] * k1) * lift;
    pts[i * 3 + 1] = (a[1] * k0 + b[1] * k1) * lift;
    pts[i * 3 + 2] = (a[2] * k0 + b[2] * k1) * lift;
  }
  return pts;
}

function mulberry(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildLandPolys() {
  const coordinates = landRings().map((ring) => [[...ring, ring[0]]]);
  // The Caspian Sea ring follows mainland Eurasia in the bundled coastlines.
  const [caspian] = coordinates.splice(91, 1);
  coordinates[90].push(caspian[0]);
  return { type: "MultiPolygon" as const, coordinates };
}

const dotCache = new Map<number, Float32Array>();
function dotsFor(n: number) {
  let d = dotCache.get(n);
  if (!d) {
    d = buildDots(n);
    dotCache.set(n, d);
  }
  return d;
}

/* ----------------------------- component -------------------------------- */

export function HairlineGlobe({
  size = 360,
  markers = [],
  arcs = [],
  markerKind = "needle",
  density = 14000,
  dotSize = 1.6,
  autoRotate = true,
  rotationSpeed = 9,
  tilt = 16,
  initialLng = 40,
  arcAltitude = 0.32,
  arcPackets = true,
  arcDrawIn = true,
  variant = "hairline",
  sweep = false,
  showLabels = true,
  showPills = true,
  showGraticule = true,
  xray = false,
  showStars = false,
  draggable = true,
  focus = null,
  onMarkerClick,
  className = "",
}: HairlineGlobeProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const markerEls = useRef<(HTMLElement | null)[]>([]);
  const pillEls = useRef<(HTMLElement | null)[]>([]);
  const [grabbing, setGrabbing] = useState(false);

  // View state lives in a ref so the loop never re-renders React.
  const view = useRef({ yaw: -initialLng, tilt, vx: 0, vy: 0, drag: null as null | { x: number; y: number; t: number } });
  const goal = useRef<null | { yaw: number; tilt: number }>(null);

  // Latest props for the loop.
  const opts = useRef({ autoRotate, rotationSpeed, arcPackets, showGraticule, xray, showStars, dotSize, tilt, variant, arcDrawIn, sweep });
  useEffect(() => {
    opts.current = { autoRotate, rotationSpeed, arcPackets, showGraticule, xray, showStars, dotSize, tilt, variant, arcDrawIn, sweep };
  });

  const dots = useMemo(() => dotsFor(Math.round(Math.max(2000, Math.min(40000, density)))), [density]);

  const mk = useMemo(
    () =>
      markers.map((m) => ({
        ...m,
        kind: m.kind ?? markerKind,
        v: toVec(m.lat, m.lng),
        h: m.height ?? ((m.kind ?? markerKind) === "needle" ? 0.14 : (m.kind ?? markerKind) === "flag" ? 0.08 : (m.kind ?? markerKind) === "avatar" ? 0.07 : 0.02),
      })),
    [markers, markerKind]
  );

  const arcGeo = useMemo(() => {
    const byId = new Map(mk.map((m) => [m.id, m]));
    return arcs
      .map((a, i) => {
        const f = byId.get(a.from);
        const t = byId.get(a.to);
        if (!f || !t) return null;
        return { ...a, pts: slerpArc(f.v, t.v, arcAltitude, 64), seed: (i * 0.37) % 1 };
      })
      .filter(Boolean) as { from: string; to: string; label?: string; pts: Float32Array; seed: number }[];
  }, [arcs, mk, arcAltitude]);

  const land = useMemo(() => (variant === "filled" ? buildLandPolys() : null), [variant]);

  const stars = useMemo(() => {
    const rnd = mulberry(7);
    return Array.from({ length: 90 }, () => ({ x: rnd(), y: rnd(), r: rnd() < 0.15 ? 1.4 : 0.8, a: 0.25 + rnd() * 0.5, tw: rnd() * 6 }));
  }, []);

  // Swing a marker to the front.
  useEffect(() => {
    if (!focus) return;
    const m = mk.find((x) => x.id === focus);
    if (!m) return;
    const v = view.current;
    let target = -m.lng;
    // shortest way round
    while (target - v.yaw > 180) target -= 360;
    while (target - v.yaw < -180) target += 360;
    goal.current = { yaw: target, tilt: Math.max(-50, Math.min(50, m.lat * 0.8)) };
  }, [focus, mk]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let ink = "24,24,27";
    // Resolve the themed text colour (may be oklch/lab) to rgb by painting one pixel.
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const readInk = () => {
      if (!probe) return;
      probe.clearRect(0, 0, 1, 1);
      probe.fillStyle = getComputedStyle(root).color;
      probe.fillRect(0, 0, 1, 1);
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
      ink = `${r},${g},${b}`;
    };
    readInk();
    const mo = new MutationObserver(readInk);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });

    const cx = size / 2;
    const cy = size / 2;
    const R = size * 0.37;
    const landProjection = geoOrthographic().scale(R).translate([cx, cy]).clipAngle(90);
    const landPath = geoPath(landProjection, ctx);
    let visible = true;
    let raf = 0;
    let last = performance.now();
    let clock = 0;

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(root);

    const rot = { cy: 1, sy: 0, ct: 1, st: 0 };
    const project = (x: number, y: number, z: number, out: number[]) => {
      // yaw around Y, then tilt around X (top toward viewer for +tilt)
      const X = x * rot.cy + z * rot.sy;
      const Z = -x * rot.sy + z * rot.cy;
      const Y = y * rot.ct - Z * rot.st;
      const Z2 = Z * rot.ct + y * rot.st;
      out[0] = cx + X * R;
      out[1] = cy - Y * R;
      out[2] = Z2;
      return out;
    };
    const P = [0, 0, 0];
    const Q = [0, 0, 0];
    const hits: number[] = [];
    // a point above the surface is visible if in front, or outside the disc
    const seen = (p: number[]) => p[2] > 0 || (p[0] - cx) ** 2 + (p[1] - cy) ** 2 > R * R;

    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      clock += dt;
      const o = opts.current;
      const v = view.current;

      if (goal.current) {
        const g = goal.current;
        v.yaw += (g.yaw - v.yaw) * Math.min(1, dt * 5);
        v.tilt += (g.tilt - v.tilt) * Math.min(1, dt * 5);
        if (Math.abs(g.yaw - v.yaw) < 0.05 && Math.abs(g.tilt - v.tilt) < 0.05) goal.current = null;
      } else if (!v.drag) {
        if (Math.abs(v.vx) > 0.01 || Math.abs(v.vy) > 0.01) {
          v.yaw += v.vx * dt;
          v.tilt = Math.max(-60, Math.min(60, v.tilt + v.vy * dt));
          const k = Math.exp(-dt * 3.2);
          v.vx *= k;
          v.vy *= k;
        } else if (o.autoRotate && !reduced) {
          v.yaw += o.rotationSpeed * dt;
          v.tilt += (o.tilt - v.tilt) * Math.min(1, dt * 0.8);
        }
      }

      rot.cy = Math.cos(v.yaw * D2R);
      rot.sy = Math.sin(v.yaw * D2R);
      rot.ct = Math.cos(v.tilt * D2R);
      rot.st = Math.sin(v.tilt * D2R);

      ctx.clearRect(0, 0, size, size);

      // stars
      if (o.showStars) {
        for (const s of stars) {
          const a = s.a * (0.65 + 0.35 * Math.sin(clock * 1.3 + s.tw));
          ctx.fillStyle = `rgba(${ink},${a.toFixed(3)})`;
          const sx = s.x * size;
          const sy = s.y * size;
          if ((sx - cx) ** 2 + (sy - cy) ** 2 < (R + 4) ** 2) continue;
          ctx.fillRect(sx, sy, s.r, s.r);
        }
      }

      const filled = o.variant === "filled" && land;
      if (filled) {
        // shaded body: light from the upper left
        const body = ctx.createRadialGradient(cx - R * 0.38, cy - R * 0.42, R * 0.05, cx, cy, R);
        body.addColorStop(0, `rgba(${ink},0.02)`);
        body.addColorStop(0.7, `rgba(${ink},0.07)`);
        body.addColorStop(1, `rgba(${ink},0.17)`);
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();
      }

      // disc + rim
      const halo = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.18);
      halo.addColorStop(0, `rgba(${ink},0.06)`);
      halo.addColorStop(1, `rgba(${ink},0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${ink},0.55)`;
      ctx.beginPath();
      ctx.arc(cx, cy, R + 0.5, 0, Math.PI * 2);
      ctx.stroke();

      // graticule: 30° parallels and meridians, near side only
      if (o.showGraticule) {
        ctx.strokeStyle = `rgba(${ink},0.11)`;
        ctx.beginPath();
        for (let lat = -60; lat <= 60; lat += 30) {
          let pen = false;
          for (let lng = -180; lng <= 180; lng += 4) {
            const q = toVec(lat, lng);
            project(q[0], q[1], q[2], P);
            if (P[2] > 0) {
              if (pen) ctx.lineTo(P[0], P[1]);
              else ctx.moveTo(P[0], P[1]);
              pen = true;
            } else pen = false;
          }
        }
        for (let lng = -180; lng < 180; lng += 30) {
          let pen = false;
          for (let lat = -90; lat <= 90; lat += 4) {
            const q = toVec(lat, lng);
            project(q[0], q[1], q[2], P);
            if (P[2] > 0) {
              if (pen) ctx.lineTo(P[0], P[1]);
              else ctx.moveTo(P[0], P[1]);
              pen = true;
            } else pen = false;
          }
        }
        ctx.stroke();
      }

      if (filled) {
        landProjection.rotate([v.yaw, -v.tilt]);
        ctx.beginPath();
        landPath(filled);
        ctx.fillStyle = `rgba(${ink},0.72)`;
        ctx.fill();
        ctx.lineJoin = "round";
        ctx.strokeStyle = `rgba(${ink},0.9)`;
        ctx.stroke();
        // terminator-ish shade toward the limb so the fill reads as a ball
        const shade = ctx.createRadialGradient(cx - R * 0.38, cy - R * 0.42, R * 0.2, cx, cy, R);
        shade.addColorStop(0, "rgba(255,255,255,0)");
        shade.addColorStop(1, `rgba(${ink},0.12)`);
        ctx.fillStyle = shade;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();
      }

      // land dots, bucketed by depth so we only switch fill 4 times
      const ds = o.dotSize;
      for (let bucket = 0; bucket < (filled ? 0 : 4); bucket++) {
        const zMin = bucket / 4;
        const zMax = (bucket + 1) / 4;
        const a = 0.28 + 0.62 * ((bucket + 0.5) / 4);
        ctx.fillStyle = `rgba(${ink},${a.toFixed(3)})`;
        const s = ds * (0.5 + 0.5 * ((bucket + 0.5) / 4));
        const h = s / 2;
        for (let i = 0; i < dots.length; i += 3) {
          project(dots[i], dots[i + 1], dots[i + 2], P);
          if (P[2] < zMin || P[2] >= zMax) continue;
          ctx.fillRect(P[0] - h, P[1] - h, s, s);
        }
      }
      if (o.xray && !filled) {
        ctx.fillStyle = `rgba(${ink},0.07)`;
        for (let i = 0; i < dots.length; i += 3) {
          project(dots[i], dots[i + 1], dots[i + 2], P);
          if (P[2] < 0) ctx.fillRect(P[0] - 0.5, P[1] - 0.5, 1, 1);
        }
      }

      if (o.sweep) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.clip();
        const sweep = ctx.createLinearGradient(cx - R * 0.24, 0, cx + R * 0.24, 0);
        sweep.addColorStop(0, `rgba(${ink},0)`);
        sweep.addColorStop(0.25, `rgba(${ink},0.03)`);
        sweep.addColorStop(0.5, `rgba(${ink},0.12)`);
        sweep.addColorStop(0.75, `rgba(${ink},0.03)`);
        sweep.addColorStop(1, `rgba(${ink},0)`);
        ctx.fillStyle = sweep;
        ctx.fillRect(cx - R * 0.24, cy - R, R * 0.48, R * 2);
        ctx.restore();
      }

      // arcs
      for (let ai = 0; ai < arcGeo.length; ai++) {
        const arc = arcGeo[ai];
        const pts = arc.pts;
        const n = pts.length / 3;
        const grown = o.arcDrawIn && !reduced ? Math.min(1, Math.max(0, (clock - 0.35 - ai * 0.22) / 1.1)) : 1;
        const drawn = 1 - Math.pow(1 - grown, 3);
        const last = Math.round(drawn * (n - 1));
        const el = pillEls.current[ai];
        if (grown <= 0) {
          if (el) el.style.opacity = "0";
          continue;
        }
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(${ink},0.85)`;
        ctx.setLineDash([]);
        ctx.beginPath();
        let pen = false;
        for (let i = 0; i <= last; i++) {
          project(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2], P);
          if (seen(P)) {
            if (pen) ctx.lineTo(P[0], P[1]);
            else ctx.moveTo(P[0], P[1]);
            pen = true;
          } else pen = false;
        }
        ctx.stroke();
        // hidden part, dashed
        ctx.strokeStyle = `rgba(${ink},0.16)`;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        pen = false;
        for (let i = 0; i <= last; i++) {
          project(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2], P);
          if (!seen(P)) {
            if (pen) ctx.lineTo(P[0], P[1]);
            else ctx.moveTo(P[0], P[1]);
            pen = true;
          } else pen = false;
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // leading spark while the arc is still drawing
        if (grown < 1) {
          project(pts[last * 3], pts[last * 3 + 1], pts[last * 3 + 2], P);
          if (seen(P)) {
            ctx.fillStyle = `rgba(${ink},1)`;
            ctx.beginPath();
            ctx.arc(P[0], P[1], 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // packet
        if (o.arcPackets && !reduced && grown >= 1) {
          const t = (clock * 0.32 + arc.seed) % 1;
          const head = Math.floor(t * (n - 1));
          const tail = Math.max(0, head - 9);
          ctx.lineWidth = 2;
          ctx.strokeStyle = `rgba(${ink},1)`;
          ctx.beginPath();
          pen = false;
          for (let i = tail; i <= head; i++) {
            project(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2], P);
            if (seen(P)) {
              if (pen) ctx.lineTo(P[0], P[1]);
              else ctx.moveTo(P[0], P[1]);
              pen = true;
            } else pen = false;
          }
          ctx.stroke();
          ctx.lineWidth = 1;
        }

        // pill at the apex, once the arc has landed
        if (el) {
          const mid = Math.floor(n / 2);
          project(pts[mid * 3], pts[mid * 3 + 1], pts[mid * 3 + 2], P);
          const on = seen(P);
          el.style.transform = `translate3d(${(P[0]).toFixed(1)}px, ${(P[1]).toFixed(1)}px, 0) translate(-50%, -50%)`;
          el.style.opacity = on && grown >= 1 ? "1" : "0";
        }
      }

      // markers: needles + pulses on canvas, heads in DOM
      for (let mi = 0; mi < mk.length; mi++) {
        const m = mk[mi];
        const [x, y, z] = m.v;
        project(x, y, z, P);
        const lift = 1 + m.h;
        project(x * lift, y * lift, z * lift, Q);
        const baseOn = P[2] > 0;
        const headOn = seen(Q) && (baseOn || P[2] > -0.25);
        if (baseOn) {
          // foot ring
          ctx.strokeStyle = `rgba(${ink},0.9)`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(P[0], P[1], 3.2, 3.2 * Math.max(0.2, P[2]), 0, 0, Math.PI * 2);
          ctx.stroke();
          if (m.kind === "pulse" && !reduced) {
            const k = (clock * 0.7 + mi * 0.21) % 1;
            ctx.strokeStyle = `rgba(${ink},${(0.6 * (1 - k)).toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(P[0], P[1], 3 + k * 14, (3 + k * 14) * Math.max(0.2, P[2]), 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        if (headOn && m.kind !== "pulse" && m.kind !== "dot") {
          ctx.strokeStyle = `rgba(${ink},0.9)`;
          ctx.beginPath();
          ctx.moveTo(P[0], P[1]);
          ctx.lineTo(Q[0], Q[1]);
          ctx.stroke();
        }
        // sweep hit: crossing the center of the band lights the marker, then it decays
        let glow = 1;
        if (o.sweep) {
          const dx = (P[0] - cx) / R;
          if (baseOn && Math.abs(dx) < 0.045) hits[mi] = clock;
          const since = clock - (hits[mi] ?? -99);
          glow = Math.exp(-since * 0.9);
          if (baseOn && since < 0.9) {
            const k = since / 0.9;
            ctx.strokeStyle = `rgba(${ink},${(0.7 * (1 - k)).toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(P[0], P[1], 4 + k * 18, (4 + k * 18) * Math.max(0.2, P[2]), 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        const el = markerEls.current[mi];
        if (el) {
          el.style.setProperty("--glow", glow.toFixed(3));
          const anchor = m.kind === "pulse" || m.kind === "dot" ? P : Q;
          const fade = m.kind === "pulse" || m.kind === "dot" ? Math.max(0, Math.min(1, P[2] * 6)) : headOn ? 1 : 0;
          el.style.transform = `translate3d(${anchor[0].toFixed(1)}px, ${anchor[1].toFixed(1)}px, 0)`;
          el.style.opacity = fade.toFixed(2);
          el.style.zIndex = String(Math.round((Q[2] + 1) * 100));
          el.style.pointerEvents = fade > 0.5 ? "auto" : "none";
        }
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      visible = false;
      io.disconnect();
      mo.disconnect();
    };
  }, [size, dots, mk, arcGeo, stars, land]);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
    if ((e.target as HTMLElement).closest("button")) return;
    view.current.drag = { x: e.clientX, y: e.clientY, t: performance.now() };
    view.current.vx = 0;
    view.current.vy = 0;
    goal.current = null;
    e.currentTarget.setPointerCapture(e.pointerId);
    setGrabbing(true);
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const v = view.current;
    const g = v.drag;
    if (!g) return;
    const now = performance.now();
    const k = 180 / (size * 0.37 * Math.PI);
    const dx = (e.clientX - g.x) * k;
    const dy = (e.clientY - g.y) * k;
    v.yaw += dx;
    v.tilt = Math.max(-60, Math.min(60, v.tilt + dy));
    const dts = Math.max(1, now - g.t) / 1000;
    v.vx = dx / dts;
    v.vy = dy / dts;
    g.x = e.clientX;
    g.y = e.clientY;
    g.t = now;
  };
  const onUp = () => {
    const v = view.current;
    if (v.drag && performance.now() - v.drag.t > 80) {
      v.vx = 0;
      v.vy = 0;
    }
    v.drag = null;
    setGrabbing(false);
  };

  return (
    <div
      ref={rootRef}
      className={`relative select-none text-zinc-900 dark:text-zinc-100 ${draggable ? "touch-none" : ""} ${className}`}
      style={{ width: size, height: size, cursor: draggable ? (grabbing ? "grabbing" : "grab") : undefined }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      role="img"
      aria-label={`Globe with ${markers.length} markers${arcs.length ? ` and ${arcs.length} routes` : ""}`}
    >
      <canvas ref={canvasRef} className="absolute inset-0" style={{ width: size, height: size }} />

      {/* value pills */}
      {showPills &&
        arcGeo.map((a, i) =>
          a.label ? (
            <span
              key={`p-${a.from}-${a.to}-${i}`}
              ref={(el) => {
                pillEls.current[i] = el;
              }}
              className="pointer-events-none absolute left-0 top-0 z-[300] flex items-center gap-1 whitespace-nowrap rounded-full border border-zinc-900/80 bg-white px-1.5 py-[1px] font-mono text-[9.5px] leading-[14px] text-zinc-900 opacity-0 transition-opacity duration-200 dark:border-zinc-100/80 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <span className="size-1 rounded-full bg-current" />
              {a.label}
            </span>
          ) : null
        )}

      {/* marker heads */}
      {mk.map((m, i) => (
        <MarkerHead
          key={m.id}
          kind={m.kind}
          label={showLabels ? m.label : undefined}
          image={m.image}
          code={m.kind === "avatar" ? (m.label ?? m.id).split(/\s+/)[0].slice(0, 2) : m.id.slice(0, 3)}
          refCb={(el) => {
            markerEls.current[i] = el;
          }}
          onClick={onMarkerClick ? () => onMarkerClick(markers[i]) : undefined}
        />
      ))}
    </div>
  );
}

function MarkerHead({
  kind,
  label,
  image,
  refCb,
  onClick,
  code,
}: {
  kind: GlobeMarkerKind;
  label?: string;
  image?: string;
  refCb: (el: HTMLElement | null) => void;
  onClick?: () => void;
  code?: string;
}) {
  const [broken, setBroken] = useState(false);
  const chip = label ? (
    <span style={{ opacity: "var(--glow, 1)" }} className="whitespace-nowrap rounded-[4px] border border-zinc-900/15 bg-white/90 px-1 font-mono text-[9.5px] leading-[14px] text-zinc-700 backdrop-blur-[2px] dark:border-white/15 dark:bg-zinc-950/85 dark:text-zinc-300">
      {label}
    </span>
  ) : null;

  let head: ReactNode;
  if (kind === "flag") {
    head = image && !broken ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={image} alt="" draggable={false} onError={() => setBroken(true)} className="h-[14px] w-[21px] max-w-none shrink-0 rounded-[2px] object-cover shadow-[0_1px_2px_rgba(0,0,0,0.25)] ring-1 ring-zinc-900/30 dark:ring-white/30" />
    ) : (
      <span className="flex h-[12px] min-w-[18px] items-center justify-center rounded-[2px] border border-current bg-white px-0.5 font-mono text-[7px] font-semibold uppercase leading-none dark:bg-zinc-950">
        {code ?? ""}
      </span>
    );
  } else if (kind === "avatar") {
    head = (
      <span
        className="relative block size-[22px] shrink-0 overflow-hidden rounded-full border border-white bg-zinc-200 ring-1 ring-zinc-900/70 transition-transform duration-150 dark:border-zinc-950 dark:bg-zinc-800 dark:ring-white/70"
        style={{ transform: "scale(calc(0.72 + var(--glow, 1) * 0.38))" }}
      >
        {image && !broken ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" draggable={false} onError={() => setBroken(true)} className="size-full object-cover grayscale-[35%]" />
        ) : (
          <span className="flex size-full items-center justify-center font-mono text-[8px] font-semibold uppercase">{code ?? ""}</span>
        )}
      </span>
    );
  } else if (kind === "needle") {
    head = <span className="block size-[7px] rounded-full border border-current bg-white dark:bg-zinc-950" />;
  } else {
    head = <span className="block size-[5px] rounded-full bg-current" />;
  }

  const style: CSSProperties = { opacity: 0, willChange: "transform, opacity" };
  const Tag = onClick ? "button" : "span";
  return (
    <Tag
      ref={refCb as never}
      type={onClick ? "button" : undefined}
      onClick={onClick}
      style={style}
      className="absolute left-0 top-0 text-zinc-900 transition-opacity duration-200 dark:text-zinc-100"
    >
      <span className="absolute left-0 top-0 flex -translate-x-1/2 -translate-y-1/2 items-center">{head}</span>
      {chip && (
        <span className={`absolute left-0 top-0 ${kind === "flag" ? "translate-x-[14px]" : kind === "avatar" ? "translate-x-[15px]" : "translate-x-[8px]"} -translate-y-1/2`}>{chip}</span>
      )}
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/* Presets + demo with a controls panel                                        */
/* -------------------------------------------------------------------------- */

export const EDGE_REGIONS: GlobeMarker[] = [
  { id: "fra1", lat: 50.1, lng: 8.7, label: "fra1" },
  { id: "iad1", lat: 38.9, lng: -77.4, label: "iad1" },
  { id: "gru1", lat: -23.5, lng: -46.6, label: "gru1" },
  { id: "bom1", lat: 19.1, lng: 72.9, label: "bom1" },
  { id: "sin1", lat: 1.35, lng: 103.8, label: "sin1" },
  { id: "nrt1", lat: 35.7, lng: 139.7, label: "nrt1" },
  { id: "syd1", lat: -33.9, lng: 151.2, label: "syd1" },
  { id: "cpt1", lat: -33.9, lng: 18.4, label: "cpt1" },
];

export const EDGE_ROUTES: GlobeArc[] = [
  { from: "fra1", to: "bom1", label: "212k req/s" },
  { from: "bom1", to: "sin1", label: "98k req/s" },
  { from: "sin1", to: "syd1", label: "61k req/s" },
  { from: "sin1", to: "nrt1", label: "174k req/s" },
  { from: "iad1", to: "fra1", label: "340k req/s" },
  { from: "iad1", to: "gru1", label: "47k req/s" },
  { from: "fra1", to: "cpt1", label: "23k req/s" },
];

const COUNTRIES: [string, number, number, string][] = [
  ["in", 21, 78, "India"], ["jp", 36, 138, "Japan"], ["us", 39, -98, "USA"], ["br", -10, -52, "Brazil"],
  ["de", 51, 10, "Germany"], ["gb", 54, -2, "UK"], ["fr", 46, 2, "France"], ["ca", 57, -100, "Canada"],
  ["au", -25, 134, "Australia"], ["za", -29, 24, "S. Africa"], ["ng", 9, 8, "Nigeria"], ["eg", 26, 30, "Egypt"],
  ["mx", 23, -102, "Mexico"], ["ar", -34, -64, "Argentina"], ["kr", 36, 128, "Korea"], ["id", -2, 118, "Indonesia"],
  ["sa", 24, 45, "Saudi"], ["tr", 39, 35, "Türkiye"], ["se", 62, 15, "Sweden"], ["nz", -41, 174, "NZ"],
  ["ke", 0, 38, "Kenya"], ["cl", -31, -71, "Chile"], ["es", 40, -4, "Spain"], ["it", 43, 12, "Italy"],
];

export const COUNTRY_FLAGS: GlobeMarker[] = COUNTRIES.map(([code, lat, lng, name]) => ({
  id: code,
  lat,
  lng,
  label: name,
  kind: "flag",
  image: flagUrl(code),
}));

const PEOPLE: [string, number, number, number][] = [
  ["Aarav · Pune", 18.5, 73.9, 12], ["Mei · Taipei", 25, 121.5, 5], ["Lukas · Berlin", 52.5, 13.4, 13],
  ["Sofia · Lisbon", 38.7, -9.1, 9], ["Kwame · Accra", 5.6, -0.2, 14], ["Isabela · São Paulo", -23.5, -46.6, 16],
  ["Diego · Bogotá", 4.7, -74.1, 33], ["Hana · Tokyo", 35.7, 139.7, 20], ["Noah · Toronto", 43.7, -79.4, 59],
  ["Amara · Nairobi", -1.3, 36.8, 23], ["Liam · Sydney", -33.9, 151.2, 52], ["Zoe · Austin", 30.3, -97.7, 25],
  ["Omar · Dubai", 25.2, 55.3, 60], ["Elena · Madrid", 40.4, -3.7, 47],
];

/** Demo people. Faces come from i.pravatar.cc; swap `image` for your own avatars. */
export const PEOPLE_MARKERS: GlobeMarker[] = PEOPLE.map(([label, lat, lng, img], i) => ({
  id: `p${i}`,
  lat,
  lng,
  label,
  kind: "avatar",
  image: `https://i.pravatar.cc/80?img=${img}`,
}));

type DemoMode = "routes" | "flags" | "people" | "pulse";
const MODE_TABS: readonly { id: DemoMode; label: string }[] = [
  { id: "routes", label: "Routes" },
  { id: "flags", label: "Flags" },
  { id: "people", label: "People" },
  { id: "pulse", label: "Pulse" },
];

function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => set(!on)}
      aria-pressed={on}
      className="flex h-7 items-center justify-between gap-2 rounded-[6px] border border-zinc-900/10 px-2 text-[11px] text-zinc-600 transition-colors hover:border-zinc-900/25 dark:border-white/10 dark:text-zinc-400 dark:hover:border-white/25"
    >
      <span>{label}</span>
      <span className={`relative h-3 w-5 rounded-full border transition-colors ${on ? "border-zinc-900 bg-zinc-900 dark:border-zinc-100 dark:bg-zinc-100" : "border-zinc-900/30 dark:border-white/30"}`}>
        <span
          className={`absolute top-1/2 size-2 -translate-y-1/2 rounded-full transition-[left] duration-200 ${on ? "left-[9px] bg-white dark:bg-zinc-900" : "left-[1px] bg-zinc-900/40 dark:bg-white/40"}`}
        />
      </span>
    </button>
  );
}

/** Hairline slider row: the filled part of the row is the value. */
function Range({ label, value, min, max, step = 1, set, fmt }: { label: string; value: number; min: number; max: number; step?: number; set: (n: number) => void; fmt?: (n: number) => string }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="relative flex h-7 cursor-ew-resize items-center justify-between overflow-hidden rounded-[6px] border border-zinc-900/10 px-2 text-[11px] text-zinc-600 dark:border-white/10 dark:text-zinc-400">
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 border-r border-zinc-900/30 bg-zinc-900/[0.04] dark:border-white/30 dark:bg-white/[0.05]"
        style={{ width: `${pct}%` }}
      />
      <span className="relative">{label}</span>
      <span className="relative font-mono tabular-nums text-zinc-800 dark:text-zinc-200">{fmt ? fmt(value) : value}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="absolute inset-0 cursor-ew-resize opacity-0"
        aria-label={label}
      />
    </label>
  );
}

export function HairlineGlobeDemo({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<DemoMode>("routes");
  const [size, setSize] = useState(340);
  const [speed, setSpeed] = useState(9);
  const [alt, setAlt] = useState(0.32);
  const [tilt, setTilt] = useState(16);
  const [density, setDensity] = useState(14000);
  const [auto, setAuto] = useState(true);
  const [stars, setStars] = useState(false);
  const [sweep, setSweep] = useState(true);
  const [grid, setGrid] = useState(true);
  const [xray, setXray] = useState(false);
  const [labels, setLabels] = useState(true);
  const [focus, setFocus] = useState<string | null>(null);
  const [variant, setVariant] = useState<MockupVariant>("hairline");

  if (compact) {
    return <HairlineGlobe size={260} markers={EDGE_REGIONS} arcs={EDGE_ROUTES} showPills={false} />;
  }

  const markers =
    mode === "flags" ? COUNTRY_FLAGS : mode === "people" ? PEOPLE_MARKERS : mode === "pulse" ? EDGE_REGIONS.map((m) => ({ ...m, kind: "pulse" as const })) : EDGE_REGIONS;
  const arcs = mode === "flags" || mode === "people" ? [] : mode === "pulse" ? EDGE_ROUTES.map((a) => ({ ...a, label: undefined })) : EDGE_ROUTES;

  return (
    <div className="@container w-full">
    <div className="flex w-full flex-col items-center gap-3 @[540px]:flex-row @[540px]:items-start @[540px]:justify-center">
      <div className="flex w-full min-w-0 flex-1 flex-col items-center gap-2">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <SegmentedTabs options={MODE_TABS} value={mode} onChange={(m) => { setMode(m); setFocus(null); }} ariaLabel="Globe markers" />
          <SegmentedTabs options={VARIANT_TABS} value={variant} onChange={setVariant} ariaLabel="Globe style" />
        </div>
        <AutoFit>
          <HairlineGlobe
              size={size}
              variant={variant}
              markers={markers}
              arcs={arcs}
              rotationSpeed={speed}
              arcAltitude={alt}
              tilt={tilt}
              density={density}
              autoRotate={auto}
              showStars={stars}
              sweep={mode === "people" && sweep}
              showGraticule={grid}
              xray={xray}
              showLabels={labels}
              focus={focus}
              onMarkerClick={(m) => setFocus(m.id)}
            />
        </AutoFit>
        <span className="text-[11px] text-zinc-500 dark:text-zinc-400">Drag to spin · click a marker to bring it forward</span>
      </div>

      <div className="bevel-frame-outer w-full max-w-[230px] shrink-0 rounded-[12px] p-1 @[540px]:w-[200px]">
        <div className="bevel-frame-inner flex flex-col gap-1.5 rounded-[8px] p-2.5">
          <span className="px-0.5 pb-0.5 text-[11px] font-medium text-zinc-800 dark:text-zinc-200">Controls</span>
          <Range label="Size" value={size} min={240} max={520} step={10} set={setSize} fmt={(n) => `${n}px`} />
          <Range label="Dots" value={density} min={4000} max={30000} step={1000} set={setDensity} fmt={(n) => `${Math.round(n / 1000)}k`} />
          <Range label="Speed" value={speed} min={-30} max={30} set={setSpeed} fmt={(n) => `${n}°/s`} />
          <Range label="Tilt" value={tilt} min={-40} max={40} set={setTilt} fmt={(n) => `${n}°`} />
          <Range label="Altitude" value={alt} min={0.05} max={0.8} step={0.01} set={setAlt} fmt={(n) => n.toFixed(2)} />
          <Toggle label="Auto rotate" on={auto} set={setAuto} />
          <Toggle label="Labels" on={labels} set={setLabels} />
          <Toggle label="Graticule" on={grid} set={setGrid} />
          <Toggle label="X-ray far side" on={xray} set={setXray} />
          <Toggle label="Stars" on={stars} set={setStars} />
          {mode === "people" && <Toggle label="Sweep" on={sweep} set={setSweep} />}
        </div>
      </div>
    </div>
    </div>
  );
}
