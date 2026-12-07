"use client";

import type { ComponentProps } from "react";
import { Resizable, ResizableHandle as ResizableHandlePart, ResizablePanel as ResizablePanelPart } from "@ui-sdk/react/resizable";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Resizable: panels split by draggable handles. Drag, or focus a
 * handle and use the arrow keys; panels honor min, max and collapsible sizes.
 */

const ResizablePanel = styledPart(ResizablePanelPart, "min-h-0 min-w-0 overflow-hidden", "ResizablePanel");

function ResizableHandle({
  className,
  ...props
}: Omit<ComponentProps<typeof ResizableHandlePart>, "className"> & { className?: string }) {
  return (
    <ResizableHandlePart
      className={cn(
        "group/drag relative flex shrink-0 items-center justify-center border-0 bg-zinc-200/80 p-0 outline-none transition-colors hover:bg-zinc-300 focus-visible:ring-2 focus-visible:ring-zinc-900/20 data-dragging:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:data-dragging:bg-zinc-700",
        "data-[orientation=horizontal]:w-2.5 data-[orientation=horizontal]:cursor-col-resize data-[orientation=vertical]:h-2.5 data-[orientation=vertical]:cursor-row-resize",
        className
      )}
      {...props}
    >
      <span className="rounded-full bg-zinc-400 transition-transform duration-150 group-hover/drag:bg-zinc-700 group-data-[orientation=horizontal]/drag:h-6 group-data-[orientation=horizontal]/drag:w-[2px] group-data-[orientation=horizontal]/drag:group-hover/drag:scale-y-125 group-data-[orientation=vertical]/drag:h-[2px] group-data-[orientation=vertical]/drag:w-6 dark:bg-zinc-500 dark:group-hover/drag:bg-zinc-200" />
    </ResizableHandlePart>
  );
}

export { Resizable, ResizableHandle, ResizablePanel };
