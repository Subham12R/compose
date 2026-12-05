"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import SegmentedTabs from "@/components/ui/segmented-tabs";

/* -------------------------------------------------------------------------- */
/* Shared                                                                     */
/* -------------------------------------------------------------------------- */

const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

interface VariantDemoProps<T extends string> {
  /** Variant shown first. */
  initial?: T;
  /** Show the in-preview variant switcher. */
  switcher?: boolean;
}

function VariantShell<T extends string>({
  options,
  value,
  onChange,
  switcher,
  label,
  children,
  minHeight = 120,
}: {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  switcher: boolean;
  label: string;
  children: React.ReactNode;
  minHeight?: number;
}) {
  return (
    <div className="flex w-full flex-col items-center gap-5">
      {switcher && (
        <SegmentedTabs
          options={options}
          value={value}
          onChange={onChange}
          ariaLabel={`${label} variant`}
        />
      )}
      <div
        className="flex w-full items-center justify-center"
        style={{ minHeight }}
      >
        {children}
      </div>
    </div>
  );
}

function CheckGlyph({ className = "h-3.5 w-3.5", draw = true }: { className?: string; draw?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
      <path
        d="M3.5 8.5l3 3 6-7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        className={draw ? "mp-draw" : undefined}
      />
    </svg>
  );
}

function ChevronGlyph({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="h-3 w-3 opacity-60"
      style={{
        transform: `rotate(${open ? 180 : 0}deg)`,
        transition: `transform 380ms ${SPRING}`,
      }}
    >
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Deterministic pseudo-random so renders stay pure.
function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* -------------------------------------------------------------------------- */
/* 1. Motion Button                                                           */
/* -------------------------------------------------------------------------- */

export type MotionButtonVariant = "magnetic" | "hold" | "morph" | "shine";

const BUTTON_VARIANTS: readonly { id: MotionButtonVariant; label: string }[] = [
  { id: "magnetic", label: "Magnetic" },
  { id: "hold", label: "Hold" },
  { id: "morph", label: "Morph" },
  { id: "shine", label: "Shine" },
];

function MagneticButton() {
  const zoneRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const zone = zoneRef.current;
    const btn = btnRef.current;
    const label = labelRef.current;
    if (!zone || !btn || !label) return;
    const r = zone.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    btn.style.transition = "transform 120ms linear";
    label.style.transition = "transform 120ms linear";
    btn.style.transform = `translate3d(${dx * 0.32}px, ${dy * 0.4}px, 0)`;
    label.style.transform = `translate3d(${dx * 0.14}px, ${dy * 0.18}px, 0)`;
  };

  const onLeave = () => {
    const btn = btnRef.current;
    const label = labelRef.current;
    if (!btn || !label) return;
    btn.style.transition = `transform 700ms ${SPRING}`;
    label.style.transition = `transform 700ms ${SPRING}`;
    btn.style.transform = "translate3d(0,0,0)";
    label.style.transform = "translate3d(0,0,0)";
  };

  return (
    <div
      ref={zoneRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="flex h-28 w-56 items-center justify-center rounded-[14px] border border-dashed border-zinc-300/70 dark:border-zinc-700/70"
    >
      <button
        ref={btnRef}
        type="button"
        className="bevel-btn-primary relative cursor-pointer rounded-full px-5 py-2.5 text-xs font-medium active:scale-[0.97]"
      >
        <span ref={labelRef} className="inline-flex items-center gap-1.5">
          Get started
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3">
            <path d="M3 8h9M8.5 4.5L12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
    </div>
  );
}

function HoldButton() {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const rafRef = useRef(0);
  const startRef = useRef(0);
  const fromRef = useRef(0);
  const progressRef = useRef(0);
  const HOLD_MS = 1100;

  const stop = () => cancelAnimationFrame(rafRef.current);

  const tick = useCallback((dir: 1 | -1) => {
    const step = (now: number) => {
      const elapsed = now - startRef.current;
      const next =
        dir === 1
          ? Math.min(1, fromRef.current + elapsed / HOLD_MS)
          : Math.max(0, fromRef.current - elapsed / (HOLD_MS * 0.45));
      progressRef.current = next;
      setProgress(next);
      if (dir === 1 && next >= 1) {
        setDone(true);
        return;
      }
      if (dir === -1 && next <= 0) return;
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  }, []);

  const begin = () => {
    if (done) return;
    stop();
    startRef.current = performance.now();
    fromRef.current = progressRef.current;
    tick(1);
  };

  const release = () => {
    if (done) return;
    stop();
    startRef.current = performance.now();
    fromRef.current = progressRef.current;
    tick(-1);
  };

  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => {
      setDone(false);
      setProgress(0);
      progressRef.current = 0;
    }, 1800);
    return () => window.clearTimeout(t);
  }, [done]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const label = done ? "Deployed" : "Hold to deploy";
  const clip = `inset(0 ${(1 - progress) * 100}% 0 0 round 999px)`;

  return (
    <div className="flex flex-col items-center gap-2.5">
      <button
        type="button"
        onPointerDown={begin}
        onPointerUp={release}
        onPointerLeave={release}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) begin();
        }}
        onKeyUp={release}
        aria-label={label}
        className="bevel-btn relative w-44 cursor-pointer touch-none overflow-hidden rounded-full py-2.5 text-xs font-medium text-zinc-800 select-none dark:text-zinc-100"
        style={{
          transform: `scale(${1 - progress * 0.04})`,
          transition: progress === 0 ? `transform 400ms ${SPRING}` : undefined,
        }}
      >
        <span className="inline-flex items-center justify-center gap-1.5">
          {label}
        </span>
        <span
          aria-hidden="true"
          className={`absolute inset-0 flex items-center justify-center gap-1.5 rounded-full text-white dark:text-zinc-950 ${
            done ? "bg-emerald-600 dark:bg-emerald-400" : "bg-zinc-900 dark:bg-zinc-100"
          }`}
          style={{ clipPath: clip, transition: "background-color 300ms" }}
        >
          {done && <CheckGlyph />}
          {label}
        </span>
      </button>
      <span className="font-mono text-[10px] text-zinc-500 tabular-nums dark:text-zinc-400">
        {done ? "shipped ✓" : `${Math.round(progress * 100)}%`}
      </span>
    </div>
  );
}

