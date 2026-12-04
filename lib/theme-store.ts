"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

export type Theme = "light" | "dark";

export type ThemeEffect =
  | "noisy-blur"
  | "triangle"
  | "triangle-blur"
  | "circle"
  | "circle-blur"
  | "circle-blur-top-left"
  | "polygon"
  | "polygon-gradient";

export const THEME_EFFECT_OPTIONS: readonly {
  id: ThemeEffect;
  label: string;
}[] = [
  { id: "triangle", label: "Triangle" },
  { id: "triangle-blur", label: "Triangle Blur" },
  { id: "circle", label: "Circle" },
  { id: "circle-blur", label: "Circle Blur" },
  { id: "circle-blur-top-left", label: "Circle Blur Top Left" },
  { id: "polygon", label: "Polygon" },
  { id: "polygon-gradient", label: "Polygon Gradient" },
] as const;

export const THEME_STORAGE_KEY = "composeui-theme";
export const THEME_EFFECT_STORAGE_KEY = "composeui-theme-effect";

const DEFAULT_EFFECT: ThemeEffect = "circle-blur";
const COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();
const effectListeners = new Set<() => void>();

let memoryTheme: Theme | null = null;
let memoryEffect: ThemeEffect | null = null;

function isThemeEffect(val: string | null): val is ThemeEffect {
  return (
    val === "noisy-blur" || THEME_EFFECT_OPTIONS.some((opt) => opt.id === val)
  );
}

function readStoredTheme(): Theme | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : null;
  } catch {
    return null;
  }
}

function readStoredEffect(): ThemeEffect | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(THEME_EFFECT_STORAGE_KEY);
    return isThemeEffect(stored) ? stored : null;
  } catch {
    return null;
  }
}

function getSystemTheme(): Theme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia(COLOR_SCHEME_QUERY).matches ? "dark" : "light";
}

function applyThemeToDom(theme: Theme): void {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;
}

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

function emitEffect(): void {
  for (const listener of effectListeners) {
    listener();
  }
}

export function getThemeSnapshot(): Theme {
  if (typeof window === "undefined") return "light";
  return readStoredTheme() ?? memoryTheme ?? getSystemTheme();
}

export function getThemeServerSnapshot(): Theme {
  return "light";
}

export function getThemeEffectSnapshot(): ThemeEffect {
  if (typeof window === "undefined") return DEFAULT_EFFECT;
  return readStoredEffect() ?? memoryEffect ?? DEFAULT_EFFECT;
}

export function getThemeEffectServerSnapshot(): ThemeEffect {
  return DEFAULT_EFFECT;
}

export function setTheme(theme: Theme): void {
  memoryTheme = theme;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors in restricted browsing contexts.
    }
  }
  applyThemeToDom(theme);
  emit();
}

export function toggleTheme(): void {
  setTheme(getThemeSnapshot() === "dark" ? "light" : "dark");
}

export function setThemeEffect(effect: ThemeEffect): void {
  memoryEffect = effect;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(THEME_EFFECT_STORAGE_KEY, effect);
    } catch {
      // Ignore storage write errors in restricted browsing contexts.
    }
  }
  emitEffect();
}

const BLUR_TRIANGLE_MASK = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cdefs%3E%3Cfilter id='b' x='-30%25' y='-30%25' width='160%25' height='160%25'%3E%3CfeGaussianBlur stdDeviation='6'/%3E%3C/filter%3E%3C/defs%3E%3Cpolygon points='50,8 92,92 8,92' fill='white' filter='url(%23b)'/%3E%3C/svg%3E")`;

const CIRCLE_BLUR_MASK =
  "radial-gradient(circle, #ffffff 42%, rgba(255,255,255,0.65) 68%, transparent 100%)";

const POLYGON_GRADIENT_MASK =
  "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, rgba(255,255,255,0.65) 56%, transparent 72%)";

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

