"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createIcon } from "@/components/ui/compose-icons";

const ArrowRight = createIcon("arrow-right", { strokeWidth: 2, animate: false });
const Check = createIcon("check", { strokeWidth: 2, animate: false });
const Download = createIcon("download", { strokeWidth: 2, animate: false });
const LoaderCircle = createIcon("loader", { strokeWidth: 2, animate: false });
const Mail = createIcon("mail", { strokeWidth: 2, animate: false });
const Trash2 = createIcon("trash", { strokeWidth: 2, animate: false });

/* -------------------------------------------------------------------------- */
/* Animated Button                                                             */
/* Gradient + inset-highlight construction borrowed from autm's RichButton,    */
/* tuned to the monochrome zinc bevel used across ComposeUI.                   */
/* -------------------------------------------------------------------------- */

export type AnimatedButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "link";

export type AnimatedButtonSize = "sm" | "md" | "lg" | "icon";

/** How the icon reacts while the button is hovered. */
export type IconMotion = "nudge" | "drop" | "wiggle" | "tilt" | "swap" | "none";

export interface AnimatedButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AnimatedButtonVariant;
  size?: AnimatedButtonSize;
  /** Icon before the label (or the only content for size="icon"). */
  icon?: ReactNode;
  /** Icon after the label. */
  trailingIcon?: ReactNode;
  iconMotion?: IconMotion;
  /** Swaps the label for a spinner, keeping the button's width. */
  loading?: boolean;
  /** Swaps the label for a check that pops in. */
  done?: boolean;
  /** Ink ripple from the press point. */
  ripple?: boolean;
}

const VARIANT: Record<AnimatedButtonVariant, string> = {
  primary:
    "ab-fill bg-linear-to-b from-zinc-800 to-zinc-950 text-white border border-zinc-950/60 shadow-[0_1px_2px_rgba(0,0,0,0.25),0_6px_14px_-6px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] [text-shadow:0_1px_0_rgb(0_0_0/0.6)] hover:brightness-125 dark:from-white dark:to-zinc-300 dark:text-zinc-900 dark:border-white/30 dark:shadow-[0_1px_2px_rgba(0,0,0,0.5),0_8px_18px_-8px_rgba(255,255,255,0.25),inset_0_1px_0_rgba(255,255,255,1)] dark:[text-shadow:0_1px_0_rgb(255_255_255/0.7)] dark:hover:brightness-105",
  secondary:
    "ab-fill bg-linear-to-b from-white to-zinc-100 text-zinc-900 border border-zinc-950/10 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_4px_10px_-4px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,1)] hover:from-white hover:to-zinc-50 dark:from-zinc-800 dark:to-zinc-900 dark:text-zinc-50 dark:border-white/10 dark:shadow-[0_1px_2px_rgba(0,0,0,0.5),0_6px_14px_-6px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)] dark:hover:from-zinc-700 dark:hover:to-zinc-900",
  outline:
    "bg-transparent text-zinc-900 border border-zinc-950/15 hover:border-zinc-950/25 hover:bg-zinc-950/[0.04] dark:text-zinc-50 dark:border-white/15 dark:hover:border-white/25 dark:hover:bg-white/[0.06]",
  ghost:
    "bg-transparent text-zinc-500 border border-transparent hover:text-zinc-900 hover:bg-zinc-950/[0.05] dark:text-zinc-400 dark:hover:text-white dark:hover:bg-white/[0.07]",
  destructive:
    "ab-fill bg-linear-to-b from-red-400 to-red-500 text-white border border-red-700/50 shadow-[0_1px_2px_rgba(127,29,29,0.25),0_6px_14px_-6px_rgba(239,68,68,0.55),inset_0_1px_0_rgba(255,255,255,0.3)] [text-shadow:0_1px_0_rgb(153_27_27/0.7)] hover:brightness-110 dark:from-red-400/95 dark:to-red-500/90 dark:border-red-300/20",
  link: "ab-link bg-transparent border border-transparent text-zinc-900 dark:text-zinc-50",
};

const SIZE: Record<AnimatedButtonSize, string> = {
  sm: "h-8 gap-1.5 rounded-[9px] px-3 text-[13px] [&_svg]:size-3.5",
  md: "h-9 gap-2 rounded-[10px] px-4 text-sm [&_svg]:size-4",
  lg: "h-11 gap-2.5 rounded-[12px] px-5 text-[15px] [&_svg]:size-[18px]",
  icon: "size-9 rounded-[10px] [&_svg]:size-4",
};

