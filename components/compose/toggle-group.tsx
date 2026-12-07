"use client";

import type { ComponentProps } from "react";
import { Toggle, ToggleGroup as ToggleGroupPart } from "@ui-sdk/react/toggle";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/** ComposeUI Toggle Group: one tab stop, arrow keys between toggles, single or multiple pressed. */

const ToggleGroup = styledPart(ToggleGroupPart, "bevel-well relative inline-flex gap-1 rounded-[10px] p-1", "ToggleGroup");

function ToggleGroupItem({
  className,
  ...props
}: Omit<ComponentProps<typeof Toggle>, "className"> & { className?: string }) {
  return (
    <Toggle
      className={(state) =>
        cn(
          "relative cursor-pointer overflow-hidden rounded-[7px] px-2.5 py-1 text-[11px] font-medium transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none active:scale-95 focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:focus-visible:ring-white/25",
          state.pressed
            ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
            : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
          className
        )
      }
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
