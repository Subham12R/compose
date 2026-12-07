"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Button Group: pick one of a few actions. The thumb slides to
 * the choice; arrow keys move it and the value submits with a form.
 */

function ButtonGroup({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof SegmentedControl>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <SegmentedControl
      className={cn("bevel-well relative inline-flex items-center rounded-[10px] p-1", className)}
      {...props}
    >
      <SegmentedControlIndicator className="bevel-tab-thumb pointer-events-none absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) z-0 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-[7px] transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] not-data-visible:opacity-0 motion-reduce:transition-none" />
      {children}
    </SegmentedControl>
  );
}

function ButtonGroupItem({
  className,
  ...props
}: Omit<ComponentProps<typeof SegmentedControlItem>, "className"> & { className?: string }) {
  return (
    <SegmentedControlItem
      className={cn(
        "relative z-10 cursor-pointer rounded-[7px] px-3 py-1.5 text-xs font-medium text-zinc-500 transition-colors duration-200 outline-none hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900/20 data-checked:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 dark:focus-visible:ring-white/25 dark:data-checked:text-zinc-50",
        className
      )}
      {...props}
    />
  );
}

export { ButtonGroup, ButtonGroupItem };
