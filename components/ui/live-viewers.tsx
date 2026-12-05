"use client";

import { cn } from "@/lib/utils";
import { useVisitorStats } from "@/lib/visitor-stats-client";

const fmt = new Intl.NumberFormat("en-US");

/** "● 12 viewing now" line with the real live count from /api/visit. Hidden until stats load. */
export default function LiveViewers({ className }: { className?: string }) {
  const stats = useVisitorStats();
  if (!stats) return null;
  const online = Math.max(1, stats.online);

  return (
    <p
      aria-live="polite"
      className={cn(
        "logo-sweep-in inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400",
        className
      )}
    >
      <span aria-hidden="true" className="relative inline-flex size-1.5">
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/60 motion-reduce:hidden" />
        <span className="relative size-1.5 rounded-full bg-emerald-500" />
      </span>
      <span>
        <span className="font-medium text-zinc-800 tabular-nums dark:text-zinc-200">{fmt.format(online)}</span>{" "}
        {online === 1 ? "person" : "people"} viewing now
      </span>
    </p>
  );
}
