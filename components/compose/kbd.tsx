"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Kbd: tactile keycap and shortcut group with optional live key-press response.
 */

export interface KbdProps extends ComponentProps<"kbd"> {
  active?: boolean;
}

function Kbd({ active = false, className, ...props }: KbdProps) {
  return (
    <kbd
      data-slot="kbd"
      data-active={active ? "" : undefined}
      className={cn(
        "inline-flex min-w-[20px] items-center justify-center rounded-[5px] px-1.5 py-0.5 font-mono text-[10.5px] font-medium transition-colors duration-150 motion-reduce:transition-none",
        active ? "bevel-btn-primary" : "bevel-btn text-zinc-700 dark:text-zinc-200",
        className
      )}
      {...props}
    />
  );
}

export interface KbdGroupProps extends ComponentProps<"span"> {
  /** Optional key name (e.g. "k", "escape", " ") that depresses the group while held. */
  matchKey?: string;
  /** Controlled pressed state. */
  pressed?: boolean;
}

function KbdGroup({ matchKey, pressed, className, ...props }: KbdGroupProps) {
  const [livePressed, setLivePressed] = useState(false);

  useEffect(() => {
    if (!matchKey) return;
    const targetKey = matchKey.toLowerCase();
    const onKeyDown = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      if (e.key.toLowerCase() === targetKey) setLivePressed(true);
    };
    const onKeyUp = () => setLivePressed(false);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [matchKey]);

  const isPressed = pressed ?? livePressed;

  return (
    <span
      data-slot="kbd-group"
      data-pressed={isPressed ? "true" : undefined}
      className={cn(
        "motion-keycap inline-flex items-center gap-1 rounded-[8px] border border-black/[0.08] bg-zinc-50/90 p-1 shadow-[0_2px_0_rgba(0,0,0,0.06)] transition-all duration-150 motion-reduce:transition-none dark:border-white/[0.1] dark:bg-zinc-900/90 dark:shadow-[0_2px_0_rgba(0,0,0,0.5)]",
        className
      )}
      {...props}
    />
  );
}

export { Kbd, KbdGroup };
