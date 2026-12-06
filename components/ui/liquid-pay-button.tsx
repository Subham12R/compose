"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { GlassSwap } from "./glass-swap";
import { createIcon } from "@/components/ui/compose-icons";

const ArrowRight = createIcon("arrow-right", { strokeWidth: 2 });
const Check = createIcon("check", { strokeWidth: 2 });

const VERTEX = `#version 300 es
in vec2 position;
out vec2 uv;
void main() {
  uv = position * .5 + .5;
  gl_Position = vec4(position, 0., 1.);
}
`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 colorOut;
uniform float time;
uniform float thumb;
uniform float grip;
uniform float speed;
uniform vec2 resolution;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
    mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}

void main() {
  float center = mix(27., resolution.x - 27., thumb);
  float radius = 23. * (1. + grip * .30);
  float radiusX = radius + grip * speed * 3.68;
  float trackHalf = (resolution.y - 20.) * .5 * (1. + grip * (.24 + speed * .11));
  float vertical = (uv.y - .5) * resolution.y / trackHalf;
  float roundEdge = sqrt(max(0., 1. - vertical * vertical));
  float ripple = sin(uv.y * 6.283 - time * 3.) * 1.7 * roundEdge;
  float edge = (center - radiusX * .55 + (radiusX * 1.55 + 2.) * roundEdge + ripple) / resolution.x;
  edge = mix(edge, 1.03, smoothstep(.96, 1., thumb));
  float depth = edge - uv.x;
  float crest = exp(-abs(depth) * 31.);
  float bloom = exp(-abs(depth + .055) * 18.);
  vec2 p = vec2(uv.x * 6. - time * .53, uv.y * 1.8);
  float wake = sin(depth * 48. - time * 5.) * exp(-abs(depth) * 17.);
  p.y += wake * (.24 + speed * .16);
  float swirls = noise(p + vec2(noise(p + .6), noise(p + 4.)) * 1.4);
  vec3 green = mix(vec3(.07,.56,.26), vec3(.28,.83,.46), swirls);
  green = mix(green, vec3(.77,.98,.83), crest * .55 + bloom * .12);
  float focus = exp(-pow((uv.x - center / resolution.x) * 8., 2.));
  float glint = pow(clamp(.5 + wake * .5, 0., 1.), 4.);
  green += vec3(.13,.23,.17) * focus * grip * glint;
  green += (hash(gl_FragCoord.xy) - .5) * .042;
  colorOut = vec4(green, smoothstep(-.014, .012, depth) * smoothstep(0., .055, thumb));
}
`;

function createLiquidRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false });
  if (!gl) return;

  const vertex = gl.createShader(gl.VERTEX_SHADER);
  const fragment = gl.createShader(gl.FRAGMENT_SHADER);
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const dispose = () => {
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    gl.deleteProgram(program);
    gl.deleteBuffer(buffer);
  };

  if (!vertex || !fragment || !program || !buffer) {
    dispose();
    return;
  }

  gl.shaderSource(vertex, VERTEX);
  gl.shaderSource(fragment, FRAGMENT);
  gl.compileShader(vertex);
  gl.compileShader(fragment);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const time = gl.getUniformLocation(program, "time");
  const thumbPosition = gl.getUniformLocation(program, "thumb");
  const gripAmount = gl.getUniformLocation(program, "grip");
  const speedAmount = gl.getUniformLocation(program, "speed");
  const resolution = gl.getUniformLocation(program, "resolution");

  return {
    dispose,
    draw(seconds: number, width: number, height: number, thumb: number, grip: number, speed: number) {
      // The grain and soft edge are authored for a low-resolution render.
      const scale = Math.min(1, 700 / Math.max(width, height));
      const pixelsWide = Math.max(1, Math.round(width * scale));
      const pixelsHigh = Math.max(1, Math.round(height * scale));
      if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
        canvas.width = pixelsWide;
        canvas.height = pixelsHigh;
        gl.viewport(0, 0, pixelsWide, pixelsHigh);
      }
      gl.uniform1f(time, seconds);
      gl.uniform1f(thumbPosition, thumb);
      gl.uniform1f(gripAmount, grip);
      gl.uniform1f(speedAmount, speed);
      gl.uniform2f(resolution, Math.max(1, width), Math.max(1, height));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const CONFIRM_THRESHOLD = .8;

function trackOutline(width: number, height: number, thumb: number, grip: number, velocity: number) {
  if (width === 0 || height === 0 || grip < .01) return "inset(10px 0 round 999px)";
  const radius = height / 2;
  const speed = Math.abs(velocity);
  const center = radius + (width - 2 * radius) * clamp(thumb) + velocity * 19;
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= 44; i++) {
    const x = width * (1 - Math.cos(i / 44 * Math.PI)) / 2;
    const corner = Math.max(radius - x, x - width + radius, 0);
    const arc = Math.sqrt(Math.max(0, radius * radius - corner * corner));
    const swell = Math.exp(-Math.pow((x - center) / (42 + speed * 26), 2)) * grip * arc * (.24 + speed * .11);
    top.push(`${x.toFixed(2)}px ${(10 + radius - arc - swell).toFixed(2)}px`);
    bottom.push(`${x.toFixed(2)}px ${(10 + radius + arc + swell).toFixed(2)}px`);
  }
  return `polygon(${[...top, ...bottom.reverse()].join(",")})`;
}

export function LiquidPayButton({ className = "min-h-64", soundSrc }: { className?: string; soundSrc?: string }) {
  const [phase, setPhase] = useState<"ready" | "settling" | "confirmed">("ready");
  const track = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const completionAudio = useRef<HTMLAudioElement>(null);
  const renderer = useRef<ReturnType<typeof createLiquidRenderer> | null>(null);
  const motion = useRef({ thumb: 0, velocity: 0, grip: 0 });
  const frame = useRef(0);
  const stopGesture = useRef<(() => void) | undefined>(undefined);
  const skipClick = useRef(false);
  const confirmed = useRef(false);
  const dimensions = useRef({ width: 0, height: 0 });

  useEffect(() => {
    const button = track.current;
    const surface = canvas.current;
    const audio = completionAudio.current;
    if (!button || !surface) return;
    const resize = new ResizeObserver(([entry]) => {
      dimensions.current = { width: entry.contentRect.width, height: entry.contentRect.height };
      if (!surface.hidden) {
        const { width, height } = dimensions.current;
        const { thumb, grip, velocity } = motion.current;
        renderer.current?.draw(performance.now() / 1000, width, height + 20, clamp(thumb), grip, clamp(Math.abs(velocity) / 5));
      }
    });
    const loseContext = (event: Event) => {
      event.preventDefault();
      button.style.removeProperty("--liquid-gl");
      surface.hidden = true;
      renderer.current = undefined;
    };
    const restoreContext = () => { renderer.current = null; };
    resize.observe(button);
    surface.addEventListener("webglcontextlost", loseContext);
    surface.addEventListener("webglcontextrestored", restoreContext);
    return () => {
      cancelAnimationFrame(frame.current);
      stopGesture.current?.();
      audio?.pause();
      resize.disconnect();
      renderer.current?.dispose();
      renderer.current = null;
      surface.removeEventListener("webglcontextlost", loseContext);
      surface.removeEventListener("webglcontextrestored", restoreContext);
    };
  }, []);

  function paint(now: number, useShader: boolean) {
    const { thumb, grip, velocity } = motion.current;
    const button = track.current;
    const surface = canvas.current;
    if (!button || !surface) return;
    const position = clamp(thumb);
    const { width, height } = dimensions.current;
    const speed = clamp(Math.abs(velocity) / 5);
    const front = (52 + (width - 54) * position + grip * (6.9 + 3.68 * speed)) / Math.max(1, width);
    const coverage = position > .96 ? clamp(front + (position - .96) * 2) : clamp(front);
    button.style.setProperty("--thumb", String(position));
    button.style.setProperty("--grip", String(grip));
    button.style.setProperty("--liquid", `${(position === 0 ? 0 : coverage) * 100}%`);
    button.style.setProperty("--speed", String(speed * grip));
    if (grip >= .01) button.style.setProperty("--track-outline", trackOutline(width, height, thumb, grip, Math.sign(velocity) * speed));
    else button.style.removeProperty("--track-outline");
    if (useShader && position > 0) {
      if (renderer.current === null) renderer.current = createLiquidRenderer(surface);
      renderer.current?.draw((now / 1000) % 120, width, height + 20, position, grip, speed);
    }
    surface.hidden = !useShader || !renderer.current || position === 0;
    button.style.setProperty("--liquid-gl", surface.hidden ? "1" : "0");
  }

  function animate(target: () => number, mode: "drag" | "reset" | "commit") {
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    const from = clamp(motion.current.thumb);
    const duration = mode === "commit" ? 360 : 430;
    let previous = start;
    const tick = (now: number) => {
      const body = motion.current;
      const elapsed = now - start;
      const dt = Math.max(0, Math.min((now - previous) / 1000, 1 / 30)) / 4;
      previous = now;
      body.grip += ((mode === "drag" ? 1 : 0) - body.grip) * (1 - Math.exp(-dt * 73));
      if (mode === "commit") {
        const remaining = 1 - clamp(elapsed / duration);
        body.thumb = 1 - (1 - from) * remaining ** 3;
        body.velocity = (1 - from) * 3000 * remaining ** 2 / duration;
      } else {
        for (let step = 0; step < 4; step++) {
          body.velocity += ((target() - body.thumb) * 535 - body.velocity * 35) * dt;
          body.thumb += body.velocity * dt;
        }
      }
      if (mode !== "drag" && elapsed >= duration) {
        motion.current = { thumb: target(), velocity: 0, grip: 0 };
        paint(now, false);
        if (mode === "commit") setPhase("confirmed");
        return;
      }
      paint(now, true);
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }

  function playSound() {
    const audio = completionAudio.current;
    if (audio?.paused && !audio.ended) void audio.play().catch(() => {});
  }

  function confirm() {
    if (confirmed.current) return;
    confirmed.current = true;
    playSound();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cancelAnimationFrame(frame.current);
      motion.current = { thumb: 1, velocity: 0, grip: 0 };
      paint(performance.now(), false);
      setPhase("confirmed");
      return;
    }
    setPhase("settling");
    animate(() => 1, "commit");
  }

  function begin(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || confirmed.current || stopGesture.current) return;
    cancelAnimationFrame(frame.current);
    const button = event.currentTarget;
    const startX = event.clientX;
    const startY = event.clientY;
    const pointerId = event.pointerId;
    const travel = button.getBoundingClientRect().width - 54;
    const startThumb = motion.current.thumb;
    let dragTarget = startThumb;
    skipClick.current = false;

    const move = (movement: globalThis.PointerEvent) => {
      if (movement.pointerId !== pointerId || confirmed.current) return;
      const dx = movement.clientX - startX;
      if (Math.hypot(dx, movement.clientY - startY) >= 6) skipClick.current = true;
      dragTarget = clamp(startThumb + dx / travel);
      if (dragTarget >= CONFIRM_THRESHOLD) {
        delete button.dataset.pulling;
        confirm();
      }
    };
    const finish = (up?: globalThis.PointerEvent) => {
      if (up && up.pointerId !== pointerId) return;
      cleanup();
      const released = up?.type === "pointerup";
      if (confirmed.current) {
        if (released) playSound();
        return;
      }
      cancelAnimationFrame(frame.current);
      if (!released || Math.hypot(up.clientX - startX, up.clientY - startY) >= 6) skipClick.current = true;
      if (released && startThumb + (up.clientX - startX) / travel >= CONFIRM_THRESHOLD) confirm();
      else if (motion.current.thumb !== 0 || motion.current.grip !== 0) animate(() => 0, "reset");
    };
    const blur = () => finish();
    const cleanup = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      window.removeEventListener("blur", blur);
      stopGesture.current = undefined;
      delete button.dataset.pulling;
    };
    stopGesture.current = cleanup;
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    window.addEventListener("blur", blur);
    button.dataset.pulling = "";
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) animate(() => dragTarget, "drag");
  }

  return (
    <div className={`grid w-full place-items-center px-2 ${className}`}>
      <button
        ref={track}
        type="button"
        aria-label={phase === "confirmed" ? "Payment confirmed" : "Swipe to pay"}
        aria-busy={phase === "settling"}
        aria-disabled={phase !== "ready"}
        title={phase === "ready" ? "Swipe right or activate to confirm" : undefined}
        onPointerDown={begin}
        onClick={(event) => {
          if (event.detail === 0 || !skipClick.current) confirm();
        }}
        className={`relative isolate h-14 w-[270px] max-w-full touch-pan-y select-none rounded-full text-sm font-semibold outline-offset-8 [-webkit-user-select:none] focus-visible:outline-2 focus-visible:outline-emerald-500 ${
          phase === "confirmed"
            ? "text-emerald-950"
            : "cursor-grab text-zinc-800 data-[pulling]:cursor-grabbing dark:text-zinc-100"
        }`}
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 -inset-y-[10px] bg-[linear-gradient(180deg,#fff9,#fff4_63%,#adb6bc38)] backdrop-blur-md dark:bg-[linear-gradient(180deg,#fff3,#fff1_44%,#c9f9e317)]" style={{ clipPath: "var(--track-outline, inset(10px 0 round 999px))" }}>
          <span
            className="absolute inset-0 bg-[linear-gradient(105deg,#1ca253,#22c55e_58%,#54d683)]"
            style={{ clipPath: "inset(0 calc(100% - var(--liquid, 0%)) 0 0 round 0 999px 999px 0)", opacity: "var(--liquid-gl, 1)" }}
          />
          <canvas ref={canvas} hidden className="absolute inset-0 size-full" />
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-12 inset-y-0 grid place-items-center whitespace-nowrap">
          <GlassSwap value={phase}>
            {phase === "confirmed" ? "Payment confirmed" : "Swipe to pay"}
          </GlassSwap>
        </span>
        {phase !== "confirmed" && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid place-items-center text-emerald-950"
            style={{ clipPath: "inset(0 calc(100% - var(--liquid, 0%)) 0 0)" }}
          >
            Swipe to pay
          </span>
        )}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-1 inset-y-1" style={{ transform: "translate3d(calc((100% - 46px) * var(--thumb, 0)), 0, 0)" }}>
          <span className="grid size-[46px] place-items-center rounded-full bg-[radial-gradient(ellipse_at_31%_13%,#47594f_0%,#1f3228_42%,#111c16_79%)] text-white shadow-[inset_0_1px_3px_#a3c4ac55,inset_0_-2px_5px_#0e141b66,0_3px_9px_#041a1955]" style={{ scale: "calc(1 + var(--grip, 0) * .3 + var(--speed, 0) * .16) calc(1 + var(--grip, 0) * .3 - var(--speed, 0) * .11)" }}>
            <GlassSwap value={phase === "confirmed" ? "check" : "arrow"} className="grid place-items-center">
              {phase === "confirmed" ? <Check size={19} strokeWidth={2.5} /> : <ArrowRight size={18} />}
            </GlassSwap>
          </span>
        </span>
      </button>
      {soundSrc && <audio ref={completionAudio} src={soundSrc} preload="auto" />}
      <span role="status" className="sr-only">{phase === "confirmed" ? "Payment confirmed" : ""}</span>
    </div>
  );
}
