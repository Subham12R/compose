"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import SegmentedTabs from "@/components/ui/segmented-tabs";

/* -------------------------------------------------------------------------- */
/* Live Orb: a voice-assistant face. A sphere with two pill eyes that ride on  */
/* its surface (they foreshorten near the rim), wander, follow the pointer,    */
/* blink and squint while speaking.                                            */
/* -------------------------------------------------------------------------- */

export type LiveOrbVariant = "auto" | "custom" | "webgl";
export type LiveOrbState = "idle" | "listening" | "thinking" | "speaking";

export interface LiveOrbProps {
  variant?: LiveOrbVariant;
  state?: LiveOrbState;
  /** Fill for variant="custom". */
  color?: string;
  /** Four shader colours for variant="webgl". */
  colors?: readonly [string, string, string, string];
  /** Eye colour. Defaults to whichever of black/white reads best on the fill. */
  eyeColor?: string;
  size?: number;
  /** Eyes track the pointer when it moves nearby. */
  followPointer?: boolean;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_WEBGL: readonly [string, string, string, string] = ["#6d5efc", "#7ce8cc", "#f2a7dc", "#a5b4fc"];

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function readableEye(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.32 ? "#0a0a0b" : "#ffffff";
}

/* ------------------------------ WebGL fill ------------------------------- */

const VERT = `attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

// Domain-warped simplex fbm: a marbled, slowly churning fluid.
const FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime, uEnergy;
uniform vec2 uLook;
uniform vec3 uA, uB, uC, uD;
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.); const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.; vec4 s1=floor(b1)*2.+1.; vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.); m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p){float f=0.,a=.5;for(int i=0;i<3;i++){f+=a*snoise(p);p=p*1.9+vec3(1.7,9.2,.3);a*=.5;}return f;}
void main(){
  vec2 uv=vUv*2.-1.;
  float t=uTime;
  vec2 st=uv*.62+uLook*.08;
  vec2 q=vec2(fbm(vec3(st,t*.1)),fbm(vec3(st+vec2(5.2,1.3),t*.1)));
  vec2 r=vec2(fbm(vec3(st+1.8*q+vec2(1.7,9.2),t*.14)),fbm(vec3(st+1.8*q+vec2(8.3,2.8),t*.14)));
  float f=fbm(vec3(st+(1.6+uEnergy*.8)*r,t*.08));
  vec3 col=uA;
  col=mix(col,uD,smoothstep(-.2,.35,q.y)*.55);
  col=mix(col,uB,smoothstep(.12,.42,f)*.85);
  col=mix(col,uC,smoothstep(.15,.5,r.x)*.7);
  float streak=smoothstep(.75,1.,abs(sin((f+r.y)*4.)));
  col=mix(col,vec3(1.),streak*.1);
  float d=length(uv);
  col*=1.-smoothstep(.55,1.,d)*.2;
  col+=pow(max(0.,1.-length(uv-vec2(-.38,.42))),3.)*.2;
  gl_FragColor=vec4(col,1.);
}`;

function useOrbShader(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  enabled: boolean,
  colors: readonly string[],
  live: RefObject<{ energy: number; lookX: number; lookY: number }>,
) {
  const colorsRef = useRef(colors);
  useEffect(() => {
    colorsRef.current = colors;
  }, [colors]);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: false, antialias: true });
    if (!gl) return;
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uTime = u("uTime"), uEnergy = u("uEnergy"), uLook = u("uLook");
    const uCols = [u("uA"), u("uB"), u("uC"), u("uD")];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let clock = 7.3;
    let last = performance.now();
    let raf = 0;
    let visible = true;
    const draw = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const lv = live.current;
      clock += dt * (0.55 + lv.energy * 1.6);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(uTime, clock);
      gl.uniform1f(uEnergy, lv.energy);
      gl.uniform2f(uLook, lv.lookX, lv.lookY);
      colorsRef.current.forEach((hex, i) => gl.uniform3fv(uCols[i], hexToRgb(hex)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduced && visible) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    });
    io.observe(canvas);
    raf = requestAnimationFrame(draw);

    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      // Keep the context (StrictMode re-runs this on the same canvas); free GPU objects.
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [enabled, canvasRef, live]);
}