const AB_STYLES = `
.ab-btn{transition:transform 260ms cubic-bezier(.34,1.56,.64,1),filter 200ms ease,background-color 200ms ease,border-color 200ms ease,color 200ms ease,box-shadow 200ms ease;}
.ab-btn:not(:disabled):hover{transform:translateY(-1px);}
.ab-btn:not(:disabled):active{transform:translateY(0.5px) scale(.96);transition-duration:90ms;}
.ab-shine{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;}
.ab-shine::before{content:"";position:absolute;top:0;bottom:0;left:-60%;width:45%;transform:translateX(0) skewX(-20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.28),transparent);opacity:0;}
.ab-btn:not(:disabled):hover .ab-shine::before{animation:ab-shine 820ms cubic-bezier(.22,1,.36,1);}
@keyframes ab-shine{0%{opacity:1;transform:translateX(0) skewX(-20deg)}100%{opacity:1;transform:translateX(420%) skewX(-20deg)}}
.ab-ripple{position:absolute;border-radius:9999px;pointer-events:none;width:12px;height:12px;margin:-6px 0 0 -6px;background:currentColor;opacity:.22;animation:ab-ripple 560ms cubic-bezier(.22,1,.36,1) forwards;}
@keyframes ab-ripple{to{transform:scale(18);opacity:0}}
.ab-icon{display:inline-flex;transition:transform 320ms cubic-bezier(.34,1.56,.64,1);}
.ab-btn:hover .ab-icon[data-motion="nudge"]{transform:translateX(3px);}
.ab-btn:hover .ab-icon[data-motion="tilt"]{transform:rotate(-12deg) translateY(-1px);}
.ab-btn:hover .ab-icon[data-motion="drop"]{animation:ab-drop 900ms cubic-bezier(.22,1,.36,1) infinite;}
.ab-btn:hover .ab-icon[data-motion="wiggle"]{animation:ab-wiggle 520ms ease-in-out;}
@keyframes ab-drop{0%{transform:translateY(0)}35%{transform:translateY(3px)}55%{transform:translateY(-1px)}75%,100%{transform:translateY(0)}}
@keyframes ab-wiggle{0%,100%{transform:rotate(0)}20%{transform:rotate(-14deg)}40%{transform:rotate(11deg)}60%{transform:rotate(-7deg)}80%{transform:rotate(4deg)}}
.ab-swap{position:relative;display:inline-flex;overflow:hidden;}
.ab-swap>span{display:inline-flex;transition:transform 380ms cubic-bezier(.22,1,.36,1),opacity 380ms ease;}
.ab-swap>span:last-child{position:absolute;inset:0;transform:translateX(-130%);opacity:0;}
.ab-btn:hover .ab-swap>span:first-child{transform:translateX(130%);opacity:0;}
.ab-btn:hover .ab-swap>span:last-child{transform:translateX(0);opacity:1;}
.ab-link .ab-label{position:relative;}
.ab-link .ab-label::after{content:"";position:absolute;left:0;right:0;bottom:-2px;height:1.5px;border-radius:2px;background:currentColor;transform:scaleX(0);transform-origin:right;transition:transform 360ms cubic-bezier(.22,1,.36,1);}
.ab-link:hover .ab-label::after{transform:scaleX(1);transform-origin:left;}
.ab-content{display:inline-flex;align-items:center;gap:inherit;transition:opacity 220ms ease,transform 260ms cubic-bezier(.22,1,.36,1),filter 220ms ease;}
.ab-busy .ab-content{opacity:0;transform:translateY(-6px);filter:blur(2px);}
.ab-status{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;}
.ab-status>*{animation:ab-pop 340ms cubic-bezier(.34,1.56,.64,1) both;}
@keyframes ab-pop{from{opacity:0;transform:translateY(6px) scale(.6)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){
  .ab-btn,.ab-icon,.ab-swap>span,.ab-content{transition:none!important;animation:none!important;}
  .ab-btn:hover .ab-icon{animation:none!important;transform:none!important;}
  .ab-shine,.ab-ripple{display:none;}
}
`;

/** Shared keyframes; render once per page (duplicates are harmless). */
export function AnimatedButtonStyles() {
  return <style dangerouslySetInnerHTML={{ __html: AB_STYLES }} />;
}

function MotionIcon({ motion, children }: { motion: IconMotion; children: ReactNode }) {
  if (motion === "swap") {
    return (
      <span className="ab-icon" data-motion="swap" aria-hidden="true">
        <span className="ab-swap">
          <span>{children}</span>
          <span>{children}</span>
        </span>
      </span>
    );
  }
  return (
    <span className="ab-icon" data-motion={motion} aria-hidden="true">
      {children}
    </span>
  );
}

