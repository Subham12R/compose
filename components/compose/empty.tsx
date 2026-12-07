import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Empty: dashed empty-state frame with icon, title, description and actions.
 */

function Empty({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex w-full flex-col items-center rounded-[12px] border-[1.5px] border-dashed border-zinc-300/90 bg-white/50 p-5 text-center transition-colors duration-300 motion-reduce:transition-none dark:border-zinc-700 dark:bg-zinc-900/40",
        className
      )}
      {...props}
    />
  );
}

function EmptyIcon({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="empty-icon"
      className={cn(
        "bevel-btn micro-pop flex h-9 w-9 items-center justify-center rounded-[10px] font-mono text-xs motion-reduce:animate-none",
        className
      )}
      {...props}
    />
  );
}

function EmptyTitle({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-title"
      className={cn(
        "ai-fade-up m-0 mt-2.5 text-xs font-semibold text-zinc-950 motion-reduce:animate-none dark:text-zinc-50",
        className
      )}
      {...props}
    />
  );
}

function EmptyDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn("m-0 mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400", className)}
      {...props}
    />
  );
}

function EmptyActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-actions"
      className={cn("mt-3 flex flex-wrap items-center justify-center gap-2", className)}
      {...props}
    />
  );
}

export { Empty, EmptyActions, EmptyDescription, EmptyIcon, EmptyTitle };
