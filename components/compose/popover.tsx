"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Popover,
  PopoverArrow as PopoverArrowPart,
  PopoverClose as PopoverClosePart,
  PopoverContent as PopoverContentPart,
  PopoverDescription as PopoverDescriptionPart,
  PopoverTitle as PopoverTitlePart,
  PopoverTrigger as PopoverTriggerPart,
} from "@ui-sdk/react/popover";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/** ComposeUI Popover: anchored to its trigger, flips at viewport edges, closes on Escape or an outside press. */

const PopoverTrigger = styledPart(
  PopoverTriggerPart,
  "bevel-btn cursor-pointer rounded-[9px] px-3 py-1.5 text-xs font-medium",
  "PopoverTrigger"
);

function PopoverContent({
  className,
  children,
  sideOffset = 8,
  ...props
}: Omit<ComponentProps<typeof PopoverContentPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <PopoverContentPart
      sideOffset={sideOffset}
      className={cn(
        "bevel-frame-outer w-56 rounded-[12px] p-1 text-left text-zinc-700 outline-none dark:text-zinc-200",
        "origin-(--transform-origin) transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
        className
      )}
      {...props}
    >
      <div className="bevel-frame-inner rounded-[8px] p-2.5 text-xs">{children}</div>
    </PopoverContentPart>
  );
}

const PopoverTitle = styledPart(
  PopoverTitlePart,
  "text-xs font-semibold text-zinc-950 dark:text-zinc-50",
  "PopoverTitle"
);
const PopoverDescription = styledPart(
  PopoverDescriptionPart,
  "mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400",
  "PopoverDescription"
);
const PopoverClose = styledPart(
  PopoverClosePart,
  "bevel-btn cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium",
  "PopoverClose"
);
const PopoverArrow = styledPart(
  PopoverArrowPart,
  "size-2 rotate-45 bg-white dark:bg-zinc-900",
  "PopoverArrow"
);

export { Popover, PopoverArrow, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger };
