"use client";

/**
 * ComposeUI Wallet: a stitched leather wallet with cards tucked in its pocket.
 * Hover lifts the cards, clicking one pulls it out on a spring and rolls the
 * balance to it, and the eye button masks every amount. A small WebGL2 shader
 * gives the front cover a padded look that puffs when a card moves.
 */

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle";

export type WalletNetwork = "visa" | "mastercard" | "amex";
export type WalletFinish = "onyx" | "cognac" | "sand";
export type WalletPeek = "hover" | "always" | "none";
export type WalletLayout = "start" | "center";

export interface WalletCard {
  id: string;
  label: string;
  network: WalletNetwork;
  last4: string;
  balance: number;
  expiry?: string;
  tone?: string;
  ink?: string;
}

export interface WalletProps {
  cards?: WalletCard[];
  finish?: WalletFinish;
  peek?: WalletPeek;
  layout?: WalletLayout;
  label?: string;
  holder?: string;
  currency?: string;
  locale?: string;
  defaultHidden?: boolean;
  onSelect?: (id: string | null) => void;
  onHiddenChange?: (hidden: boolean) => void;
  className?: string;
}

export const DEMO_WALLET_CARDS: WalletCard[] = [
  {
    id: "everyday",
    label: "Everyday",
    network: "visa",
    last4: "4021",
    balance: 1240.5,
    expiry: "08/29",
    tone: "linear-gradient(155deg, #86e0f2 0%, #3bb4d6 45%, #1a86ae 100%)",
  },
  {
    id: "travel",
    label: "Travel",
    network: "mastercard",
    last4: "7754",
    balance: 760.39,
    expiry: "02/28",
    tone: "linear-gradient(155deg, #6383ff 0%, #2b50f0 50%, #1736c2 100%)",
  },
  {
    id: "savings",
    label: "Savings",
    network: "amex",
    last4: "1009",
    balance: 200,
    expiry: "11/30",
    tone: "linear-gradient(155deg, #64646a 0%, #2e2e33 55%, #19191b 100%)",
  },
];

/* Real damped-spring curves, sampled into CSS linear() so the browser runs them on the compositor. */
function spring(stiffness: number, damping: number) {
  const dt = 1 / 600;
  let x = 0;
  let v = 0;
  let t = 0;
  const samples: number[] = [0];
  while (t < 3) {
    v += (-stiffness * (x - 1) - damping * v) * dt;
    x += v * dt;
    t += dt;
    if (Math.round(t * 600) % 10 === 0) samples.push(x);
    if (Math.abs(x - 1) < 0.0015 && Math.abs(v) < 0.01) break;
  }
  samples[samples.length - 1] = 1;
  return {
    ms: Math.round(t * 1000),
    ease: `linear(${samples.map((s) => Math.round(s * 1000) / 1000).join(", ")})`,
  };
}

const POP = spring(320, 19);
const BOUNCE = spring(210, 14);
const SETTLE = spring(170, 22);

const FINISHES: Record<
  WalletFinish,
  { back: [string, string]; pocket: [string, string]; stitch: string; ink: string; muted: string; rim: string; grain: number }
> = {
  onyx: {
    back: ["#3b3b3f", "#141416"],
    pocket: ["#444448", "#1a1a1c"],
    stitch: "#9c9ca2",
    ink: "#f4f4f5",
    muted: "rgba(244,244,245,0.55)",
    rim: "rgba(255,255,255,0.22)",
    grain: 0.42,
  },
  cognac: {
    back: ["#80492a", "#3a1d0e"],
    pocket: ["#91552f", "#4a2512"],
    stitch: "#e2bd86",
    ink: "#fbeee0",
    muted: "rgba(251,238,224,0.6)",
    rim: "rgba(255,220,190,0.28)",
    grain: 0.38,
  },
  sand: {
    back: ["#e6dfd2", "#b9ad97"],
    pocket: ["#eee8dc", "#c4b8a2"],
    stitch: "#7a6447",
    ink: "#2b241a",
    muted: "rgba(43,36,26,0.55)",
    rim: "rgba(255,255,255,0.75)",
    grain: 0.32,
  },
};

