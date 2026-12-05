"use client";

import { cn } from "@/lib/utils";
import { useVisitorStats } from "@/lib/visitor-stats-client";

const fmt = new Intl.NumberFormat("en-US");

/** Plain-text visitor and page-view count (real numbers from /api/visit). Hidden until stats load. */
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
      page views so far.
    </p>
  );
}