type MorphState = "idle" | "loading" | "success";

function MorphButton() {
  const [state, setState] = useState<MorphState>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = window.setTimeout(
      () => setState(state === "loading" ? "success" : "idle"),
      state === "loading" ? 1400 : 1800
    );
    return () => window.clearTimeout(t);
  }, [state]);

  const width = state === "idle" ? 132 : state === "loading" ? 40 : 104;
  // Each label stays mounted and crossfades (blur + scale + slide) so the
  // morph never pops; the emerald success skin fades in over the bevel.
  const layer = (on: boolean, dir: number) => ({
    opacity: on ? 1 : 0,
    filter: on ? "blur(0px)" : "blur(4px)",
    transform: on ? "none" : `translateY(${dir * 8}px) scale(0.8)`,
    transition: `opacity 260ms ease ${on ? 140 : 0}ms, filter 260ms ease ${on ? 140 : 0}ms, transform 420ms ${SPRING} ${on ? 120 : 0}ms`,
  });

  return (
    <button
      type="button"
      onClick={() => state === "idle" && setState("loading")}
      aria-busy={state === "loading"}
      aria-label={state === "idle" ? "Send invite" : state === "loading" ? "Sending" : "Invite sent"}
      className="bevel-btn-primary relative flex h-[40px] cursor-pointer items-center justify-center overflow-hidden rounded-full text-xs font-medium active:scale-[0.96]"
      style={{ width, transition: `width 560ms ${SPRING}, transform 150ms ease` }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-emerald-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),inset_0_-1px_0_rgba(0,0,0,0.2)]"
        style={{ opacity: state === "success" ? 1 : 0, transition: "opacity 320ms ease" }}
      />
      <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
        <span className="whitespace-nowrap" style={layer(state === "idle", -1)}>
          Send invite
        </span>
      </span>
      <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
        <svg viewBox="0 0 20 20" className="h-[18px] w-[18px] animate-spin" style={layer(state === "loading", 1)}>
          <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.2" />
          <path d="M10 2.5a7.5 7.5 0 017.5 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </span>
      <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-white">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap" style={layer(state === "success", 1)}>
          {state === "success" ? <CheckGlyph /> : <span className="h-3.5 w-3.5" />}
          Sent
        </span>
      </span>
    </button>
  );
}

function ShineButton() {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const idRef = useRef(0);

  return (
    <button
      type="button"
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const id = ++idRef.current;
        setRipples((rs) => [...rs, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
        window.setTimeout(() => setRipples((rs) => rs.filter((rp) => rp.id !== id)), 650);
      }}
      className="bevel-btn-primary group relative cursor-pointer overflow-hidden rounded-[12px] px-5 py-2.5 text-xs font-medium transition-transform duration-150 active:scale-[0.95]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent opacity-0 transition-[transform,opacity] duration-700 ease-out group-hover:translate-x-[420%] group-hover:opacity-100 dark:via-black/20"
      />
      {ripples.map((rp) => (
        <span
          key={rp.id}
          aria-hidden="true"
          className="mp-ripple pointer-events-none absolute h-6 w-6 rounded-full bg-white/40 dark:bg-black/20"
          style={{ left: rp.x - 12, top: rp.y - 12 }}
        />
      ))}
      <span className="relative inline-flex items-center gap-1.5">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
          <path d="M8 1.8c.5 3.6 2 5.1 5.6 5.6-3.6.5-5.1 2-5.6 5.6-.5-3.6-2-5.1-5.6-5.6 3.6-.5 5.1-2 5.6-5.6z" fill="currentColor" />
        </svg>
        Upgrade to Pro
      </span>
    </button>
  );
}

