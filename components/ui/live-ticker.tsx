"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const CYCLE_MS = 2600;

const nameClass =
  "col-start-1 row-start-1 justify-self-start whitespace-nowrap italic text-zinc-950 dark:text-zinc-50";
const quoteMark = "text-zinc-400 not-italic dark:text-zinc-600";

/**
 * “Just added <name>” under the hero. "Just added" never moves: the name slot
 * is as wide as the longest name, and names swap with the logo-cloud blur sweep.
 */
export default function LiveTicker({
  latest,
}: {
  latest: readonly { slug: string; name: string; href?: string }[];
}) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (latest.length < 2) return;
    const id = window.setInterval(() => setTick((t) => t + 1), CYCLE_MS);
    return () => window.clearInterval(id);
  }, [latest.length]);

  if (latest.length === 0) return null;
  const current = latest[tick % latest.length];
  const leaving = tick > 0 ? latest[(tick - 1) % latest.length] : null;

  return (
    <p className="flex min-w-0 items-baseline justify-center font-serif text-[19px] leading-tight min-[400px]:text-[22px] tracking-[-0.01em] text-zinc-500 sm:justify-start sm:text-[26px] dark:text-zinc-400">
   
      <span>Recently Added : </span>
      <span className="relative ml-2 inline-grid">
        {/* Invisible sizers: reserve the widest name so the line never shifts. */}
        {latest.map((item) => (
          <span key={`size-${item.slug}`} aria-hidden="true" className={`${nameClass} invisible`}>
            {item.name}
          </span>
        ))}
        {leaving && (
          <span key={`out-${tick}`} aria-hidden="true" className={`${nameClass} logo-sweep-out pointer-events-none`}>
            {leaving.name}
          
          </span>
        )}
        <Link
          key={`in-${tick}`}
          href={current.href ?? `/components/${current.slug}`}
          style={{ animationDelay: leaving ? "110ms" : "0ms" }}
          className={`${nameClass} logo-sweep-in decoration-zinc-400/60 decoration-dotted decoration-1 underline-offset-[6px] hover:underline`}
        >
          {current.name}
         
        </Link>
      </span>
    </p>
  );
}