function animateThemeReveal(
  effect: ThemeEffect,
  origin?: { x: number; y: number }
): Keyframe[] {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const x = origin?.x ?? w / 2;
  const y = origin?.y ?? h / 2;
  const maxDx = Math.max(x, w - x);
  const maxDy = Math.max(y, h - y);
  const maxR = Math.hypot(maxDx, maxDy);
  const diamondR = (maxDx + maxDy) * 1.15;

  switch (effect) {
    case "circle":
      return [
        { clipPath: `circle(0px at ${x}px ${y}px)` },
        { clipPath: `circle(${maxR.toFixed(1)}px at ${x}px ${y}px)` },
      ];

    case "noisy-blur":
    case "circle-blur": {
      const targetR = maxR * 1.55;
      const size = targetR * 2;
      return [
        {
          maskImage: CIRCLE_BLUR_MASK,
          maskRepeat: "no-repeat",
          maskPosition: `${x.toFixed(1)}px ${y.toFixed(1)}px`,
          maskSize: "0px 0px",
          filter: effect === "noisy-blur" ? "blur(6px)" : "none",
        },
        {
          maskImage: CIRCLE_BLUR_MASK,
          maskRepeat: "no-repeat",
          maskPosition: `${(x - targetR).toFixed(1)}px ${(y - targetR).toFixed(1)}px`,
          maskSize: `${size.toFixed(1)}px ${size.toFixed(1)}px`,
          filter: "blur(0px)",
        },
      ];
    }

    case "circle-blur-top-left": {
      const targetR = Math.hypot(w, h) * 1.55;
      const size = targetR * 2;
      return [
        {
          maskImage: CIRCLE_BLUR_MASK,
          maskRepeat: "no-repeat",
          maskPosition: "0px 0px",
          maskSize: "0px 0px",
        },
        {
          maskImage: CIRCLE_BLUR_MASK,
          maskRepeat: "no-repeat",
          maskPosition: `${(-targetR).toFixed(1)}px ${(-targetR).toFixed(1)}px`,
          maskSize: `${size.toFixed(1)}px ${size.toFixed(1)}px`,
        },
      ];
    }

    case "triangle":
      return [
        { clipPath: "polygon(50% 0%, 50% 0%, 50% 0%)" },
        { clipPath: "polygon(50% -35%, -85% 135%, 185% 135%)" },
      ];

    case "triangle-blur":
      return [
        {
          maskImage: BLUR_TRIANGLE_MASK,
          maskRepeat: "no-repeat",
          maskPosition: "50% 0%",
          maskSize: "10% 10%",
          opacity: 0.92,
        },
        {
          maskImage: BLUR_TRIANGLE_MASK,
          maskRepeat: "no-repeat",
          maskPosition: "50% 60%",
          maskSize: "340% 240%",
          opacity: 1,
        },
      ];

    case "polygon":
      return [
        {
          clipPath: `polygon(${x}px ${y}px, ${x}px ${y}px, ${x}px ${y}px, ${x}px ${y}px)`,
        },
        {
          clipPath: `polygon(${x}px ${(y - diamondR).toFixed(1)}px, ${(x + diamondR).toFixed(1)}px ${y}px, ${x}px ${(y + diamondR).toFixed(1)}px, ${(x - diamondR).toFixed(1)}px ${y}px)`,
        },
      ];

    case "polygon-gradient":
      return [
        {
          maskImage: POLYGON_GRADIENT_MASK,
          maskRepeat: "no-repeat",
          maskPosition: "100% 100%",
          maskSize: "320% 320%",
          clipPath: `polygon(${x}px ${y}px, ${x}px ${y}px, ${x}px ${y}px, ${x}px ${y}px)`,
        },
        {
          maskImage: POLYGON_GRADIENT_MASK,
          maskRepeat: "no-repeat",
          maskPosition: "0% 0%",
          maskSize: "320% 320%",
          clipPath: `polygon(${x}px ${(y - diamondR).toFixed(1)}px, ${(x + diamondR).toFixed(1)}px ${y}px, ${x}px ${(y + diamondR).toFixed(1)}px, ${(x - diamondR).toFixed(1)}px ${y}px)`,
        },
      ];
  }
}

