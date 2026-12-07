import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Native Select: the platform <select> styled as a button, for when
 * the OS picker is the right call (mobile forms, long lists, zero JS).
 */

function NativeSelect({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative w-full">
      <select
        className={cn(
          "bevel-btn w-full cursor-pointer appearance-none rounded-[9px] border-0 py-1.5 pr-8 pl-3 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-white/25",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <svg
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-2.5 h-3 w-3 -translate-y-1/2 opacity-60"
      >
        <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export { NativeSelect };
