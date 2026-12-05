"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { visibleLoop } from "@/lib/use-in-view";

/* -------------------------------------------------------------------------- */
/* Code Diff                                                                   */
/* -------------------------------------------------------------------------- */

type DiffKind = "ctx" | "add" | "del";
interface DiffLine {
  kind: DiffKind;
  text: string;
  oldNo?: number;
  newNo?: number;
}

const DIFF: readonly DiffLine[] = [
  { kind: "ctx", text: "export function Button({ variant, ...props }) {", oldNo: 12, newNo: 12 },
  { kind: "del", text: '  const cls = variant === "primary" ? "btn-primary" : "btn";', oldNo: 13 },
  { kind: "add", text: "  const cls = cn(", newNo: 13 },
  { kind: "add", text: '    variant === "primary" ? "bevel-btn-primary" : "bevel-btn",', newNo: 14 },
  { kind: "add", text: '    "active:scale-[0.97] transition-transform",', newNo: 15 },
  { kind: "add", text: "  );", newNo: 16 },
  { kind: "ctx", text: "  return (", oldNo: 14, newNo: 17 },
  { kind: "del", text: "    <button className={cls} {...props} />", oldNo: 15 },
  { kind: "add", text: '    <button type="button" className={cls} {...props} />', newNo: 18 },
  { kind: "ctx", text: "  );", oldNo: 16, newNo: 19 },
  { kind: "ctx", text: "}", oldNo: 17, newNo: 20 },
];

type DiffView = "unified" | "split";
type DiffState = "review" | "accepted" | "rejected";

const DIFF_VIEWS: readonly { id: DiffView; label: string }[] = [
  { id: "unified", label: "Unified" },
  { id: "split", label: "Split" },
];

function lineTone(kind: DiffKind, state: DiffState) {
  if (state === "accepted") {
    if (kind === "del") return "diff-collapse";
    return kind === "add" ? "bg-emerald-500/[0.06]" : "";
  }
  if (state === "rejected") {
    if (kind === "add") return "diff-collapse";
    return "";
  }
  if (kind === "add") return "diff-add bg-emerald-500/[0.1] text-emerald-900 dark:text-emerald-200";
  if (kind === "del") return "bg-rose-500/[0.09] text-rose-900/80 line-through decoration-rose-500/40 dark:text-rose-200/80";
  return "text-zinc-600 dark:text-zinc-400";
}

const sign = (k: DiffKind) => (k === "add" ? "+" : k === "del" ? "−" : " ");

