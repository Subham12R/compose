import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Bubble: directional chat bubble with optional tail and smooth entrance.
 */

export interface BubbleProps extends ComponentProps<"div"> {
  side?: "left" | "right";
  tail?: boolean;
}

function Bubble({ side = "left", tail = true, className, style, children, ...props }: BubbleProps) {
  return (
    <div
      data-slot="bubble"
      data-side={side}
      style={style}
      className={cn(
        "ai-fade-up flex motion-reduce:animate-none",
        side === "right" ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={cn(
          "rounded-[16px] px-3.5 py-2 text-[11px]",
          side === "right"
            ? "bevel-btn-primary"
            : "bevel-well text-zinc-800 dark:text-zinc-200",
          tail && (side === "right" ? "rounded-br-[5px]" : "rounded-bl-[5px]"),
          className
        )}
        {...props}
      >
        {children}
      </div>
    </div>
  );
}

export { Bubble };
