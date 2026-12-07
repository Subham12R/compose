import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Item: structured list row with media, content and trailing actions.
 */

export interface ItemProps extends ComponentProps<"div"> {
  interactive?: boolean;
}

function Item({ interactive = false, className, ...props }: ItemProps) {
  return (
    <div
      data-slot="item"
      data-interactive={interactive ? "" : undefined}
      className={cn(
        "bevel-surface flex w-full items-center justify-between gap-3 rounded-[12px] p-3",
        interactive &&
          "cursor-pointer transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className
      )}
      {...props}
    />
  );
}

function ItemMedia({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="item-media"
      className={cn(
        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-200/70 text-zinc-500 transition-colors duration-250 dark:bg-zinc-800 dark:text-zinc-400",
        className
      )}
      {...props}
    />
  );
}

function ItemContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="item-content" className={cn("min-w-0 flex-1 text-left", className)} {...props} />;
}

function ItemTitle({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="item-title"
      className={cn("m-0 truncate text-xs font-medium text-zinc-950 dark:text-zinc-50", className)}
      {...props}
    />
  );
}

function ItemDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn("m-0 truncate text-[11px] text-zinc-500 dark:text-zinc-400", className)}
      {...props}
    />
  );
}

function ItemActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="item-actions" className={cn("flex shrink-0 items-center gap-1.5", className)} {...props} />
  );
}

export { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle };
