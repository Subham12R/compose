import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Skeleton: shimmering loading placeholder that respects reduced motion.
 */

function Skeleton({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("motion-shimmer-bar block rounded motion-reduce:animate-none", className)}
      {...props}
    />
  );
}

function SkeletonText({
  lines = 2,
  className,
  ...props
}: ComponentProps<"div"> & { lines?: number }) {
  const count = Math.max(1, lines);
  return (
    <div data-slot="skeleton-text" aria-hidden="true" className={cn("space-y-2", className)} {...props}>
      {Array.from({ length: count }).map((_, idx) => (
        <Skeleton
          key={idx}
          className={cn(
            idx === 0 ? "h-2.5 w-3/4" : idx === count - 1 ? "h-2 w-1/2" : "h-2 w-5/6"
          )}
        />
      ))}
    </div>
  );
}

export { Skeleton, SkeletonText };
