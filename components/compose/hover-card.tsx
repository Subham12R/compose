"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  HoverCard,
  HoverCardContent as HoverCardContentPart,
  HoverCardTrigger as HoverCardTriggerPart,
} from "@ui-sdk/react/hover-card";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/** ComposeUI Hover Card: previews a link on hover or keyboard focus, while the link still navigates. */

const HoverCardTrigger = styledPart(
  HoverCardTriggerPart,
  "cursor-pointer text-xs font-medium text-zinc-950 underline decoration-zinc-400 decoration-dotted underline-offset-[4px] transition-colors hover:decoration-zinc-900 dark:text-zinc-50",
  "HoverCardTrigger"
);

function HoverCardContent({
  className,
  children,
  sideOffset = 8,
  ...props
}: Omit<ComponentProps<typeof HoverCardContentPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <HoverCardContentPart
      sideOffset={sideOffset}
      className={cn(
        "bevel-frame-outer w-56 rounded-[12px] p-1 text-left text-zinc-700 outline-none dark:text-zinc-200",
        "origin-(--transform-origin) transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
        className
      )}
      {...props}
    >
      <div className="bevel-frame-inner rounded-[8px] p-3">{children}</div>
    </HoverCardContentPart>
  );
}

export { HoverCard, HoverCardContent, HoverCardTrigger };
