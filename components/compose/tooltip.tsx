"use client";

import {
  Tooltip,
  TooltipArrow as TooltipArrowPart,
  TooltipContent as TooltipContentPart,
  TooltipShortcut as TooltipShortcutPart,
  TooltipTrigger as TooltipTriggerPart,
} from "@ui-sdk/react/tooltip";
import { styledPart } from "@/lib/styled-part";

/** ComposeUI Tooltip: opens on hover or keyboard focus, names or describes its trigger for screen readers. */

const TooltipTrigger = styledPart(TooltipTriggerPart, "cursor-pointer", "TooltipTrigger");

const TooltipContent = styledPart(
  TooltipContentPart,
  [
    "rounded-md bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-white shadow-md dark:bg-zinc-100 dark:text-zinc-950",
    "origin-(--transform-origin) transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]",
    "data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 data-instant:transition-none",
  ].join(" "),
  "TooltipContent"
);

const TooltipArrow = styledPart(
  TooltipArrowPart,
  "size-2 rotate-45 bg-zinc-950 dark:bg-zinc-100",
  "TooltipArrow"
);

const TooltipShortcut = styledPart(
  TooltipShortcutPart,
  "ml-1.5 font-mono text-[10px] opacity-60",
  "TooltipShortcut"
);

export { Tooltip, TooltipArrow, TooltipContent, TooltipShortcut, TooltipTrigger };
