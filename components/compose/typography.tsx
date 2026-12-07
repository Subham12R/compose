import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Typography: editorial headings, body copy, inline code, blockquotes and lists.
 */

function H1({ className, ...props }: ComponentProps<"h1">) {
  return (
    <h1
      data-slot="h1"
      className={cn(
        "scroll-m-20 text-3xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-zinc-50",
        className
      )}
      {...props}
    />
  );
}

function H2({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2
      data-slot="h2"
      className={cn(
        "scroll-m-20 text-xl font-semibold tracking-[-0.025em] text-zinc-950 dark:text-zinc-50",
        className
      )}
      {...props}
    />
  );
}

function H3({ className, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      data-slot="h3"
      className={cn(
        "scroll-m-20 text-lg font-semibold tracking-[-0.03em] text-zinc-950 dark:text-zinc-50",
        className
      )}
      {...props}
    />
  );
}

function P({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="p"
      className={cn("text-xs leading-relaxed text-zinc-600 dark:text-zinc-400", className)}
      {...props}
    />
  );
}

function Lead({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="lead"
      className={cn("text-sm leading-relaxed text-zinc-600 dark:text-zinc-400", className)}
      {...props}
    />
  );
}

function Muted({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="muted"
      className={cn("text-[11px] text-zinc-500 dark:text-zinc-400", className)}
      {...props}
    />
  );
}

function InlineCode({ className, ...props }: ComponentProps<"code">) {
  return (
    <code
      data-slot="inline-code"
      className={cn(
        "bevel-pill inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] text-zinc-900 transition-transform duration-150 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:text-zinc-100",
        className
      )}
      {...props}
    />
  );
}

function Blockquote({ className, ...props }: ComponentProps<"blockquote">) {
  return (
    <blockquote
      data-slot="blockquote"
      className={cn(
        "border-l-2 border-zinc-300 pl-3 text-xs italic text-zinc-600 dark:border-zinc-700 dark:text-zinc-400",
        className
      )}
      {...props}
    />
  );
}

function List({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      data-slot="list"
      className={cn("list-disc space-y-1 pl-4 text-xs text-zinc-600 dark:text-zinc-400", className)}
      {...props}
    />
  );
}

export { Blockquote, H1, H2, H3, InlineCode, Lead, List, Muted, P };
