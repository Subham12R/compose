import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Aspect Ratio: holds its box to a ratio as the width changes, and
 * eases between ratios when you swap them. Children fill the box.
 */

function AspectRatio({
  ratio = 16 / 9,
  className,
  style,
  ...props
}: ComponentProps<"div"> & { ratio?: number }) {
  return (
    <div
      data-slot="aspect-ratio"
      style={{ aspectRatio: String(ratio), ...style }}
      className={cn(
        "relative overflow-hidden transition-[aspect-ratio,width] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] [&>img]:absolute [&>img]:inset-0 [&>img]:h-full [&>img]:w-full [&>img]:object-cover",
        className
      )}
      {...props}
    />
  );
}

export { AspectRatio };
