"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Collapsible,
  CollapsiblePanel as CollapsiblePanelPart,
  CollapsibleTrigger as CollapsibleTriggerPart,
} from "@ui-sdk/react/collapsible";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Collapsible: one trigger shows and hides one panel, which glides
 * to its measured height. Use it for "show more" rows and expandable lists.
 */

function CollapsibleTrigger({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof CollapsibleTriggerPart>, "className"> & { className?: string }) {
  return (
    <CollapsibleTriggerPart
      className={cn(
        "bevel-btn group flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border-0 p-0 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:focus-visible:ring-white/25",
        className
      )}
      {...props}
    >
      {children ?? (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="h-3 w-3 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-open:rotate-180"
        >
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </CollapsibleTriggerPart>
  );
}

function CollapsiblePanel({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof CollapsiblePanelPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <CollapsiblePanelPart
      className={cn(
        "h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0",
        className
      )}
      {...props}
    >
      {children}
    </CollapsiblePanelPart>
  );
}

export { Collapsible, CollapsiblePanel, CollapsibleTrigger };