export function CodeDiffDemo() {
  const [view, setView] = useState<DiffView>("unified");
  const [state, setState] = useState<DiffState>("review");
  const [runKey, setRunKey] = useState(0);

  const adds = DIFF.filter((l) => l.kind === "add").length;
  const dels = DIFF.filter((l) => l.kind === "del").length;

  const split = useMemo(() => {
    // Pair deletions with the additions that replace them.
    const rows: { left?: DiffLine; right?: DiffLine }[] = [];
    let i = 0;
    while (i < DIFF.length) {
      const l = DIFF[i];
      if (l.kind === "ctx") {
        rows.push({ left: l, right: l });
        i++;
        continue;
      }
      const dl: DiffLine[] = [];
      const al: DiffLine[] = [];
      while (i < DIFF.length && DIFF[i].kind === "del") dl.push(DIFF[i++]);
      while (i < DIFF.length && DIFF[i].kind === "add") al.push(DIFF[i++]);
      for (let k = 0; k < Math.max(dl.length, al.length); k++) rows.push({ left: dl[k], right: al[k] });
    }
    return rows;
  }, []);

  const reset = () => {
    setState("review");
    setRunKey((k) => k + 1);
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <SegmentedTabs options={DIFF_VIEWS} value={view} onChange={setView} ariaLabel="Diff view" />
      <div className="bevel-frame-outer w-full max-w-[520px] rounded-[14px] p-1">
        <div className="bevel-frame-inner overflow-hidden rounded-[10px]">
          {/* header */}
          <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-3 py-2 dark:border-white/[0.07]">
            <div className="flex min-w-0 items-center gap-2">
              <span className="relative flex h-2 w-2">
                {state === "review" && <span className="absolute inset-0 animate-ping rounded-full bg-amber-400/70" />}
                <span className={`relative h-2 w-2 rounded-full ${state === "accepted" ? "bg-emerald-500" : state === "rejected" ? "bg-zinc-400" : "bg-amber-500"}`} />
              </span>
              <span className="truncate font-mono text-[11px] text-zinc-700 dark:text-zinc-200">components/ui/button.tsx</span>
              <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">+{adds}</span>
              <span className="font-mono text-[10px] text-rose-600 dark:text-rose-400">−{dels}</span>
            </div>
            <span key={state} className="mp-pop font-mono text-[10px] text-zinc-500">
              {state === "review" ? "proposed edit" : state === "accepted" ? "applied" : "discarded"}
            </span>
          </div>

          {/* body */}
          <div key={`${view}-${runKey}`} className="code-scroll overflow-x-auto py-1.5 font-mono text-[10.5px] leading-[1.75]">
            {view === "unified"
              ? DIFF.map((l, i) => (
                  <div
                    key={i}
                    className={`diff-line flex overflow-hidden whitespace-pre ${lineTone(l.kind, state)}`}
                    style={{ animationDelay: `${i * 45}ms` }}
                  >
                    <span className="w-7 shrink-0 pr-1 text-right text-zinc-400/70 select-none">{l.oldNo ?? ""}</span>
                    <span className="w-7 shrink-0 pr-1 text-right text-zinc-400/70 select-none">{l.newNo ?? ""}</span>
                    <span className="w-4 shrink-0 text-center opacity-70 select-none">{sign(l.kind)}</span>
                    <span className="pr-3">{l.text}</span>
                  </div>
                ))
              : split.map((r, i) => (
                  <div key={i} className="diff-line grid grid-cols-2" style={{ animationDelay: `${i * 45}ms` }}>
                    {[r.left, r.right].map((l, side) => (
                      <div
                        key={side}
                        className={`flex min-w-0 whitespace-pre ${side === 0 ? "border-r border-black/[0.05] dark:border-white/[0.06]" : ""} ${l ? lineTone(l.kind, state) : "bg-zinc-500/[0.04]"}`}
                      >
                        <span className="w-6 shrink-0 pr-1 text-right text-zinc-400/70 select-none">
                          {l ? (side === 0 ? l.oldNo : l.newNo) : ""}
                        </span>
                        <span className="w-3 shrink-0 text-center opacity-70 select-none">{l ? sign(l.kind) : ""}</span>
                        <span className="truncate pr-2">{l?.text ?? ""}</span>
                      </div>
                    ))}
                  </div>
                ))}
          </div>

          {/* actions */}
          <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] px-3 py-2 dark:border-white/[0.07]">
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {state === "review" ? "Agent wants to refactor Button to use bevel tokens." : state === "accepted" ? "Change written to disk." : "Kept the original file."}
            </span>
            {state === "review" ? (
              <div className="flex shrink-0 gap-1.5">
                <button type="button" onClick={() => setState("rejected")} className="bevel-btn cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-200">
                  Reject
                </button>
                <button type="button" onClick={() => setState("accepted")} className="bevel-btn-primary cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium">
                  Accept
                </button>
              </div>
            ) : (
              <button type="button" onClick={reset} className="bevel-btn shrink-0 cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-200">
                Replay
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* AI Orb (WebGL)                                                              */
/* -------------------------------------------------------------------------- */

type OrbState = "idle" | "listening" | "thinking" | "speaking";

const ORB_STATES: readonly { id: OrbState; label: string }[] = [
  { id: "idle", label: "Idle" },
  { id: "listening", label: "Listen" },
  { id: "thinking", label: "Think" },
  { id: "speaking", label: "Speak" },
];

const ORB_TUNING: Record<OrbState, { speed: number; amp: number; swirl: number }> = {
  idle: { speed: 0.18, amp: 0.18, swirl: 0.6 },
  listening: { speed: 0.35, amp: 0.32, swirl: 1.0 },
  thinking: { speed: 0.9, amp: 0.5, swirl: 2.2 },
  speaking: { speed: 0.5, amp: 0.4, swirl: 1.2 },
};

const ORB_VERT = `
attribute vec2 p;
varying vec2 vUv;
void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const ORB_FRAG = `
precision highp float;
varying vec2 vUv;
uniform float uTime, uAmp, uSwirl, uPulse;
uniform vec2 uMouse;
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
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }

void main(){
  vec2 uv = vUv * 2.0 - 1.0;
  float wob = snoise(vec3(uv * 1.3, uTime * 0.6)) * 0.035 * (0.5 + uAmp);
  float radius = 0.80 + uPulse * 0.06 + wob;
  float r = length(uv);
  float edge = smoothstep(radius, radius - 0.012, r);
  if (edge <= 0.0) { gl_FragColor = vec4(0.0); return; }

  vec2 q = uv / radius;
  float z = sqrt(max(0.0, 1.0 - dot(q, q)));
  vec3 nrm = normalize(vec3(q, z));

  float a = atan(q.y, q.x);
  vec2 w = q + uMouse * 0.18;
  float n1 = snoise(vec3(w * 1.4, uTime * 0.7));
  float n2 = snoise(vec3(w * 2.8 + n1 * uAmp * 1.6, uTime * 1.1 + 4.0));
  float swirl = a + n1 * uSwirl + uTime * 0.4;

  float t1 = 0.5 + 0.5 * sin(swirl + n2 * 2.0);
  float t2 = 0.5 + 0.5 * sin(swirl * 2.0 - uTime + n1 * 3.0);
  vec3 col = mix(uA, uB, t1);
  col = mix(col, uC, smoothstep(0.35, 0.95, t2) * 0.85);
  col = mix(col, uD, smoothstep(0.55, 1.0, n2 * 0.5 + 0.5) * 0.7);

  // lighting
  vec3 L = normalize(vec3(-0.45, 0.55, 0.9));
  float diff = clamp(dot(nrm, L), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-L, nrm), vec3(0,0,1)), 0.0, 1.0), 24.0);
  float rim = pow(1.0 - z, 2.5);
  col *= 0.55 + 0.6 * diff;
  col += spec * 0.55;
  col += rim * mix(uB, vec3(1.0), 0.4) * 0.7;

  // film grain
  float g = hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5;
  col += g * 0.09;

  gl_FragColor = vec4(col, edge);
}`;

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const ORB_PALETTES = {
  aurora: ["#4f46e5", "#06b6d4", "#f472b6", "#a3e635"],
  ember: ["#b91c1c", "#f97316", "#facc15", "#7c3aed"],
  mono: ["#18181b", "#71717a", "#e4e4e7", "#a1a1aa"],
} as const;

type OrbPalette = keyof typeof ORB_PALETTES;

export function AiOrb({
  state = "idle",
  palette = "aurora",
  size = 200,
}: {
  state?: OrbState;
  palette?: OrbPalette;
  size?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tuningRef = useRef({ ...ORB_TUNING[state], target: ORB_TUNING[state], state });
  const paletteRef = useRef(palette);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    tuningRef.current.target = ORB_TUNING[state];
    tuningRef.current.state = state;
  }, [state]);

  useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: false, alpha: true, antialias: true });
    if (!gl) {
      const id = requestAnimationFrame(() => setFailed(true));
      return () => cancelAnimationFrame(id);
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, ORB_VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, ORB_FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const id = requestAnimationFrame(() => setFailed(true));
      return () => cancelAnimationFrame(id);
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uTime = u("uTime"), uAmp = u("uAmp"), uSwirl = u("uSwirl"), uPulse = u("uPulse"), uMouse = u("uMouse");
    const uCols = [u("uA"), u("uB"), u("uC"), u("uD")];

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, cx: NaN, cy: NaN, moved: false };
    // Just record the pointer here; it is mapped onto the canvas inside the
    // (visibility-gated) frame loop, so offscreen orbs cost nothing.
    const onMove = (e: PointerEvent) => {
      mouse.cx = e.clientX;
      mouse.cy = e.clientY;
      mouse.moved = true;
    };
    window.addEventListener("pointermove", onMove);

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    let clock = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const tune = tuningRef.current;
      const k = 1 - Math.exp(-dt * 3);
      if (mouse.moved) {
        mouse.moved = false;
        const r = canvas.getBoundingClientRect();
        mouse.tx = ((mouse.cx - r.left) / r.width) * 2 - 1;
        mouse.ty = -(((mouse.cy - r.top) / r.height) * 2 - 1);
      }
      tune.speed += (tune.target.speed - tune.speed) * k;
      tune.amp += (tune.target.amp - tune.amp) * k;
      tune.swirl += (tune.target.swirl - tune.swirl) * k;
      clock += dt * tune.speed * 4;
      mouse.x += (Math.max(-1, Math.min(1, mouse.tx)) - mouse.x) * k;
      mouse.y += (Math.max(-1, Math.min(1, mouse.ty)) - mouse.y) * k;

      const sec = now / 1000;
      const pulse =
        tune.state === "speaking"
          ? Math.abs(Math.sin(sec * 7.3) * 0.6 + Math.sin(sec * 3.1) * 0.4)
          : tune.state === "listening"
            ? 0.25 + Math.sin(sec * 2.2) * 0.25
            : Math.sin(sec * 1.2) * 0.15;

      resize();
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, clock);
      gl.uniform1f(uAmp, tune.amp);
      gl.uniform1f(uSwirl, tune.swirl);
      gl.uniform1f(uPulse, pulse);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      ORB_PALETTES[paletteRef.current].forEach((hex, i) => gl.uniform3fv(uCols[i], hexToRgb(hex)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // Reduced motion: draw a single still frame.
      return !reduced;
    };
    // Shade only while the orb is on screen.
    const stopLoop = visibleLoop(canvas, frame);

    return () => {
      stopLoop();
      window.removeEventListener("pointermove", onMove);
      // Free GPU objects but keep the context: StrictMode re-runs this effect
      // on the same canvas, and a lost context cannot be recovered there.
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, []);

  if (failed) {
    const [a, b, c] = ORB_PALETTES[palette];
    return (
      <div
        aria-hidden="true"
        className="rounded-full"
        style={{ width: size, height: size, background: `radial-gradient(circle at 35% 30%, ${c}, ${b} 45%, ${a})` }}
      />
    );
  }

  return <canvas ref={canvasRef} aria-hidden="true" style={{ width: size, height: size }} />;
}

const PALETTE_TABS: readonly { id: OrbPalette; label: string }[] = [
  { id: "aurora", label: "Aurora" },
  { id: "ember", label: "Ember" },
  { id: "mono", label: "Mono" },
];

const ORB_CAPTION: Record<OrbState, string> = {
  idle: "Tap a state to wake the orb",
  listening: "Listening…",
  thinking: "Thinking through 4 sources…",
  speaking: "Here's what I found.",
};

export function AiOrbDemo({ compact = false }: { compact?: boolean }) {
  const [state, setState] = useState<OrbState>("thinking");
  const [palette, setPalette] = useState<OrbPalette>("aurora");
  return (
    <div className="flex w-full flex-col items-center gap-4">
      {!compact && <SegmentedTabs options={PALETTE_TABS} value={palette} onChange={setPalette} ariaLabel="Orb palette" />}
      <div className="relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute rounded-full opacity-60 blur-2xl"
          style={{
            width: compact ? 120 : 170,
            height: compact ? 120 : 170,
            background: `radial-gradient(circle, ${ORB_PALETTES[palette][1]}, transparent 70%)`,
          }}
        />
        <AiOrb state={state} palette={palette} size={compact ? 150 : 210} />
      </div>
      <span key={state} className="mp-fade-in text-[12px] text-zinc-600 dark:text-zinc-400">
        {ORB_CAPTION[state]}
      </span>
      <SegmentedTabs options={ORB_STATES} value={state} onChange={setState} ariaLabel="Orb state" />
    </div>
  );
}
