"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  ScrollArea as ScrollAreaRoot,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Scroll Area: native scrolling with a slim custom thumb and edge
 * fades that grow with the hidden content. Keyboard, wheel and touch all work.
 */

function ScrollArea({
  className,
  viewportClassName,
  children,
  "aria-label": ariaLabel,
  ...props
}: Omit<ComponentProps<typeof ScrollAreaRoot>, "className" | "children"> & {
  className?: string;
  viewportClassName?: string;
  children?: ReactNode;
  "aria-label"?: string;
}) {
  return (
    <ScrollAreaRoot className={cn("group/scroll relative overflow-hidden", className)} {...props}>
      <ScrollAreaViewport
        role={ariaLabel ? "region" : undefined}
        aria-label={ariaLabel}
        className={cn(
          "h-full w-full outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20",
          "[mask-image:linear-gradient(to_bottom,transparent,black_min(16px,var(--scroll-area-overflow-y-start,0px)),black_calc(100%-min(16px,var(--scroll-area-overflow-y-end,0px))),transparent)]",
          viewportClassName
        )}
      >
        <ScrollAreaContent>{children}</ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar className="absolute top-1 right-0.5 bottom-1 flex w-1.5 touch-none opacity-0 transition-opacity duration-200 select-none data-hovering:opacity-100 data-scrolling:opacity-100">
        <ScrollAreaThumb className="w-full rounded-full bg-black/25 dark:bg-white/25" />
      </ScrollAreaScrollbar>
    </ScrollAreaRoot>
  );
}

export { ScrollArea };
