"use client";

import { useEffect } from "react";
import { tactile } from "@/lib/tactile-sound";

const INTERACTIVE_SELECTOR =
  'a, button, summary, [role="button"], [role="tab"], [role="menuitem"], [role="option"], [role="switch"], [role="checkbox"], [role="radio"], input[type="checkbox"], input[type="radio"], input[type="submit"], input[type="button"], select, [data-click-sound]';

export default function ClickSound() {
  useEffect(() => {
    tactile.preload();

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target as Element | null;
      if (!target) return;
      if (target.closest("[data-no-click-sound]")) return;
      const interactive = target.closest(INTERACTIVE_SELECTOR);
      if (!interactive) return;
      if (interactive.matches(':disabled, [aria-disabled="true"]')) return;
      tactile.click();
    };

    window.addEventListener("pointerdown", onPointerDown, true);
    return () => window.removeEventListener("pointerdown", onPointerDown, true);
  }, []);

  return null;
}
