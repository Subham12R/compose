"use client";

import { cn } from "@/lib/utils";
import { useVisitorStats } from "@/lib/visitor-stats-client";

const fmt = new Intl.NumberFormat("en-US");

/** Plain-text visitor count plus live viewers (real numbers from /api/visit). Hidden until stats load. */
export default function VisitorCounter({ className }: { className?: string }) {
  const stats = useVisitorStats();
  if (!stats) return null;

  return (
    <p className={cn("logo-sweep-in text-center text-xs text-zinc-500 dark:text-zinc-400", className)}>
      <span className="font-medium text-zinc-800 tabular-nums dark:text-zinc-200">
        {fmt.format(stats.visitors)}
      </span>{" "}
      {stats.visitors === 1 ? "visitor" : "visitors"} and{" "}
      <span className="font-medium text-zinc-800 tabular-nums dark:text-zinc-200">
        {fmt.format(stats.pageviews)}
      </span>{" "}
      page views so far.{" "}
      <span className="inline-flex items-baseline gap-1.5 whitespace-nowrap">
        <span aria-hidden="true" className="relative inline-flex size-1.5 self-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/60 motion-reduce:hidden" />
          <span className="relative size-1.5 rounded-full bg-emerald-500" />
        </span>
        <span>
          <span className="font-medium text-zinc-800 tabular-nums dark:text-zinc-200">
            {fmt.format(Math.max(1, stats.online))}
          </span>{" "}
          viewing now
        </span>
      </span>
    </p>
  );
}