/* ------------------------------- Orb face -------------------------------- */

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function LiveOrb({
  variant = "auto",
  state = "idle",
  color = "#6d5efc",
  colors = DEFAULT_WEBGL,
  eyeColor,
  size = 180,
  followPointer = true,
  className = "",
  style,
}: LiveOrbProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const eyeRefs = useRef<(HTMLSpanElement | null)[]>([null, null]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const live = useRef({ energy: 0.2, lookX: 0, lookY: 0 });
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useOrbShader(canvasRef, variant === "webgl", colors, live);

  useEffect(() => {
    const root = rootRef.current;
    const body = bodyRef.current;
    if (!root || !body) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const R = size / 2;
    const eyeW = size * 0.058;
    const eyeH = size * 0.21;
    const gap = size * 0.175;

    const pointer = { x: 0, y: 0, at: -1e9, dirty: false };
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.dirty = true;
    };
    if (followPointer) window.addEventListener("pointermove", onMove, { passive: true });

    const look = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
    let nextSaccade = 0;
    let nextBlink = performance.now() + rand(1200, 3200);
    let blinkStart = -1;
    let doubleBlink = false;
    let energy = 0.2;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let pointerTarget: { x: number; y: number } | null = null;

    const place = (now: number, dt: number) => {
      const s = stateRef.current;
      const sec = now / 1000;

      // Where to look.
      if (pointer.dirty) {
        pointer.dirty = false;
        const r = root.getBoundingClientRect();
        const dx = pointer.x - (r.left + r.width / 2);
        const dy = pointer.y - (r.top + r.height / 2);
        const dist = Math.hypot(dx, dy);
        if (dist < Math.max(520, size * 3)) {
          const k = Math.min(1, dist / (size * 1.4));
          pointerTarget = { x: (dx / (dist || 1)) * k, y: (dy / (dist || 1)) * k };
          pointer.at = now;
        }
      }
      const tracking = pointerTarget && now - pointer.at < 1800 && s !== "thinking";
      if (tracking && pointerTarget) {
        look.tx = pointerTarget.x;
        look.ty = pointerTarget.y;
      } else if (s === "thinking") {
        look.tx = Math.sin(sec * 1.4) * 0.7;
        look.ty = -0.55 + Math.sin(sec * 2.1) * 0.08;
      } else if (s === "listening") {
        look.tx = Math.sin(sec * 0.6) * 0.12;
        look.ty = -0.05;
      } else if (now > nextSaccade) {
        // Idle / speaking: quick saccades to a new spot, then hold.
        const roam = s === "speaking" ? 0.35 : 0.85;
        look.tx = rand(-roam, roam);
        look.ty = rand(-roam * 0.55, roam * 0.55);
        if (Math.random() < 0.3) {
          look.tx = 0;
          look.ty = 0;
        }
        nextSaccade = now + rand(900, 2600);
      }

      // Critically damped spring toward the target (snappy like real saccades).
      const stiff = tracking ? 170 : 260;
      const damp = 2 * Math.sqrt(stiff);
      look.vx += ((look.tx - look.x) * stiff - look.vx * damp) * dt;
      look.vy += ((look.ty - look.y) * stiff - look.vy * damp) * dt;
      look.x += look.vx * dt;
      look.y += look.vy * dt;

      // Voice energy.
      const speakAmp = Math.abs(Math.sin(sec * 7.3) * 0.6 + Math.sin(sec * 3.1) * 0.4 + Math.sin(sec * 13.7) * 0.15);
      const targetEnergy =
        s === "speaking" ? 0.35 + speakAmp * 0.65 : s === "thinking" ? 0.75 : s === "listening" ? 0.4 : 0.15;
      energy += (targetEnergy - energy) * Math.min(1, dt * (s === "speaking" ? 18 : 4));
      live.current.energy = energy;
      live.current.lookX = look.x;
      live.current.lookY = look.y;

      // Blink.
      let lid = 1;
      if (blinkStart < 0 && now > nextBlink && s !== "thinking") {
        blinkStart = now;
        doubleBlink = Math.random() < 0.22;
      }
      if (blinkStart >= 0) {
        const dur = 150;
        const e = now - blinkStart;
        const total = doubleBlink ? dur * 2 + 60 : dur;
        const local = e < dur ? e : doubleBlink && e > dur + 60 ? e - dur - 60 : -1;
        if (local >= 0 && local < dur) lid = 0.08 + Math.abs(local / dur - 0.5) * 2 * 0.92;
        if (e > total) {
          blinkStart = -1;
          nextBlink = now + rand(2200, 5200);
        }
      }

      // Body: breathing, voice pulse.
      const breath =
        s === "listening" ? 1 + Math.sin(sec * 2.4) * 0.025 : s === "speaking" ? 1 + speakAmp * 0.035 : 1 + Math.sin(sec * 1.3) * 0.008;
      body.style.transform = `scale(${breath.toFixed(4)})`;

      // Eyes ride the sphere: centre offset, then foreshorten near the rim.
      const squint = s === "speaking" ? 1 - speakAmp * 0.28 : s === "listening" ? 1.06 : 1;
      const cx = look.x * R * 0.5;
      const cy = look.y * R * 0.42;
      eyeRefs.current.forEach((eye, i) => {
        if (!eye) return;
        const ex = cx + (i === 0 ? -gap / 2 : gap / 2);
        const nx = Math.max(-0.97, Math.min(0.97, ex / R));
        const ny = Math.max(-0.97, Math.min(0.97, cy / R));
        const fx = Math.sqrt(1 - nx * nx);
        const fy = Math.sqrt(1 - ny * ny);
        const tilt = nx * 10;
        eye.style.width = `${eyeW.toFixed(2)}px`;
        eye.style.height = `${eyeH.toFixed(2)}px`;
        eye.style.transform = `translate(${(ex - eyeW / 2).toFixed(2)}px, ${(cy - eyeH / 2).toFixed(2)}px) rotate(${tilt.toFixed(2)}deg) scale(${(fx * 0.92 + 0.08).toFixed(3)}, ${(lid * squint * (fy * 0.9 + 0.1)).toFixed(3)})`;
      });
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      place(now, dt);
      if (!reduced && visible) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf && !reduced) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(root);
    raf = requestAnimationFrame(frame);

    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [size, followPointer]);

  const fill =
    variant === "custom" ? color : variant === "webgl" ? colors[0] : undefined;
  const eyes = eyeColor ?? (variant === "auto" ? undefined : variant === "webgl" ? "#0a0a0b" : readableEye(color));

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label={`Assistant orb, ${state}`}
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size, ...style }}
    >
      {/* Listening halo */}
      <span
        aria-hidden="true"
        className={`lo-halo pointer-events-none absolute inset-0 rounded-full ${state === "listening" ? "opacity-100" : "opacity-0"}`}
        style={{ color: variant === "auto" ? undefined : fill }}
      />
      <div
        ref={bodyRef}
        onPointerDown={(e) => {
          // Restart the squash animation on every press.
          const el = e.currentTarget;
          el.classList.remove("lo-boop");
          void el.offsetWidth;
          el.classList.add("lo-boop");
        }}
        className={`relative size-full cursor-pointer overflow-hidden rounded-full ${
          variant === "auto"
            ? "bg-zinc-900 text-white dark:bg-[#f2f2f2] dark:text-[#0a0a0a]"
            : ""
        }`}
        style={{
          background: variant === "auto" ? undefined : fill,
          color: eyes,
          boxShadow:
            "inset 0 -10px 24px -10px rgba(0,0,0,0.22), inset 0 8px 18px -10px rgba(255,255,255,0.35), 0 18px 40px -18px rgba(0,0,0,0.55)",
        }}
      >
        {variant === "webgl" && (
          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
        )}
        <div className="absolute left-1/2 top-1/2">
          {[0, 1].map((i) => (
            <span
              key={i}
              ref={(el) => {
                eyeRefs.current[i] = el;
              }}
              aria-hidden="true"
              className="absolute left-0 top-0 rounded-full bg-current will-change-transform"
              style={{
                width: size * 0.058,
                height: size * 0.21,
                transform: `translate(${Math.round((i === 0 ? -size * 0.0875 : size * 0.0875) - size * 0.029)}px, ${Math.round(-size * 0.105)}px)`,
              }}
            />
          ))}
        </div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: LO_STYLES }} />
    </div>
  );
}

