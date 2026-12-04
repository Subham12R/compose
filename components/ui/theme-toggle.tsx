"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  THEME_EFFECT_OPTIONS,
  type ThemeEffect,
  toggleThemeWithTransition,
  useTheme,
  useThemeEffect,
} from "@/lib/theme-store";
import FigmaFrame from "./figma-frame";
import { CheckIcon, ChevronDownIcon } from "./icons";

const RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

export function ThemeToggleIcon({ isDark }: { isDark: boolean }) {
  const maskId = useId();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={`h-[18px] w-[18px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-12 ${
        isDark
          ? "text-zinc-200 group-hover:text-sky-300"
          : "text-zinc-700 group-hover:text-amber-500"
      }`}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <circle
            cx={isDark ? 17 : 24}
            cy={isDark ? 7 : 4}
            r={isDark ? 7 : 0}
            fill="black"
            className="transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
        </mask>
      </defs>

      <circle
        cx="12"
        cy="12"
        r={isDark ? 8.5 : 5}
        fill="currentColor"
        mask={`url(#${maskId})`}
        className="transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
      />

      <g
        className={`origin-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDark ? "scale-0 rotate-45 opacity-0" : "scale-100 rotate-0 opacity-100"
        }`}
      >
        {RAY_ANGLES.map((angle) => (
          <line
            key={angle}
            x1="12"
            y1="2.25"
            x2="12"
            y2="4.25"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            transform={`rotate(${angle} 12 12)`}
          />
        ))}
      </g>
    </svg>
  );
}

export function ThemeEffectIcon({
  effect,
  className = "h-3.5 w-3.5",
}: {
  effect: ThemeEffect;
  className?: string;
}) {
  if (effect === "triangle" || effect === "triangle-blur") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
        <polygon
          points="8,2.5 13.75,12.75 2.25,12.75"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
          strokeDasharray={effect === "triangle-blur" ? "2 1.75" : undefined}
        />
      </svg>
    );
  }

  if (
    effect === "circle" ||
    effect === "circle-blur" ||
    effect === "circle-blur-top-left"
  ) {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
        <circle
          cx="8"
          cy="8"
          r="5.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeDasharray={effect === "circle" ? undefined : "2.1 1.7"}
        />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
      <polygon
        points="8,2 14,8 8,14 2,8"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        strokeDasharray={effect === "polygon-gradient" ? "2.4 1.6" : undefined}
      />
    </svg>
  );
}

interface ThemeToggleControlProps {
  compact?: boolean;
  showEffectPicker?: boolean;
  showFigmaFrame?: boolean;
  align?: "left" | "right";
}

export default function ThemeToggleControl({
  compact = false,
  showEffectPicker = true,
  showFigmaFrame = false,
  align = "right",
}: ThemeToggleControlProps) {
  const { isDark } = useTheme();
  const { effect, setThemeEffect } = useThemeEffect();
  const [menuOpen, setMenuOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  function handleToggleClick(e: React.MouseEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleThemeWithTransition({
      x: Math.round(rect.left + rect.width / 2),
      y: Math.round(rect.top + rect.height / 2),
    });
  }

  const activeMeta =
    THEME_EFFECT_OPTIONS.find((item) => item.id === effect) ??
    THEME_EFFECT_OPTIONS[3];

  return (
    <div ref={rootRef} className="relative inline-flex items-center gap-1.5">
      {showEffectPicker && (
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-haspopup="listbox"
            aria-label={`Transition effect: ${activeMeta.label}`}
            title={`Transition effect: ${activeMeta.label}`}
            className={`bevel-btn group relative cursor-pointer items-center gap-1.5 rounded-[10px] text-[11px] font-medium text-zinc-700 dark:text-zinc-200 ${
              compact ? "hidden h-8 px-2 sm:inline-flex" : "inline-flex h-8 px-2.5"
            }`}
          >
            {showFigmaFrame && <FigmaFrame compact />}
            <ThemeEffectIcon effect={effect} className="h-3.5 w-3.5" />
            {!compact && <span>{activeMeta.label}</span>}
            <ChevronDownIcon
              className={`h-3 w-3 opacity-60 transition-transform duration-200 ${
                menuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {menuOpen && (
            <div
              role="listbox"
              aria-label="Theme transition effect"
              className={`bevel-frame-outer motion-pop-in absolute top-full z-50 mt-1.5 w-48 rounded-[12px] p-1 ${
                align === "right" ? "right-0" : "left-0"
              }`}
            >
              <div className="bevel-menu-panel rounded-[8px] p-1">
                <p className="px-2 pt-0.5 pb-1 text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
                  Effect
                </p>
                <div className="space-y-0.5">
                  {THEME_EFFECT_OPTIONS.map((opt) => {
                    const active = effect === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          setThemeEffect(opt.id);
                          setMenuOpen(false);
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2 py-1 text-left text-[11px] transition-colors ${
                          active
                            ? "bg-black/[0.06] font-medium text-zinc-950 dark:bg-white/[0.1] dark:text-zinc-50"
                            : "text-zinc-600 hover:bg-black/[0.04] hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <ThemeEffectIcon
                            effect={opt.id}
                            className="h-3.5 w-3.5 shrink-0 opacity-85"
                          />
                          <span>{opt.label}</span>
                        </span>
                        {active && (
                          <CheckIcon
                            className="h-3 w-3 shrink-0 text-zinc-800 dark:text-zinc-200"
                            drawn
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={handleToggleClick}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        aria-pressed={isDark}
        className="bevel-btn group relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px]"
      >
        {showFigmaFrame && <FigmaFrame compact />}
        <ThemeToggleIcon isDark={isDark} />
      </button>
    </div>
  );
}
