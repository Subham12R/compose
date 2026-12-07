import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Card: a framed container with header, content and footer slots.
 * Pass `interactive` for a gentle lift on hover.
 */

function Card({ className, children, interactive, ...props }: ComponentProps<"div"> & { interactive?: boolean }) {
  return (
    <div
      data-slot="card"
      className={cn(
        "bevel-frame-outer w-full rounded-[12px] p-1",
        interactive && "transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5",
        className
      )}
      {...props}
    >
      <div className="bevel-frame-inner rounded-[8px] p-4">{children}</div>
    </div>
  );
}

function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-header" className={cn("flex items-start justify-between gap-2", className)} {...props} />;
}

function CardTitle({ className, ...props }: ComponentProps<"h3">) {
  return <h3 data-slot="card-title" className={cn("m-0 text-xs font-semibold text-zinc-950 dark:text-zinc-50", className)} {...props} />;
}

function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="card-description" className={cn("m-0 mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400", className)} {...props} />;
}

function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("mt-3", className)} {...props} />;
}

function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("mt-3 flex items-center justify-end gap-2", className)} {...props} />;
}

export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