export function toggleThemeWithTransition(
  origin?: { x: number; y: number },
  effectOverride?: ThemeEffect
): void {
  const next: Theme = getThemeSnapshot() === "dark" ? "light" : "dark";
  const effect = effectOverride ?? getThemeEffectSnapshot();
  const root = typeof document !== "undefined" ? document.documentElement : null;
  const doc =
    typeof document !== "undefined"
      ? (document as DocumentWithTransition)
      : null;

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!doc || !root || !doc.startViewTransition || prefersReducedMotion) {
    setTheme(next);
    return;
  }

  root.setAttribute("data-theme-transition", effect);

  let noiseLayer: HTMLDivElement | null = null;
  if (effect === "noisy-blur") {
    noiseLayer = document.createElement("div");
    noiseLayer.setAttribute("aria-hidden", "true");
    noiseLayer.style.position = "fixed";
    noiseLayer.style.inset = "0";
    noiseLayer.style.zIndex = "10000";
    noiseLayer.style.pointerEvents = "none";
    noiseLayer.style.backgroundImage = "var(--bevel-noise)";
    noiseLayer.style.backgroundSize = "96px 96px";
    noiseLayer.style.backdropFilter = "blur(6px)";
    (
      noiseLayer.style as CSSStyleDeclaration & { webkitBackdropFilter?: string }
    ).webkitBackdropFilter = "blur(6px)";
    noiseLayer.style.opacity = "0";
    document.body.appendChild(noiseLayer);

    noiseLayer.animate(
      [
        { opacity: 0.72, transform: "scale(1.01)" },
        { opacity: 0, transform: "scale(1)" },
      ],
      {
        duration: 500,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      }
    );
  }

  try {
    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        setTheme(next);
      });
    });

    transition.ready
      .then(() => {
        const keyframes = animateThemeReveal(effect, origin);
        root.animate(keyframes, {
          duration: 520,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
          pseudoElement: "::view-transition-new(root)",
        });
      })
      .catch(() => {});

    transition.finished
      .finally(() => {
        root.removeAttribute("data-theme-transition");
        noiseLayer?.remove();
      })
      .catch(() => {});
  } catch {
    root.removeAttribute("data-theme-transition");
    noiseLayer?.remove();
    setTheme(next);
  }
}

export function clearTheme(): void {
  memoryTheme = null;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors in restricted browsing contexts.
    }
  }
  applyThemeToDom(getThemeSnapshot());
  emit();
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      memoryTheme = readStoredTheme();
      applyThemeToDom(getThemeSnapshot());
      listener();
    }
  };

  const mediaQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia(COLOR_SCHEME_QUERY)
      : null;

  const onMediaChange = () => {
    if (readStoredTheme() === null && memoryTheme === null) {
      applyThemeToDom(getThemeSnapshot());
      listener();
    }
  };

  window.addEventListener("storage", onStorage);
  mediaQuery?.addEventListener("change", onMediaChange);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
    mediaQuery?.removeEventListener("change", onMediaChange);
  };
}

export function subscribeThemeEffect(listener: () => void): () => void {
  effectListeners.add(listener);

  if (typeof window === "undefined") {
    return () => {
      effectListeners.delete(listener);
    };
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_EFFECT_STORAGE_KEY || event.key === null) {
      memoryEffect = readStoredEffect();
      listener();
    }
  };

  window.addEventListener("storage", onStorage);

  return () => {
    effectListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );

  return {
    theme,
    isDark: theme === "dark",
    setTheme,
    toggleTheme,
    clearTheme,
  };
}

export function useThemeEffect() {
  const effect = useSyncExternalStore(
    subscribeThemeEffect,
    getThemeEffectSnapshot,
    getThemeEffectServerSnapshot
  );

  return {
    effect,
    setThemeEffect,
  };
}