export function MotionButtonDemo({ initial = "magnetic", switcher = true }: VariantDemoProps<MotionButtonVariant>) {
  const [variant, setVariant] = useState<MotionButtonVariant>(initial);
  return (
    <VariantShell options={BUTTON_VARIANTS} value={variant} onChange={setVariant} switcher={switcher} label="Button" minHeight={112}>
      {variant === "magnetic" && <MagneticButton />}
      {variant === "hold" && <HoldButton />}
      {variant === "morph" && <MorphButton />}
      {variant === "shine" && <ShineButton />}
    </VariantShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Floating Input                                                          */
/* -------------------------------------------------------------------------- */

export type FloatingInputVariant = "floating" | "password" | "validate" | "search";

const INPUT_VARIANTS: readonly { id: FloatingInputVariant; label: string }[] = [
  { id: "floating", label: "Floating" },
  { id: "password", label: "Password" },
  { id: "validate", label: "Validate" },
  { id: "search", label: "Search" },
];

function TracedOutline({ active, tone = "zinc" }: { active: boolean; tone?: "zinc" | "rose" | "emerald" }) {
  const stroke =
    tone === "rose"
      ? "stroke-rose-500"
      : tone === "emerald"
        ? "stroke-emerald-500"
        : "stroke-zinc-900 dark:stroke-zinc-100";
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
      <rect
        x="0.75"
        y="0.75"
        rx="11"
        fill="none"
        pathLength={1}
        strokeWidth="1.5"
        strokeDasharray="1"
        className={stroke}
        style={{
          width: "calc(100% - 1.5px)",
          height: "calc(100% - 1.5px)",
          strokeDashoffset: active ? 0 : 1,
          transition: `stroke-dashoffset 650ms ${EASE_OUT}, stroke 250ms`,
        }}
      />
    </svg>
  );
}

function FloatingLabelInput() {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const [value, setValue] = useState("");
  const raised = focused || value.length > 0;
  return (
    <div className="bevel-well relative w-60 rounded-[12px]">
      <TracedOutline active={focused} />
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-3.5 origin-left text-zinc-500 dark:text-zinc-400"
        style={{
          top: raised ? 7 : 15,
          fontSize: raised ? 10 : 13,
          letterSpacing: raised ? "0.04em" : "0",
          transition: `all 320ms ${SPRING}`,
        }}
      >
        Workspace name
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="w-full bg-transparent px-3.5 pt-5 pb-2 text-[13px] text-zinc-900 outline-none dark:text-zinc-50"
      />
      <span
        className="absolute top-1/2 right-3 -translate-y-1/2 font-mono text-[10px] text-zinc-400 tabular-nums"
        style={{ opacity: focused ? 1 : 0, transition: "opacity 200ms" }}
      >
        {value.length}/32
      </span>
    </div>
  );
}

const SCRAMBLE_CHARS = "!<>-_\\/[]{}—=+*^?#ABCDEFGHJKMNPQRSTUVWXYZ0123456789";

function PasswordInput() {
  const id = useId();
  const [value, setValue] = useState("compose-2026");
  const [visible, setVisible] = useState(false);
  const [display, setDisplay] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const toggle = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (visible) {
      setVisible(false);
      setDisplay(null);
      return;
    }
    setVisible(true);
    let frame = 0;
    const total = 14;
    timerRef.current = window.setInterval(() => {
      frame++;
      const revealed = Math.floor((frame / total) * value.length);
      const out = value
        .split("")
        .map((ch, i) => (i < revealed ? ch : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]))
        .join("");
      setDisplay(out);
      if (frame >= total && timerRef.current) {
        window.clearInterval(timerRef.current);
        setDisplay(null);
      }
    }, 32);
  };

  useEffect(() => () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
  }, []);

  const strength = Math.min(4, Math.floor(value.length / 3));

  return (
    <div className="w-60 space-y-2">
      <div className="bevel-well relative flex items-center rounded-[12px]">
        <label htmlFor={id} className="sr-only">Password</label>
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={display ?? value}
          readOnly={display !== null}
          onChange={(e) => setValue(e.target.value)}
          className="w-full bg-transparent px-3.5 py-2.5 font-mono text-[13px] tracking-wide text-zinc-900 outline-none dark:text-zinc-50"
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={visible ? "Hide password" : "Show password"}
          className="bevel-btn mr-1.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-zinc-600 dark:text-zinc-300"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
            <path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8s-2.4 4.5-6.5 4.5S1.5 8 1.5 8z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            <circle cx="8" cy="8" r="1.9" stroke="currentColor" strokeWidth="1.4" />
            <path
              d="M2.5 2.5l11 11"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              style={{ strokeDashoffset: visible ? 1 : 0, transition: `stroke-dashoffset 320ms ${EASE_OUT}` }}
            />
          </svg>
        </button>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            <span
              className={`block h-full rounded-full ${strength >= 4 ? "bg-emerald-500" : strength >= 2 ? "bg-amber-500" : "bg-rose-500"}`}
              style={{
                transform: `scaleX(${i < strength ? 1 : 0})`,
                transformOrigin: "left",
                transition: `transform 420ms ${SPRING} ${i * 60}ms, background-color 300ms`,
              }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

function ValidateInput() {
  const id = useId();
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "valid">("idle");
  const [shakeKey, setShakeKey] = useState(0);

  const check = () => {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    setStatus(ok ? "valid" : "error");
    if (!ok) setShakeKey((k) => k + 1);
  };

  return (
    <form
      className="w-60"
      onSubmit={(e) => {
        e.preventDefault();
        check();
      }}
    >
      <div key={shakeKey} className={`bevel-well relative flex items-center rounded-[12px] ${shakeKey ? "mp-shake" : ""}`}>
        <TracedOutline active={status !== "idle"} tone={status === "error" ? "rose" : status === "valid" ? "emerald" : "zinc"} />
        <label htmlFor={id} className="sr-only">Email</label>
        <input
          id={id}
          value={value}
          placeholder="you@studio.dev"
          onChange={(e) => {
            setValue(e.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          onBlur={() => value && check()}
          className="w-full bg-transparent px-3.5 py-2.5 text-[13px] text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-50"
        />
        <span className="mr-3 flex h-4 w-4 items-center justify-center">
          {status === "valid" && <CheckGlyph className="h-4 w-4 text-emerald-500" />}
          {status === "error" && (
            <span className="mp-pop font-mono text-[11px] font-bold text-rose-500">!</span>
          )}
        </span>
      </div>
      <p
        className="overflow-hidden text-[11px]"
        style={{
          maxHeight: status === "idle" ? 0 : 20,
          opacity: status === "idle" ? 0 : 1,
          transform: `translateY(${status === "idle" ? -4 : 0}px)`,
          transition: `all 300ms ${EASE_OUT}`,
        }}
      >
        <span className={`mt-1.5 block ${status === "error" ? "text-rose-500" : "text-emerald-600 dark:text-emerald-400"}`}>
          {status === "error" ? "That doesn't look like an email." : "Looks good. Press enter to join."}
        </span>
      </p>
    </form>
  );
}

const SEARCH_ITEMS = ["Button", "Calendar", "Dropdown", "Range selector", "Switch", "Tooltip"];

function SearchInput() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = SEARCH_ITEMS.filter((s) => s.toLowerCase().includes(query.toLowerCase())).slice(0, 4);

  return (
    <div className="relative h-[150px] w-64">
      <div
        className="bevel-well mx-auto flex items-center gap-2 overflow-hidden rounded-full px-3"
        style={{ width: open ? 256 : 150, transition: `width 520ms ${SPRING}` }}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 shrink-0 text-zinc-500">
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          value={query}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          aria-label="Search components"
          className="min-w-0 flex-1 bg-transparent py-2 text-[13px] text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-50"
        />
        <kbd className="bevel-pill shrink-0 rounded-[5px] px-1.5 py-0.5 font-mono text-[9px] text-zinc-500">⌘K</kbd>
      </div>
      {open && (
        <ul className="bevel-frame-outer mp-dropdown-in absolute inset-x-0 top-11 z-20 rounded-[12px] p-1">
          <div className="bevel-menu-panel rounded-[8px] p-1">
            {results.length === 0 && <li className="px-2.5 py-1.5 text-[12px] text-zinc-500">No results</li>}
            {results.map((r, i) => (
              <li
                key={r}
                className="mp-item-in rounded-[6px] px-2.5 py-1.5 text-[12px] text-zinc-700 hover:bg-black/[0.05] dark:text-zinc-200 dark:hover:bg-white/[0.06]"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                {r}
              </li>
            ))}
          </div>
        </ul>
      )}
    </div>
  );
}

export function FloatingInputDemo({ initial = "floating", switcher = true }: VariantDemoProps<FloatingInputVariant>) {
  const [variant, setVariant] = useState<FloatingInputVariant>(initial);
  return (
    <VariantShell options={INPUT_VARIANTS} value={variant} onChange={setVariant} switcher={switcher} label="Input" minHeight={variant === "search" ? 150 : 96}>
      {variant === "floating" && <FloatingLabelInput />}
      {variant === "password" && <PasswordInput />}
      {variant === "validate" && <ValidateInput />}
      {variant === "search" && <SearchInput />}
    </VariantShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Motion Dropdown                                                         */
/* -------------------------------------------------------------------------- */

export type DropdownVariant = "single" | "multi";

const DROPDOWN_VARIANTS: readonly { id: DropdownVariant; label: string }[] = [
  { id: "single", label: "Single" },
  { id: "multi", label: "Multi" },
];

const FRAMEWORKS = [
  { id: "next", label: "Next.js", hint: "App router" },
  { id: "remix", label: "Remix", hint: "Loaders" },
  { id: "astro", label: "Astro", hint: "Islands" },
  { id: "vite", label: "Vite", hint: "SPA" },
  { id: "expo", label: "Expo", hint: "Native" },
] as const;

type FrameworkId = (typeof FRAMEWORKS)[number]["id"];

function useDismiss(ref: React.RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, open, close]);
}

function DropdownPanel({
  selected,
  onPick,
  closing,
}: {
  selected: readonly FrameworkId[];
  onPick: (id: FrameworkId) => void;
  closing: boolean;
}) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const highlightRef = useRef<HTMLSpanElement | null>(null);

  const moveHighlight = (el: HTMLElement | null) => {
    const hl = highlightRef.current;
    if (!hl) return;
    if (!el) {
      hl.style.opacity = "0";
      return;
    }
    hl.style.opacity = "1";
    hl.style.height = `${el.offsetHeight}px`;
    hl.style.transform = `translate3d(0, ${el.offsetTop}px, 0)`;
  };

  return (
    <div
      role="listbox"
      className={`bevel-frame-outer absolute inset-x-0 top-full z-30 mt-1.5 rounded-[12px] p-1 ${closing ? "mp-dropdown-out" : "mp-dropdown-in"}`}
    >
      <div
        ref={listRef}
        onPointerLeave={() => moveHighlight(null)}
        className="bevel-menu-panel relative rounded-[8px] p-1"
      >
        <span
          ref={highlightRef}
          aria-hidden="true"
          className="bevel-tab-thumb pointer-events-none absolute inset-x-1 top-0 rounded-[7px] opacity-0"
          style={{ transition: `transform 260ms ${EASE_OUT}, height 260ms ${EASE_OUT}, opacity 150ms` }}
        />
        {FRAMEWORKS.map((f, i) => {
          const isOn = selected.includes(f.id);
          return (
            <button
              key={f.id}
              type="button"
              role="option"
              aria-selected={isOn}
              onPointerEnter={(e) => moveHighlight(e.currentTarget)}
              onFocus={(e) => moveHighlight(e.currentTarget)}
              onClick={() => onPick(f.id)}
              className="mp-item-in relative flex w-full cursor-pointer items-center justify-between gap-3 rounded-[7px] px-2.5 py-1.5 text-left outline-none"
              style={{ animationDelay: `${40 + i * 35}ms` }}
            >
              <span className="flex flex-col">
                <span className="text-[12px] font-medium text-zinc-900 dark:text-zinc-50">{f.label}</span>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400">{f.hint}</span>
              </span>
              <span className="flex h-4 w-4 items-center justify-center text-zinc-900 dark:text-zinc-50">
                {isOn && <CheckGlyph />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function useAnimatedOpen() {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const close = useCallback(() => {
    setClosing(true);
    window.setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 160);
  }, []);
  const toggle = useCallback(() => {
    if (open) close();
    else setOpen(true);
  }, [open, close]);
  return { open, closing, close, toggle };
}

function SingleDropdown() {
  const ref = useRef<HTMLDivElement | null>(null);
  const { open, closing, close, toggle } = useAnimatedOpen();
  const [value, setValue] = useState<FrameworkId>("next");
  useDismiss(ref, open, close);
  const current = FRAMEWORKS.find((f) => f.id === value)!;

  return (
    <div ref={ref} className="relative w-52">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={toggle}
        className="bevel-btn flex w-full cursor-pointer items-center justify-between rounded-[10px] px-3 py-2 text-xs font-medium text-zinc-900 dark:text-zinc-50"
      >
        <span key={value} className="mp-fade-in">{current.label}</span>
        <ChevronGlyph open={open && !closing} />
      </button>
      {open && (
        <DropdownPanel
          selected={[value]}
          closing={closing}
          onPick={(id) => {
            setValue(id);
            close();
          }}
        />
      )}
    </div>
  );
}

function MultiDropdown() {
  const ref = useRef<HTMLDivElement | null>(null);
  const { open, closing, close, toggle } = useAnimatedOpen();
  const [values, setValues] = useState<FrameworkId[]>(["next", "astro"]);
  useDismiss(ref, open, close);

  const shown = values.slice(0, 2);
  const extra = values.length - shown.length;

  return (
    <div ref={ref} className="relative w-60">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={toggle}
        className="bevel-btn flex min-h-[38px] w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] px-2 py-1.5 text-xs font-medium text-zinc-900 dark:text-zinc-50"
      >
        <span className="flex min-w-0 flex-wrap items-center gap-1">
          {values.length === 0 && <span className="px-1 text-zinc-500">Pick frameworks</span>}
          {shown.map((v) => (
            <span key={v} className="mp-chip-in bevel-pill rounded-full px-2 py-0.5 text-[11px]">
              {FRAMEWORKS.find((f) => f.id === v)!.label}
            </span>
          ))}
          {extra > 0 && (
            <span key={`extra-${extra}`} className="mp-pop font-mono text-[10px] text-zinc-500">
              +{extra}
            </span>
          )}
        </span>
        <ChevronGlyph open={open && !closing} />
      </button>
      {open && (
        <DropdownPanel
          selected={values}
          closing={closing}
          onPick={(id) =>
            setValues((vs) => (vs.includes(id) ? vs.filter((v) => v !== id) : [...vs, id]))
          }
        />
      )}
    </div>
  );
}

export function MotionDropdownDemo({ initial = "single", switcher = true }: VariantDemoProps<DropdownVariant>) {
  const [variant, setVariant] = useState<DropdownVariant>(initial);
  return (
    <VariantShell options={DROPDOWN_VARIANTS} value={variant} onChange={setVariant} switcher={switcher} label="Dropdown" minHeight={250}>
      <div className="self-start pt-2">
        {variant === "single" ? <SingleDropdown /> : <MultiDropdown />}
      </div>
    </VariantShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Flip Calendar                                                           */
/* -------------------------------------------------------------------------- */

export type CalendarVariant = "single" | "range";

const CALENDAR_VARIANTS: readonly { id: CalendarVariant; label: string }[] = [
  { id: "single", label: "Single" },
  { id: "range", label: "Range" },
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const TODAY = { y: 2026, m: 11, d: 5 };

function monthCells(y: number, m: number) {
  const first = new Date(y, m, 1);
  const offset = (first.getDay() + 6) % 7; // Monday first
  const days = new Date(y, m + 1, 0).getDate();
  const cells: (number | null)[] = Array(offset).fill(null);
  for (let d = 1; d <= days; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return cells;
}

function dayKey(y: number, m: number, d: number) {
  return y * 10000 + m * 100 + d;
}

export function FlipCalendarDemo({ initial = "range", switcher = true }: VariantDemoProps<CalendarVariant>) {
  const [variant, setVariant] = useState<CalendarVariant>(initial);
  const [cursor, setCursor] = useState({ y: TODAY.y, m: TODAY.m });
  const [dir, setDir] = useState<1 | -1>(1);
  const [single, setSingle] = useState<number | null>(dayKey(2026, 11, 12));
  const [range, setRange] = useState<{ a: number | null; b: number | null }>({
    a: dayKey(2026, 11, 8),
    b: dayKey(2026, 11, 14),
  });
  const [hover, setHover] = useState<number | null>(null);

  const cells = useMemo(() => monthCells(cursor.y, cursor.m), [cursor]);

  const shift = (delta: 1 | -1) => {
    setDir(delta);
    setCursor(({ y, m }) => {
      const nm = m + delta;
      return { y: y + Math.floor(nm / 12), m: ((nm % 12) + 12) % 12 };
    });
  };

  const end = range.b ?? (range.a !== null && hover !== null ? hover : null);
  const lo = range.a !== null && end !== null ? Math.min(range.a, end) : range.a;
  const hi = range.a !== null && end !== null ? Math.max(range.a, end) : range.a;

  const pick = (k: number) => {
    if (variant === "single") {
      setSingle(k);
      return;
    }
    if (range.a === null || range.b !== null) setRange({ a: k, b: null });
    else setRange({ a: range.a, b: k });
  };

  const span = range.a !== null && range.b !== null ? Math.abs(range.b - range.a) + 1 : 0;

  return (
    <VariantShell options={CALENDAR_VARIANTS} value={variant} onChange={setVariant} switcher={switcher} label="Calendar" minHeight={270}>
      <div className="bevel-frame-outer w-[262px] rounded-[16px] p-1">
        <div className="bevel-frame-inner overflow-hidden rounded-[12px] p-3">
          <div className="mb-2.5 flex items-center justify-between">
            <button type="button" aria-label="Previous month" onClick={() => shift(-1)} className="bevel-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px]">
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3"><path d="M10 3.5L5.5 8l4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <div className="relative h-5 flex-1 overflow-hidden text-center">
              <span
                key={`${cursor.y}-${cursor.m}`}
                className={`absolute inset-0 text-[15px] leading-5 font-medium tracking-[-0.01em] text-zinc-950 dark:text-zinc-50 ${dir === 1 ? "mp-slide-next" : "mp-slide-prev"}`}
              >
                {MONTHS[cursor.m]} <span className="text-zinc-400">{cursor.y}</span>
              </span>
            </div>
            <button type="button" aria-label="Next month" onClick={() => shift(1)} className="bevel-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px]">
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3"><path d="M6 3.5L10.5 8 6 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>

          <div className="grid grid-cols-7 text-center font-mono text-[9.5px] text-zinc-400 dark:text-zinc-500">
            {WEEKDAYS.map((w) => <span key={w} className="py-1">{w}</span>)}
          </div>

          <div
            key={`${cursor.y}-${cursor.m}`}
            className={`grid grid-cols-7 gap-y-0.5 ${dir === 1 ? "mp-slide-next" : "mp-slide-prev"}`}
            onPointerLeave={() => setHover(null)}
          >
            {cells.map((d, i) => {
              if (d === null) return <span key={`e${i}`} />;
              const k = dayKey(cursor.y, cursor.m, d);
              const col = i % 7;
              const isToday = cursor.y === TODAY.y && cursor.m === TODAY.m && d === TODAY.d;
              const isSingle = variant === "single" && single === k;
              const inRange = variant === "range" && lo !== null && hi !== null && k >= lo && k <= hi;
              const isEdge = variant === "range" && (k === lo || k === hi);
              const roundL = inRange && (k === lo || col === 0 || d === 1);
              const roundR = inRange && (k === hi || col === 6 || d === new Date(cursor.y, cursor.m + 1, 0).getDate());
              return (
                <div
                  key={k}
                  className={`relative flex h-8 items-center justify-center ${inRange ? "bg-zinc-900/[0.07] dark:bg-white/[0.08]" : ""} ${roundL ? "rounded-l-full" : ""} ${roundR ? "rounded-r-full" : ""}`}
                  style={{ transition: "background-color 220ms" }}
                >
                  <button
                    type="button"
                    onClick={() => pick(k)}
                    onPointerEnter={() => setHover(k)}
                    aria-pressed={isSingle || isEdge}
                    aria-label={`${MONTHS[cursor.m]} ${d}`}
                    className={`relative z-10 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[11.5px] tabular-nums transition-[transform,color] duration-200 hover:scale-110 active:scale-95 ${
                      isSingle || isEdge
                        ? "bevel-btn-primary mp-pop font-semibold"
                        : "text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    {d}
                    {isToday && !(isSingle || isEdge) && (
                      <span aria-hidden="true" className="mp-pulse-ring absolute inset-0 rounded-full border border-zinc-900/40 dark:border-white/40" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-black/[0.06] pt-2.5 text-[11px] dark:border-white/[0.07]">
            <span className="text-zinc-500 dark:text-zinc-400">
              {variant === "single"
                ? single
                  ? `${MONTHS[Math.floor((single % 10000) / 100)].slice(0, 3)} ${single % 100}`
                  : "Pick a date"
                : range.b === null
                  ? "Pick an end date"
                  : `${span} nights`}
            </span>
            <span key={`${single}-${range.a}-${range.b}`} className="mp-pop bevel-pill rounded-full px-2 py-0.5 font-mono text-[10px] text-zinc-700 dark:text-zinc-200">
              {variant === "single" ? "1 day" : span ? `${span}d` : "…"}
            </span>
          </div>
        </div>
      </div>
    </VariantShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Range Selector (Apple-style)                                            */
/* -------------------------------------------------------------------------- */

export type RangeSelectorVariant = "timeframe" | "dual";

const RANGE_VARIANTS: readonly { id: RangeSelectorVariant; label: string }[] = [
  { id: "timeframe", label: "Timeframe" },
  { id: "dual", label: "Dual" },
];

const TIMEFRAMES = [
  { id: "1D", points: 28, seed: 11, vol: 0.9 },
  { id: "1W", points: 34, seed: 29, vol: 1.4 },
  { id: "1M", points: 40, seed: 47, vol: 2.2 },
  { id: "6M", points: 46, seed: 83, vol: 3.4 },
  { id: "1Y", points: 52, seed: 131, vol: 5 },
] as const;

type TimeframeId = (typeof TIMEFRAMES)[number]["id"];

function buildSeries(points: number, seed: number, vol: number) {
  const rnd = seeded(seed);
  const out: number[] = [];
  let v = 182;
  for (let i = 0; i < points; i++) {
    v += (rnd() - 0.44) * vol * 2.2;
    out.push(v);
  }
  return out;
}

function TimeframeSelector() {
  const [tf, setTf] = useState<TimeframeId>("1M");
  const [scrub, setScrub] = useState<number | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pill, setPill] = useState({ x: 0, w: 0 });

  const cfg = TIMEFRAMES.find((t) => t.id === tf)!;
  const series = useMemo(() => buildSeries(cfg.points, cfg.seed, cfg.vol), [cfg]);
  const W = 252;
  const H = 92;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const pts = series.map((v, i) => [(i / (series.length - 1)) * W, H - 6 - ((v - min) / (max - min || 1)) * (H - 14)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const up = series[series.length - 1] >= series[0];
  const idx = scrub ?? series.length - 1;
  const val = series[idx];
  const change = ((series[series.length - 1] - series[0]) / series[0]) * 100;
  const gradId = useId().replace(/:/g, "");

  useEffect(() => {
    const el = tabRefs.current[tf];
    if (!el) return;
    const sync = () => setPill({ x: el.offsetLeft, w: el.offsetWidth });
    const raf = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(raf);
  }, [tf]);

  return (
    <div className="bevel-frame-outer w-[284px] rounded-[18px] p-1">
      <div className="bevel-frame-inner rounded-[14px] p-3.5">
        <div className="flex items-start justify-between">
          <div>
            <div className="font-mono text-[10px] tracking-wide text-zinc-500 uppercase">CMPS · ComposeUI</div>
            <div key={`${tf}-${scrub === null}`} className="mp-fade-in mt-0.5 text-[24px] leading-none font-semibold tracking-[-0.02em] text-zinc-950 tabular-nums dark:text-zinc-50">
              ${val.toFixed(2)}
            </div>
          </div>
          <span
            key={tf}
            className={`mp-pop rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${up ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" : "bg-rose-500/12 text-rose-600 dark:text-rose-400"}`}
          >
            {up ? "▲" : "▼"} {Math.abs(change).toFixed(2)}%
          </span>
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="mt-3 h-[92px] w-full touch-none overflow-visible"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
            setScrub(Math.round(t * (series.length - 1)));
          }}
          onPointerLeave={() => setScrub(null)}
        >
          <defs>
            <linearGradient id={`g${gradId}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={up ? "#10b981" : "#f43f5e"} stopOpacity="0.28" />
              <stop offset="100%" stopColor={up ? "#10b981" : "#f43f5e"} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path key={`a${tf}`} d={area} fill={`url(#g${gradId})`} className="mp-fade-in" />
          <path
            key={`l${tf}`}
            d={line}
            fill="none"
            stroke={up ? "#10b981" : "#f43f5e"}
            strokeWidth="1.8"
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={1}
            className="mp-draw-slow"
          />
          {scrub !== null && (
            <g>
              <line x1={pts[idx][0]} x2={pts[idx][0]} y1={0} y2={H} className="stroke-zinc-400/60" strokeDasharray="2 3" />
              <circle cx={pts[idx][0]} cy={pts[idx][1]} r="4" fill={up ? "#10b981" : "#f43f5e"} className="stroke-white dark:stroke-zinc-900" strokeWidth="2" />
            </g>
          )}
        </svg>

        <div className="bevel-well relative mt-3 flex rounded-full p-0.5">
          <span
            aria-hidden="true"
            className="bevel-tab-thumb absolute top-0.5 bottom-0.5 rounded-full"
            style={{ width: pill.w, transform: `translate3d(${pill.x}px,0,0)`, transition: `transform 420ms ${SPRING}, width 420ms ${SPRING}` }}
          />
          {TIMEFRAMES.map((t) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              type="button"
              aria-pressed={tf === t.id}
              onClick={() => setTf(t.id)}
              className={`relative z-10 flex-1 cursor-pointer rounded-full py-1 font-mono text-[10.5px] font-medium transition-colors ${tf === t.id ? "text-zinc-950 dark:text-zinc-50" : "text-zinc-500"}`}
            >
              {t.id}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const HIST = (() => {
  const rnd = seeded(7);
  return Array.from({ length: 28 }, (_, i) => {
    const bell = Math.exp(-((i - 11) ** 2) / 40) * 0.8 + Math.exp(-((i - 20) ** 2) / 18) * 0.45;
    return 0.12 + bell * 0.85 + rnd() * 0.12;
  });
})();

function DualRange() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [lo, setLo] = useState(25);
  const [hi, setHi] = useState(70);
  const [drag, setDrag] = useState<"lo" | "hi" | null>(null);
  const STEP = 2;

  const valueAt = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    return Math.round((t * 100) / STEP) * STEP;
  };

  const onDown = (which: "lo" | "hi") => (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(which);
  };
  const onMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    const v = valueAt(e.clientX);
    if (drag === "lo") setLo(Math.min(v, hi - STEP * 3));
    else setHi(Math.max(v, lo + STEP * 3));
  };
  const onKey = (which: "lo" | "hi") => (e: ReactKeyboardEvent) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? STEP : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -STEP : 0;
    if (!d) return;
    e.preventDefault();
    if (which === "lo") setLo((v) => Math.max(0, Math.min(v + d, hi - STEP * 3)));
    else setHi((v) => Math.min(100, Math.max(v + d, lo + STEP * 3)));
  };

  const price = (v: number) => `$${Math.round(v * 12)}`;

  const thumb = (which: "lo" | "hi", v: number) => (
    <button
      type="button"
      role="slider"
      aria-label={which === "lo" ? "Minimum price" : "Maximum price"}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      aria-valuetext={price(v)}
      onPointerDown={onDown(which)}
      onPointerMove={onMove}
      onPointerUp={() => setDrag(null)}
      onKeyDown={onKey(which)}
      className="bevel-btn absolute top-1/2 z-10 h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full active:cursor-grabbing"
      style={{ left: `${v}%` }}
    >
      <span
        className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-[6px] bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-white dark:bg-zinc-100 dark:text-zinc-950"
        style={{
          opacity: drag === which ? 1 : 0,
          transform: `translate(-50%, ${drag === which ? 0 : 6}px) scale(${drag === which ? 1 : 0.7})`,
          left: "50%",
          transition: `all 280ms ${SPRING}`,
        }}
      >
        {price(v)}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-[7px] rounded-full bg-zinc-900 dark:bg-zinc-100"
        style={{ transform: `scale(${drag === which ? 0.6 : 1})`, transition: `transform 260ms ${SPRING}` }}
      />
    </button>
  );

  return (
    <div className="bevel-frame-outer w-[284px] rounded-[18px] p-1">
      <div className="bevel-frame-inner rounded-[14px] px-4 pt-3.5 pb-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[12px] font-medium text-zinc-900 dark:text-zinc-50">Price range</span>
          <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
            {price(lo)} – {price(hi)}
          </span>
        </div>
        <div className="mt-4 flex h-14 items-end gap-[3px]" aria-hidden="true">
          {HIST.map((h, i) => {
            const pos = (i / (HIST.length - 1)) * 100;
            const inside = pos >= lo && pos <= hi;
            return (
              <span
                key={i}
                className={`flex-1 rounded-t-[3px] ${inside ? "bg-zinc-900 dark:bg-zinc-100" : "bg-zinc-300/70 dark:bg-zinc-700/70"}`}
                style={{
                  height: `${h * 100}%`,
                  transform: `scaleY(${inside ? 1 : 0.82})`,
                  transformOrigin: "bottom",
                  transition: `transform 380ms ${SPRING}, background-color 200ms`,
                }}
              />
            );
          })}
        </div>
        <div ref={trackRef} className="bevel-well relative mt-1 h-2 rounded-full">
          <span
            aria-hidden="true"
            className="absolute inset-y-0 rounded-full bg-zinc-900 dark:bg-zinc-100"
            style={{ left: `${lo}%`, right: `${100 - hi}%` }}
          />
          {thumb("lo", lo)}
          {thumb("hi", hi)}
        </div>
        <div className="mt-3 flex justify-between font-mono text-[9px] text-zinc-400" aria-hidden="true">
          {[0, 25, 50, 75, 100].map((t) => (
            <span key={t}>{price(t)}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RangeSelectorDemo({ initial = "timeframe", switcher = true }: VariantDemoProps<RangeSelectorVariant>) {
  const [variant, setVariant] = useState<RangeSelectorVariant>(initial);
  return (
    <VariantShell options={RANGE_VARIANTS} value={variant} onChange={setVariant} switcher={switcher} label="Range selector" minHeight={220}>
      {variant === "timeframe" ? <TimeframeSelector /> : <DualRange />}
    </VariantShell>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Motion Switch                                                           */
/* -------------------------------------------------------------------------- */

export type MotionSwitchVariant = "squish" | "daynight" | "check";

const SWITCH_VARIANTS: readonly { id: MotionSwitchVariant; label: string }[] = [
  { id: "squish", label: "Squish" },
  { id: "daynight", label: "Day / Night" },
  { id: "check", label: "Check" },
];

function SquishSwitch({ on, setOn }: { on: boolean; setOn: (v: boolean) => void }) {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setOn(!on)}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      className={`relative h-[30px] w-[52px] cursor-pointer rounded-full ${on ? "bg-zinc-900 dark:bg-zinc-100" : "bevel-well"}`}
      style={{ transition: "background-color 300ms" }}
    >
      <span
        className="bevel-btn absolute top-[3px] h-6 rounded-full"
        style={{
          width: pressed ? 31 : 24,
          left: 3,
          transform: `translateX(${on ? (pressed ? 15 : 22) : 0}px)`,
          transition: `transform 420ms ${SPRING}, width 260ms ${SPRING}`,
        }}
      />
    </button>
  );
}

function DayNightSwitch({ on, setOn }: { on: boolean; setOn: (v: boolean) => void }) {
  const stars = [
    [12, 8, 1.2], [20, 18, 0.9], [30, 9, 1], [9, 20, 0.8], [26, 23, 0.7],
  ] as const;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Dark mode"
      onClick={() => setOn(!on)}
      className="relative h-9 w-[72px] cursor-pointer overflow-hidden rounded-full shadow-[inset_0_2px_6px_rgba(0,0,0,0.25)]"
      style={{
        background: on ? "linear-gradient(180deg,#0b1026,#1e2a5a)" : "linear-gradient(180deg,#7cc4ff,#c9e8ff)",
        transition: "background 500ms",
      }}
    >
      <svg aria-hidden="true" viewBox="0 0 72 36" className="absolute inset-0 h-full w-full">
        {stars.map(([x, y, r], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            fill="white"
            style={{ opacity: on ? 1 : 0, transform: `translateY(${on ? 0 : 6}px)`, transition: `all 500ms ${EASE_OUT} ${i * 50}ms` }}
          />
        ))}
        <g style={{ transform: `translateX(${on ? 40 : 0}px)`, opacity: on ? 0 : 1, transition: `all 600ms ${EASE_OUT}` }}>
          <ellipse cx="22" cy="27" rx="9" ry="4.5" fill="white" />
          <ellipse cx="30" cy="25" rx="7" ry="5" fill="white" />
        </g>
      </svg>
      <span
        className="absolute top-[4px] h-7 w-7 rounded-full shadow-[0_2px_6px_rgba(0,0,0,0.3)]"
        style={{
          left: 4,
          transform: `translateX(${on ? 36 : 0}px)`,
          background: on ? "#e8e6dc" : "radial-gradient(circle at 35% 35%,#ffe680,#ffb703)",
          transition: `transform 560ms ${SPRING}, background 400ms`,
        }}
      >
        {[[8, 7, 3], [17, 15, 2.4], [10, 18, 1.6]].map(([x, y, r], i) => (
          <span
            key={i}
            className="absolute rounded-full bg-black/10"
            style={{ left: x, top: y, width: r * 2, height: r * 2, opacity: on ? 1 : 0, transition: "opacity 300ms 150ms" }}
          />
        ))}
      </span>
    </button>
  );
}

function CheckSwitch({ on, setOn }: { on: boolean; setOn: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setOn(!on)}
      className={`relative h-8 w-[60px] cursor-pointer rounded-full ${on ? "bg-emerald-500" : "bevel-well"}`}
      style={{ transition: "background-color 300ms" }}
    >
      <span
        className="bevel-btn absolute top-1 flex h-6 w-6 items-center justify-center rounded-full"
        style={{ left: 4, transform: `translateX(${on ? 28 : 0}px) rotate(${on ? 360 : 0}deg)`, transition: `transform 480ms ${SPRING}` }}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={`h-3 w-3 ${on ? "text-emerald-600" : "text-zinc-500"}`}>
          <path d="M4 8.5l2.6 2.6L12 5.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: on ? 0 : 1, transition: `stroke-dashoffset 360ms ${EASE_OUT} 160ms` }} />
          <path d="M5 5l6 6M11 5l-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: on ? 1 : 0, transition: `stroke-dashoffset 300ms ${EASE_OUT}` }} />
        </svg>
      </span>
    </button>
  );
}

export function MotionSwitchDemo({ initial = "squish", switcher = true }: VariantDemoProps<MotionSwitchVariant>) {
  const [variant, setVariant] = useState<MotionSwitchVariant>(initial);
  const [on, setOn] = useState(true);
  return (
    <VariantShell options={SWITCH_VARIANTS} value={variant} onChange={setVariant} switcher={switcher} label="Switch" minHeight={80}>
      <div className="flex items-center gap-3">
        {variant === "squish" && <SquishSwitch on={on} setOn={setOn} />}
        {variant === "daynight" && <DayNightSwitch on={on} setOn={setOn} />}
        {variant === "check" && <CheckSwitch on={on} setOn={setOn} />}
        <span key={String(on)} className="mp-fade-in w-6 font-mono text-[10px] text-zinc-500">
          {on ? "on" : "off"}
        </span>
      </div>
    </VariantShell>
  );
}
