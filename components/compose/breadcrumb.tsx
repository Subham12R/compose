import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Breadcrumb: the path to the current page. The last item is marked
 * aria-current and raised; separators are hidden from screen readers.
 */

function Breadcrumb({ className, ...props }: ComponentProps<"nav">) {
  return <nav aria-label="Breadcrumb" data-slot="breadcrumb" className={cn("bevel-surface inline-flex rounded-full px-3 py-1.5", className)} {...props} />;
}

function BreadcrumbList({ className, ...props }: ComponentProps<"ol">) {
  return <ol data-slot="breadcrumb-list" className={cn("m-0 flex list-none items-center gap-1 p-0 text-xs", className)} {...props} />;
}

function BreadcrumbItem({ className, ...props }: ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={cn("flex items-center gap-1", className)} {...props} />;
}

const CRUMB =
  "rounded-full px-2 py-0.5 no-underline transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:focus-visible:ring-white/25";

function BreadcrumbLink({ className, ...props }: ComponentProps<"a">) {
  return (
    <a
      data-slot="breadcrumb-link"
      className={cn(
        CRUMB,
        "cursor-pointer text-zinc-500 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-zinc-100",
        className
      )}
      {...props}
    />
  );
}

function BreadcrumbPage({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-current="page"
      data-slot="breadcrumb-page"
      className={cn(CRUMB, "bevel-tab-thumb micro-pop font-semibold text-zinc-950 dark:text-zinc-50", className)}
      {...props}
    />
  );
}

function BreadcrumbSeparator({ className, children, ...props }: ComponentProps<"li">) {
  return (
    <li role="presentation" aria-hidden="true" data-slot="breadcrumb-separator" className={cn("flex text-zinc-400 dark:text-zinc-600", className)} {...props}>
      {children ?? (
        <svg viewBox="0 0 16 16" fill="none" className="h-3 w-3 rtl:rotate-180">
          <path d="m6 4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </li>
  );
}

export { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator };
