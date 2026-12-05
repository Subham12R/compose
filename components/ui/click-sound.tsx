"use client";

import { useEffect } from "react";

const INTERACTIVE_SELECTOR =
  'a, button, summary, [role="button"], [role="tab"], [role="menuitem"], [role="option"], [role="switch"], [role="checkbox"], [role="radio"], input[type="checkbox"], input[type="radio"], input[type="submit"], input[type="button"], select, [data-click-sound]';

let clickCtx: AudioContext | null = null;
let clickRawPromise: Promise<ArrayBuffer | null> | null = null;
let clickBuffer: AudioBuffer | null = null;
let clickDecoding: Promise<void> | null = null;

function preloadClickBytes() {
  if (typeof window === "undefined") return;
  if (!clickRawPromise) {
    clickRawPromise = fetch("/sounds/click.wav")
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .catch(() => null);
  }
}

function ensureClickReady(): AudioContext | null {
  if (typeof window === "undefined") return null;
  preloadClickBytes();

  if (!clickCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    clickCtx = new AudioCtx();
  }

  if (!clickBuffer && !clickDecoding && clickRawPromise) {
    const ctx = clickCtx;
    clickDecoding = clickRawPromise
      .then((raw) => (raw ? ctx.decodeAudioData(raw.slice(0)) : null))
      .then((decoded) => {
        if (decoded) clickBuffer = decoded;
      })
      .catch(() => {
        clickDecoding = null;
      });
  }

  return clickCtx;
}

function playClick() {
  const ctx = ensureClickReady();
  if (!ctx) return;

  const fire = () => {
    if (!clickBuffer) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = clickBuffer;
      src.playbackRate.value = 0.98 + Math.random() * 0.04;
      const gain = ctx.createGain();
      gain.gain.value = 0.65;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    } catch {
      // Ignore audio errors.
    }
  };

  if (ctx.state === "running") {
    if (clickBuffer) fire();
    else clickDecoding?.then(fire).catch(() => {});
  } else if (ctx.state === "suspended") {
    ctx
      .resume()
      .then(() => (clickBuffer ? fire() : clickDecoding?.then(fire)))
      .catch(() => {});
  }
}

export default function ClickSound() {
  useEffect(() => {
    preloadClickBytes();

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target as Element | null;
      if (!target) return;
      if (target.closest("[data-no-click-sound]")) return;
      const interactive = target.closest(INTERACTIVE_SELECTOR);
      if (!interactive) return;
      if (interactive.matches(':disabled, [aria-disabled="true"]')) return;
      playClick();
    };

    window.addEventListener("pointerdown", onPointerDown, true);
    return () => window.removeEventListener("pointerdown", onPointerDown, true);
  }, []);

  return null;
}
