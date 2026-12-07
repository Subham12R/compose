"use client";

import type { ComponentProps } from "react";
import { Toggle as TogglePart, ToggleIcon } from "@ui-sdk/react/toggle";
import { cn } from "@/lib/utils";

/** ComposeUI Toggle: a button that stays pressed, reported to screen readers with aria-pressed. */

function Toggle({
  className,
  ...props
}: Omit<ComponentProps<typeof TogglePart>, "className"> & { className?: string }) {
  return (
    <TogglePart
      className={(state) =>
        cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] px-3.5 py-1.5 text-xs font-medium transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 data-disabled:cursor-not-allowed data-disabled:opacity-50 dark:focus-visible:ring-white/25",
          state.pressed ? "bevel-btn-primary" : "bevel-btn text-zinc-600 dark:text-zinc-300",
          className
        )
      }
      {...props}
    />
  );
}

export { Toggle, ToggleIcon };