export const AnimatedButton = forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  function AnimatedButton(
    {
      variant = "primary",
      size = "md",
      icon,
      trailingIcon,
      iconMotion = "nudge",
      loading = false,
      done = false,
      ripple = true,
      className = "",
      children,
      onPointerDown,
      disabled,
      type = "button",
      ...props
    },
    ref,
  ) {
    const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
    const nextId = useRef(0);
    const busy = loading || done;
    const isLink = variant === "link";
    const hasFill = variant === "primary" || variant === "destructive";

    const handlePointerDown = useCallback(
      (e: ReactPointerEvent<HTMLButtonElement>) => {
        onPointerDown?.(e);
        if (!ripple || isLink || busy) return;
        const r = e.currentTarget.getBoundingClientRect();
        const id = nextId.current++;
        setRipples((list) => [
          ...list.slice(-3),
          { id, x: Math.round(e.clientX - r.left), y: Math.round(e.clientY - r.top) },
        ]);
      },
      [onPointerDown, ripple, isLink, busy],
    );

    const leadMotion = trailingIcon ? "tilt" : iconMotion;

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        aria-busy={loading || undefined}
        onPointerDown={handlePointerDown}
        className={`ab-btn group relative isolate inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap font-medium tracking-[-0.01em] outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-50 dark:focus-visible:ring-offset-zinc-950 ${
          isLink ? "h-9 gap-1.5 px-1 text-sm [&_svg]:size-4" : SIZE[size]
        } ${VARIANT[variant]} ${busy ? "ab-busy" : ""} ${className}`}
        {...props}
      >
        {hasFill && <span aria-hidden="true" className="ab-shine" />}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
          {ripples.map((rp) => (
            <span
              key={rp.id}
              className="ab-ripple"
              style={{ left: rp.x, top: rp.y }}
              onAnimationEnd={() => setRipples((list) => list.filter((x) => x.id !== rp.id))}
            />
          ))}
        </span>
        <span className="ab-content">
          {icon && <MotionIcon motion={size === "icon" ? iconMotion : leadMotion}>{icon}</MotionIcon>}
          {children != null && <span className="ab-label">{children}</span>}
          {trailingIcon && <MotionIcon motion={iconMotion}>{trailingIcon}</MotionIcon>}
        </span>
        {busy && (
          <span className="ab-status" aria-hidden="true">
            {done ? (
              <Check key="done" strokeWidth={2.6} />
            ) : (
              <LoaderCircle key="load" className="animate-spin" strokeWidth={2.4} />
            )}
          </span>
        )}
      </button>
    );
  },
);

/* -------------------------------------------------------------------------- */
/* Demo                                                                        */
/* -------------------------------------------------------------------------- */

type DownloadPhase = "idle" | "loading" | "done";

function DownloadButton() {
  const [phase, setPhase] = useState<DownloadPhase>("idle");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const start = () => {
    if (phase !== "idle") return;
    setPhase("loading");
    timers.current.push(
      window.setTimeout(() => setPhase("done"), 1400),
      window.setTimeout(() => setPhase("idle"), 2900),
    );
  };

  return (
    <AnimatedButton
      variant="secondary"
      size="lg"
      trailingIcon={<Download />}
      iconMotion="drop"
      loading={phase === "loading"}
      done={phase === "done"}
      onClick={start}
    >
      Download
    </AnimatedButton>
  );
}

function DeleteButton() {
  const [armed, setArmed] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);
  return (
    <AnimatedButton
      variant="destructive"
      icon={<Trash2 />}
      iconMotion="wiggle"
      onClick={() => {
        setArmed((a) => !a);
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setArmed(false), 2200);
      }}
    >
      <span key={armed ? "sure" : "delete"} className="mp-fade-in inline-block">
        {armed ? "Sure?" : "Delete"}
      </span>
    </AnimatedButton>
  );
}

export function AnimatedButtonsDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex w-full flex-col items-center ${compact ? "gap-3" : "gap-5"}`}>
      <AnimatedButtonStyles />
      <div className="flex flex-wrap items-center justify-center gap-3">
        <AnimatedButton trailingIcon={<ArrowRight />}>Get started</AnimatedButton>
        <AnimatedButton variant="secondary">Secondary</AnimatedButton>
        <AnimatedButton variant="outline">Outline</AnimatedButton>
        <AnimatedButton variant="ghost">Ghost</AnimatedButton>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <DeleteButton />
        <AnimatedButton variant="outline" size="sm" icon={<Mail />} iconMotion="tilt">
          Invite
        </AnimatedButton>
        <DownloadButton />
        <AnimatedButton variant="outline" size="icon" icon={<ArrowRight />} iconMotion="swap" aria-label="Next" />
        <AnimatedButton variant="link" trailingIcon={<ArrowRight />}>
          Read the docs
        </AnimatedButton>
      </div>
    </div>
  );
}