const SIZE = 328;
const HEIGHT = 322;
const CARD_W = 264;
const CARD_H = 160;
const P_LOW = 164;
const P_HIGH = 146;
const P_TOP = `M0,${P_LOW} H6 C30,${P_LOW} 22,${P_HIGH} 48,${P_HIGH} H${SIZE - 48} C${SIZE - 22},${P_HIGH} ${SIZE - 30},${P_LOW} ${SIZE - 6},${P_LOW} H${SIZE}`;
const POCKET_PATH = `${P_TOP} V${HEIGHT - 64} A64,64 0 0 1 ${SIZE - 64},${HEIGHT} H64 A64,64 0 0 1 0,${HEIGHT - 64} Z`;

const BACK_STITCH = `M64,11 H${SIZE - 64} A53,53 0 0 1 ${SIZE - 11},64 V${HEIGHT - 64} A53,53 0 0 1 ${SIZE - 64},${HEIGHT - 11} H64 A53,53 0 0 1 11,${HEIGHT - 64} V64 A53,53 0 0 1 64,11 Z`;

const ROLL_EASE = "cubic-bezier(0.34, 1.56, 0.64, 1)";

function RollingNumber({ value, stagger = 35 }: { value: string; stagger?: number }) {
  const chars = value.split("");
  return (
    <span className="cw-roll" aria-label={value}>
      {chars.map((ch, i) => {
        const fromRight = chars.length - 1 - i;
        if (!/[0-9]/.test(ch)) {
          return (
            <span key={`s${i}`} aria-hidden="true" className="cw-roll-sym">
              {ch}
            </span>
          );
        }
        const d = Number(ch);
        return (
          <span key={`d${fromRight}`} aria-hidden="true" className="cw-roll-digit">
            <span className="cw-roll-ghost">0</span>
            <span className="cw-roll-window">
              <span
                className="cw-roll-strip"
                style={{
                  transform: `translateY(${-d * 1.15}em)`,
                  transition: `transform 700ms ${ROLL_EASE} ${fromRight * stagger}ms`,
                }}
              >
                {Array.from({ length: 10 }, (_, n) => (
                  <span key={n}>{n}</span>
                ))}
              </span>
            </span>
          </span>
        );
      })}
    </span>
  );
}

function Stitch({ d, thread, filter }: { d: string; thread: string; filter: string }) {
  return (
    <g>
      <path d={d} fill="none" stroke="#000" strokeOpacity="0.38" strokeWidth="3.4" />
      <path d={d} fill="none" stroke="#fff" strokeOpacity="0.07" strokeWidth="1.2" transform="translate(0 1.8)" />
      <g filter={filter}>
        <path d={d} fill="none" stroke={thread} strokeWidth="2.3" strokeDasharray="6.5 4.5" strokeLinecap="round" />
      </g>
    </g>
  );
}

function NetworkMark({ network }: { network: WalletNetwork }) {
  if (network === "mastercard") {
    return (
      <svg viewBox="0 0 38 24" className="cw-mark" style={{ width: 38, height: 24 }} aria-hidden="true">
        <circle cx="12" cy="12" r="12" fill="#eb001b" />
        <circle cx="26" cy="12" r="12" fill="#f79e1b" />
        <path d="M19 2.25A12 12 0 0 1 19 21.75A12 12 0 0 1 19 2.25Z" fill="#ff5f00" />
      </svg>
    );
  }
  if (network === "amex") {
    return (
      <span className="cw-mark cw-amex" aria-hidden="true">
        AMEX
      </span>
    );
  }
  return (
    <span className="cw-mark cw-visa" aria-hidden="true">
      VISA
    </span>
  );
}

