"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "composeui-theme";

const COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();
let memoryTheme: Theme | null = null;

function readStoredTheme(): Theme | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : null;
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

export function getThemeSnapshot(): Theme {
  if (typeof window === "undefined") return "light";
  return readStoredTheme() ?? memoryTheme ?? getSystemTheme();
}

export function getThemeServerSnapshot(): Theme {
  return "light";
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