const LO_STYLES = `
.lo-boop{animation:lo-boop 520ms cubic-bezier(.34,1.56,.64,1);}
@keyframes lo-boop{0%{scale:1}25%{scale:.9 .94}55%{scale:1.05 1.02}100%{scale:1}}
.lo-halo{transition:opacity 400ms ease;color:#a1a1aa;}
.lo-halo::before,.lo-halo::after{content:"";position:absolute;inset:0;border-radius:9999px;border:1.5px solid currentColor;opacity:0;animation:lo-ring 2.2s cubic-bezier(.22,1,.36,1) infinite;}
.lo-halo::after{animation-delay:1.1s;}
@keyframes lo-ring{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.35);opacity:0}}
@media (prefers-reduced-motion: reduce){.lo-boop,.lo-halo::before,.lo-halo::after{animation:none!important;}}
`;

/* --------------------------------- Demo ---------------------------------- */

const STATES: readonly { id: LiveOrbState; label: string }[] = [
  { id: "idle", label: "Idle" },
  { id: "listening", label: "Listen" },
  { id: "thinking", label: "Think" },
  { id: "speaking", label: "Speak" },
];

const SWATCHES = ["#6d5efc", "#0ea5e9", "#10b981", "#f97316", "#f43f5e"] as const;

export function LiveOrbDemo({ compact = false }: { compact?: boolean }) {
  const [state, setState] = useState<LiveOrbState>("idle");
  const [custom, setCustom] = useState<string>(SWATCHES[0]);
  const size = compact ? 92 : 150;

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className={`flex flex-wrap items-start justify-center ${compact ? "gap-5" : "gap-8"}`}>
        {(
          [
            { variant: "auto", label: "Auto" },
            { variant: "custom", label: "Custom" },
            { variant: "webgl", label: "WebGL" },
          ] as const
        ).map(({ variant, label }) => (
          <figure key={variant} className="flex flex-col items-center gap-3">
            <LiveOrb variant={variant} color={custom} state={state} size={size} />
            <figcaption className="text-[12px] text-zinc-500 dark:text-zinc-400">{label}</figcaption>
          </figure>
        ))}
      </div>
      {!compact && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <SegmentedTabs options={STATES} value={state} onChange={setState} ariaLabel="Orb state" />
          <div className="bevel-pill flex items-center gap-1.5 rounded-full px-2 py-1.5" role="radiogroup" aria-label="Custom colour">
            {SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={custom === c}
                aria-label={c}
                onClick={() => setCustom(c)}
                className={`size-4 cursor-pointer rounded-full transition-transform duration-200 hover:scale-125 ${
                  custom === c ? "scale-110 ring-2 ring-zinc-900/70 ring-offset-1 ring-offset-white dark:ring-white/80 dark:ring-offset-zinc-900" : ""
                }`}
                style={{ background: c }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