function Chip() {
  return (
    <svg viewBox="0 0 34 26" width="34" height="26" aria-hidden="true">
      <defs>
        <linearGradient id="cw-chip" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e3a6" />
          <stop offset="0.5" stopColor="#d8b45c" />
          <stop offset="1" stopColor="#b98f3a" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="33" height="25" rx="5" fill="url(#cw-chip)" stroke="rgba(0,0,0,0.25)" />
      <path d="M0.5 9H11M0.5 17H11M23 9H33.5M23 17H33.5M11 4.5V21.5M23 4.5V21.5M11 13H23" stroke="rgba(80,55,10,0.45)" fill="none" />
    </svg>
  );
}

function EyeGlyph({ off, id }: { off: boolean; id: string }) {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff" />
        <path d="M3.5 20.5 20.5 3.5" stroke="#000" strokeWidth="5" className="cw-eye-slash" data-on={off || undefined} />
      </mask>
      <g mask={`url(#${id})`}>
        <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="2.8" className="cw-eye-pupil" data-on={off || undefined} />
      </g>
      <path d="M3.5 20.5 20.5 3.5" className="cw-eye-slash" data-on={off || undefined} />
    </svg>
  );
}

const LIP_FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uBulge;
out vec4 outColor;

float topEdge(float x) {
  return mix(${P_LOW}.0, ${P_HIGH}.0, smoothstep(6.0, 48.0, x) * (1.0 - smoothstep(${SIZE - 48}.0, ${SIZE - 6}.0, x)));
}
float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float dist(vec2 p) {
  float dw = -sdRoundBox(p - uRes * 0.5, uRes * 0.5, 64.0);
  return smin(dw, p.y - topEdge(p.x), 18.0);
}
float height(vec2 p) {
  float t = clamp((p.y - topEdge(p.x)) / 52.0, 0.0, 1.0);
  return 1.0 - (1.0 - t) * (1.0 - t);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x / uDpr, uRes.y - gl_FragCoord.y / uDpr);
  float d = dist(p);
  if (d <= 0.0) { outColor = vec4(0.0); return; }
  float amp = 7.0 * uBulge;
  float hx = (height(p + vec2(1.0, 0.0)) - height(p - vec2(1.0, 0.0))) * 0.5 * amp;
  float hy = (height(p + vec2(0.0, 1.0)) - height(p - vec2(0.0, 1.0))) * 0.5 * amp;
  vec3 n = normalize(vec3(-hx, -hy, 1.0));
  vec3 l = normalize(vec3(-0.45, -0.75, 0.9));
  float diff = dot(n, l) - l.z;
  vec3 h = normalize(l + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(n, h), 0.0), 40.0) - pow(h.z, 40.0);
  float light = diff * 1.2 + max(spec, 0.0) * 0.3;
  float side = min(p.x, uRes.x - p.x);
  float edge = smoothstep(0.0, 1.2, d) * smoothstep(14.0, 58.0, side) * smoothstep(0.0, 40.0, uRes.y - p.y);
  float a = clamp(abs(light) * (light > 0.0 ? 0.75 : 1.0), 0.0, 0.32) * edge;
  outColor = light > 0.0 ? vec4(vec3(a), a) : vec4(0.0, 0.0, 0.0, a);
}`;

const LIP_VERT = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

/* WebGL2 shading that makes the front cover read as padded leather; it puffs a little when a card moves. */
function CoverBulge({
  kickRef,
}: {
  kickRef: { current: ((amount: number) => void) | null };
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", { premultipliedAlpha: true, antialias: true });
    if (!canvas || !gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(SIZE * dpr);
    canvas.height = Math.round(HEIGHT * dpr);

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, LIP_VERT);
    const fs = compile(gl.FRAGMENT_SHADER, LIP_FRAG);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.useProgram(prog);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    gl.uniform2f(u("uRes"), SIZE, HEIGHT);
    gl.uniform1f(u("uDpr"), dpr);
    const uBulge = u("uBulge");
    gl.viewport(0, 0, canvas.width, canvas.height);

    let x = 0;
    let v = 0;
    let target = 0;
    let holdUntil = 0;
    let raf = 0;
    let last = 0;

    const draw = () => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uBulge, 1 + x);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - (last || now)) / 1000) || 1 / 60;
      last = now;
      const holding = now < holdUntil;
      if (!holding) target = 0;
      const k = holding ? 380 : 210;
      const c = holding ? 24 : 10;
      for (let i = 0; i < 4; i++) {
        v += (-k * (x - target) - c * v) * (dt / 4);
        x += v * (dt / 4);
      }
      draw();
      if (holding || Math.abs(x) > 0.004 || Math.abs(v) > 0.05) raf = requestAnimationFrame(step);
      else {
        x = 0;
        v = 0;
        draw();
        raf = 0;
      }
    };

    kickRef.current = (amount) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      target = amount;
      holdUntil = performance.now() + 120;
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(step);
      }
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      kickRef.current = null;
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [kickRef]);

  return <canvas ref={canvasRef} className="cw-lip" aria-hidden="true" />;
}

export function Wallet({
  cards = DEMO_WALLET_CARDS,
  finish = "onyx",
  peek = "hover",
  layout = "center",
  label = "Total Balance",
  holder,
  currency = "USD",
  locale = "en-US",
  defaultHidden = false,
  onSelect,
  onHiddenChange,
  className = "",
}: WalletProps) {
  const uid = useId().replace(/:/g, "");
  const f = FINISHES[finish];
  const [selectedId, setSelected] = useState<string | null>(null);
  const [hovering, setHovering] = useState(false);
  const [hoverCard, setHoverCard] = useState<string | null>(null);
  const [hidden, setHidden] = useState(defaultHidden);
  const lipRef = useRef<((amount: number) => void) | null>(null);

  const fmt = new Intl.NumberFormat(locale, { style: "currency", currency });
  const total = cards.reduce((sum, c) => sum + c.balance, 0);
  const active = cards.find((c) => c.id === selectedId) ?? null;
  const selected = active?.id ?? null;
  const amount = fmt.format(active ? active.balance : total);
  const peeking = !selected && (peek === "always" || (peek === "hover" && hovering));
  const n = cards.length;

  const select = (id: string | null) => {
    setSelected(id);
    lipRef.current?.(id ? 0.45 : 0.25);
    onSelect?.(id);
  };

  const cardStyle = (card: WalletCard, i: number): CSSProperties => {
    const rest = 24 + i * Math.round(56 / Math.max(1, n - 1));
    const depth = n - 1 - i;
    let y = 0;
    let scale = 1;
    let delay = 0;
    let curve = BOUNCE;
    if (selected) {
      if (card.id === selected) {
        y = -128 - rest;
        scale = 1.03;
        curve = POP;
      } else {
        y = 18;
        delay = 40 + i * 30;
        curve = SETTLE;
      }
    } else if (hidden) {
      y = 22;
      delay = i * 30;
      curve = SETTLE;
    } else if (peeking) {
      y = -(22 + depth * 26) - (hoverCard === card.id ? 10 : 0);
      delay = depth * 35;
    } else {
      y = -(12 + depth * 18);
      delay = depth * 35;
    }
    return {
      top: rest,
      left: (SIZE - CARD_W) / 2,
      zIndex: i + 1,
      background: card.tone ?? DEMO_WALLET_CARDS[i % DEMO_WALLET_CARDS.length].tone,
      color: card.ink ?? "#ffffff",
      transform: `translateY(${y}px) scale(${scale})`,
      transition: `transform ${curve.ms}ms ${curve.ease} ${delay}ms, filter 300ms ease ${delay}ms`,
      filter: selected && card.id !== selected ? "brightness(0.82)" : "none",
    };
  };

  return (
    <div
      className={`cw-wallet ${className}`}
      data-finish={finish}
      style={{ "--cw-ink": f.ink, "--cw-muted": f.muted, "--cw-rim": f.rim } as CSSProperties}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovering(true);
      }}
      onPointerLeave={() => {
        setHovering(false);
        setHoverCard(null);
      }}
      onFocus={() => setHovering(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovering(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && selected) select(null);
      }}
    >
      <style href="compose-wallet" precedence="default">
        {CSS}
      </style>

      <svg className="cw-back" viewBox={`0 0 ${SIZE} ${HEIGHT}`} aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}b`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={SIZE * 0.4} y2={HEIGHT}>
            <stop offset="0" stopColor={f.back[0]} />
            <stop offset="1" stopColor={f.back[1]} />
          </linearGradient>
          <radialGradient id={`${uid}s`} cx="0.22" cy="0.08" r="0.7">
            <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}w`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity="0.5" />
            <stop offset="1" stopColor="#000" stopOpacity="0.15" />
          </linearGradient>
          <filter id={`${uid}g`} filterUnits="userSpaceOnUse" x="0" y="0" width={SIZE} height={HEIGHT} colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="7" stitchTiles="stitch" result="noise" />
            <feDiffuseLighting in="noise" surfaceScale="1.1" diffuseConstant="0.95" lightingColor="#ffffff" result="relief">
              <feDistantLight azimuth="235" elevation="52" />
            </feDiffuseLighting>
            <feComposite in="relief" in2="SourceGraphic" operator="in" />
          </filter>
          <filter id={`${uid}t`} x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="0.75" result="blur" />
            <feSpecularLighting in="blur" surfaceScale="3" specularConstant="1.1" specularExponent="14" lightingColor="#ffffff" result="spec">
              <feDistantLight azimuth="235" elevation="48" />
            </feSpecularLighting>
            <feComposite in="spec" in2="SourceAlpha" operator="in" result="shine" />
            <feComposite in="SourceGraphic" in2="shine" operator="arithmetic" k1="0" k2="1" k3="0.75" k4="0" result="lit" />
            <feDropShadow in="lit" dx="0" dy="0.9" stdDeviation="0.55" floodColor="#000" floodOpacity="0.75" />
          </filter>
        </defs>
        <rect width={SIZE} height={HEIGHT} rx="64" fill={`url(#${uid}b)`} />
        <rect width={SIZE} height={HEIGHT} rx="64" fill="#000" filter={`url(#${uid}g)`} opacity={f.grain} style={{ mixBlendMode: "soft-light" }} />
        <rect width={SIZE} height={HEIGHT} rx="64" fill={`url(#${uid}s)`} />
        <rect x="24" y="18" width={SIZE - 48} height={P_HIGH} rx="40" fill={`url(#${uid}w)`} />
        <Stitch d={BACK_STITCH} thread={f.stitch} filter={`url(#${uid}t)`} />
        <rect x="0.75" y="0.75" width={SIZE - 1.5} height={HEIGHT - 1.5} rx="63.25" fill="none" stroke={f.rim} strokeWidth="1.5" />
      </svg>

      <ToggleGroup
        aria-label="Cards"
        orientation="vertical"
        className="cw-cards"
        value={selected ? [selected] : []}
        onValueChange={(v) => select(v[v.length - 1] ?? null)}
      >
        {cards.map((card, i) => (
          <Toggle
            key={card.id}
            value={card.id}
            aria-label={`${card.label} card ending ${card.last4}`}
            className="cw-card"
            style={cardStyle(card, i)}
            onPointerEnter={() => setHoverCard(card.id)}
            onPointerLeave={() => setHoverCard((h) => (h === card.id ? null : h))}
          >
            <span className="cw-gloss" aria-hidden="true" />
            <span className="cw-card-top">
              <NetworkMark network={card.network} />
              <span className="cw-card-amt" data-hidden={hidden || undefined}>
                <span aria-hidden={hidden}>{fmt.format(card.balance)}</span>
                <span aria-hidden="true">{"••••••"}</span>
              </span>
            </span>
            <span className="cw-card-mid" aria-hidden="true">
              <Chip />
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.8">
                <path d="M8.5 7.5a6.5 6.5 0 0 1 0 9M12 5a10 10 0 0 1 0 14M5 10a2.6 2.6 0 0 1 0 4" />
              </svg>
            </span>
            <span className="cw-card-bottom" aria-hidden="true">
              <span className="cw-card-label">{card.label}</span>
              <span className="cw-num">•••• •••• •••• {card.last4}</span>
              <span className="cw-meta">
                <span>{holder}</span>
                <span>{card.expiry}</span>
              </span>
            </span>
          </Toggle>
        ))}
      </ToggleGroup>

      <div className="cw-pocket-wrap">
        <svg className="cw-pocket" viewBox={`0 0 ${SIZE} ${HEIGHT}`} aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}r`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={SIZE} y2="0">
              <stop offset="0.02" stopColor={f.rim} stopOpacity="0" />
              <stop offset="0.16" stopColor={f.rim} />
              <stop offset="0.84" stopColor={f.rim} />
              <stop offset="0.98" stopColor={f.rim} stopOpacity="0" />
            </linearGradient>
            <clipPath id={`${uid}c`}>
              <path d={POCKET_PATH} />
            </clipPath>
            <clipPath id={`${uid}a`}>
              <rect x="16" y="0" width={SIZE - 32} height={P_LOW} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${uid}a)`}>
            <path d={P_TOP} fill="none" stroke="#000" strokeOpacity="0.5" strokeWidth="8" transform="translate(0 -2)" style={{ filter: "blur(5px)" }} />
          </g>
          <path d={POCKET_PATH} fill={`url(#${uid}b)`} />
          <path d={POCKET_PATH} fill="#000" filter={`url(#${uid}g)`} opacity={f.grain} style={{ mixBlendMode: "soft-light" }} />
          <g clipPath={`url(#${uid}c)`}>
            <rect width={SIZE} height={HEIGHT} rx="64" fill={`url(#${uid}s)`} />
            <path d={P_TOP} fill="none" stroke="#000" strokeOpacity="0.22" strokeWidth="10" transform="translate(0 8)" style={{ filter: "blur(5px)" }} />
            <Stitch d={BACK_STITCH} thread={f.stitch} filter={`url(#${uid}t)`} />
            <rect x="0.75" y="0.75" width={SIZE - 1.5} height={HEIGHT - 1.5} rx="63.25" fill="none" stroke={f.rim} strokeWidth="1.5" />
          </g>
          <path d={P_TOP} fill="none" stroke={`url(#${uid}r)`} strokeWidth="1.5" transform="translate(0 0.75)" />
        </svg>
        <CoverBulge kickRef={lipRef} />

        <div className="cw-balance" data-layout={layout}>
          <div className="cw-balance-head">
            <span key={active?.id ?? (hidden ? "hidden" : "total")} className="cw-balance-label">
              {active ? `${active.label} · ${active.last4}` : hidden ? "View Balance" : label}
            </span>
            <Toggle
              aria-label="Hide balance"
              className="cw-eye"
              pressed={hidden}
              onPressedChange={(p) => {
                setHidden(p);
                onHiddenChange?.(p);
              }}
            >
              <EyeGlyph off={hidden} id={`${uid}e`} />
            </Toggle>
          </div>
          <div className="cw-amount" data-hidden={hidden || undefined}>
            <span className="cw-amount-value" aria-hidden={hidden}>
              <RollingNumber value={amount} stagger={28} />
            </span>
            <span className="cw-amount-mask" aria-hidden="true">
              {"••••••"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const CSS = `
.cw-wallet {
  position: relative;
  width: ${SIZE}px;
  height: ${HEIGHT}px;
  flex: none;
  isolation: isolate;
  font-family: var(--font-geist-sans, ui-sans-serif, system-ui, sans-serif);
  -webkit-tap-highlight-color: transparent;
}
.cw-wallet::after {
  content: "";
  position: absolute;
  inset: 18px 14px -6px;
  z-index: -1;
  border-radius: 64px;
  background: rgba(0, 0, 0, 0.55);
  filter: blur(22px);
  opacity: 0.55;
}
.cw-back, .cw-pocket {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.cw-wallet .cw-cards[data-slot="toggle-group"] {
  position: absolute;
  inset: 0;
  display: block;
  padding: 0;
}
.cw-wallet .cw-card[data-slot="toggle"] {
  position: absolute;
  display: block;
  width: ${CARD_W}px;
  height: ${CARD_H}px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 18px;
  overflow: hidden;
  text-align: left;
  cursor: pointer;
  transform-origin: 50% 100%;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.5),
    inset 0 0 0 1px rgba(255, 255, 255, 0.12),
    inset 0 -1px 0 rgba(0, 0, 0, 0.25),
    0 -2px 10px rgba(0, 0, 0, 0.28),
    0 1px 2px rgba(0, 0, 0, 0.3);
  will-change: transform;
}
.cw-wallet .cw-card[data-slot="toggle"]:hover:not([data-disabled]) { background-color: transparent; }
.cw-wallet .cw-card[data-slot="toggle"]:focus-visible {
  outline: 2px solid var(--cw-ink);
  outline-offset: 3px;
}
.cw-gloss {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(115deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.06) 32%, transparent 48%),
    radial-gradient(120% 80% at 100% 120%, rgba(0,0,0,0.25), transparent 60%);
}
.cw-card-top {
  position: absolute;
  top: 8px;
  left: 16px;
  right: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 26px;
}
.cw-card-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.01em;
  opacity: 0.85;
  text-shadow: 0 1px 1px rgba(0,0,0,0.2);
}
.cw-card-amt {
  display: grid;
  justify-items: end;
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  opacity: 0.85;
  text-shadow: 0 1px 1px rgba(0,0,0,0.2);
}
.cw-card-amt > * {
  grid-area: 1 / 1;
  transition: opacity 220ms ease, filter 320ms ease;
}
.cw-card-amt > :last-child { opacity: 0; filter: blur(4px); letter-spacing: 0.08em; }
.cw-card-amt[data-hidden] > :first-child { opacity: 0; filter: blur(4px); }
.cw-card-amt[data-hidden] > :last-child { opacity: 1; filter: none; }
.cw-mark { filter: drop-shadow(0 1px 1px rgba(0,0,0,0.25)); }
.cw-visa {
  font-size: 21px;
  font-weight: 900;
  font-style: italic;
  letter-spacing: -0.02em;
  line-height: 1;
}
.cw-amex {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.12em;
  padding: 4px 6px;
  border-radius: 4px;
  border: 1.5px solid currentColor;
  line-height: 1;
}
.cw-card-mid {
  position: absolute;
  top: 54px;
  left: 18px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.cw-card-bottom {
  position: absolute;
  left: 18px;
  right: 18px;
  bottom: 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.cw-num {
  font-family: var(--font-geist-mono, ui-monospace, monospace);
  font-size: 14px;
  letter-spacing: 0.06em;
  text-shadow: 0 1px 1px rgba(0,0,0,0.25);
}
.cw-meta {
  display: flex;
  justify-content: space-between;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.12em;
  opacity: 0.8;
}
.cw-pocket-wrap {
  position: absolute;
  inset: 0;
  z-index: 20;
  pointer-events: none;
}
.cw-lip {
  position: absolute;
  top: 0;
  left: 0;
  width: ${SIZE}px;
  height: ${HEIGHT}px;
  pointer-events: none;
}
.cw-balance {
  position: absolute;
  left: 46px;
  right: 44px;
  bottom: 46px;
  color: var(--cw-ink);
  pointer-events: auto;
}
.cw-balance[data-layout="center"] {
  left: 30px;
  right: 30px;
  bottom: 26px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.cw-balance[data-layout="center"] .cw-balance-head { display: contents; }
.cw-balance[data-layout="center"] .cw-amount { order: 1; margin-top: 0; justify-items: center; }
.cw-balance[data-layout="center"] .cw-balance-label { order: 2; margin-top: 2px; }
.cw-balance[data-layout="center"] .cw-eye { order: 3; margin-top: 16px; }
.cw-balance-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 26px;
}
.cw-balance-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--cw-muted);
  letter-spacing: -0.01em;
  text-shadow: 0 -1px 0 rgba(0,0,0,0.35), 0 1px 0 rgba(255,255,255,0.08);
  animation: cw-in 420ms ${POP.ease} both;
}
@keyframes cw-in {
  from { opacity: 0; filter: blur(4px); transform: translateY(5px); }
  to { opacity: 1; filter: blur(0); transform: none; }
}
.cw-wallet .cw-eye[data-slot="toggle"] {
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  color: var(--cw-ink);
  opacity: 0.72;
  background: linear-gradient(180deg, rgba(255,255,255,0.12), rgba(0,0,0,0.16));
  box-shadow:
    0 0 0 1px rgba(0,0,0,0.28),
    0 1px 2px rgba(0,0,0,0.4),
    0 3px 6px -2px rgba(0,0,0,0.35),
    inset 0 1px 0 var(--cw-rim);
  transition: opacity 160ms ease, box-shadow 200ms ease, transform 420ms ${POP.ease};
}
.cw-wallet .cw-eye[data-slot="toggle"]:hover:not([data-disabled]) {
  background: linear-gradient(180deg, rgba(255,255,255,0.16), rgba(0,0,0,0.12));
  opacity: 1;
}
.cw-wallet .cw-eye[data-slot="toggle"][data-pressed] {
  opacity: 0.9;
  background: linear-gradient(180deg, rgba(0,0,0,0.2), rgba(255,255,255,0.04));
  box-shadow:
    0 0 0 1px rgba(0,0,0,0.3),
    inset 0 1px 3px rgba(0,0,0,0.5),
    0 1px 0 var(--cw-rim);
}
.cw-wallet .cw-eye[data-slot="toggle"]:active { transform: scale(0.88); }
.cw-wallet .cw-eye[data-slot="toggle"]:focus-visible { outline: 2px solid var(--cw-ink); outline-offset: 2px; }
.cw-eye-slash {
  stroke-dasharray: 25 40;
  stroke-dashoffset: 25;
  opacity: 0;
  transition: stroke-dashoffset 380ms ${POP.ease}, opacity 0ms linear 380ms;
}
.cw-eye-slash[data-on] { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset 380ms ${POP.ease}, opacity 0ms; }
.cw-eye-pupil {
  transform-origin: 12px 12px;
  transition: transform 420ms ${BOUNCE.ease};
}
.cw-eye-pupil[data-on] { transform: scale(0.55); }
.cw-amount {
  display: grid;
  margin-top: 2px;
  font-size: 42px;
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 1.1;
  text-shadow: 0 -1px 0 rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.1);
}
.cw-amount > * {
  grid-area: 1 / 1;
  transition: opacity 260ms ease, filter 360ms ease, transform 520ms ${BOUNCE.ease};
}
.cw-amount-mask {
  opacity: 0;
  filter: blur(8px);
  transform: translateY(8px);
  letter-spacing: 0.04em;
}
.cw-amount[data-hidden] .cw-amount-value { opacity: 0; filter: blur(10px); transform: translateY(-8px); }
.cw-amount[data-hidden] .cw-amount-mask { opacity: 1; filter: blur(0); transform: none; }
.cw-roll { display: inline-flex; align-items: baseline; line-height: 1.15em; font-variant-numeric: tabular-nums; }
.cw-roll-sym { display: inline-block; height: 1.15em; line-height: 1.15em; white-space: pre; }
.cw-roll-digit { position: relative; display: inline-block; line-height: 1.15em; }
.cw-roll-ghost { visibility: hidden; }
.cw-roll-window { position: absolute; inset: 0; overflow: hidden; }
.cw-roll-strip { position: absolute; inset: 0 0 auto 0; display: flex; flex-direction: column; }
.cw-roll-strip > span { height: 1.15em; text-align: center; }
@media (prefers-reduced-motion: reduce) {
  .cw-wallet .cw-card[data-slot="toggle"], .cw-amount > * { transition-duration: 1ms !important; }
  .cw-balance-label { animation: none; }
}
`;
