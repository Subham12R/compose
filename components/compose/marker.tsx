"use client";

import type { ReactNode } from "react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/compose/hover-card";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Marker: inline citation badge with hover/focus source preview card.
 */

export interface MarkerProps {
  index: number | string;
  title?: string;
  host?: string;
  href?: string;
  active?: boolean;
  onClick?: () => void;
  children?: ReactNode;
  className?: string;
}

function Marker({
  index,
  title,
  host,
  href,
  active = false,
  onClick,
  children,
  className,
}: MarkerProps) {
  const trigger = (
    <button
      type="button"
      onClick={onClick}
      aria-label={title ? `Citation ${index}: ${title}` : `Citation ${index}`}
      aria-pressed={onClick ? active : undefined}
      className={cn(
        "mx-0.5 inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded font-mono text-[10px] no-underline transition-all duration-150 motion-reduce:transition-none",
        active ? "bevel-btn-primary micro-pop" : "bevel-pill text-zinc-700 dark:text-zinc-200",
        className
      )}
    >
      {index}
    </button>
  );

  if (!title && !children) return trigger;

  return (
    <HoverCard>
      <HoverCardTrigger
        render={trigger}
        className="no-underline"
      />
      <HoverCardContent className="w-56">
        {children ?? (
          <div className="space-y-1 text-[11px]">
            <p className="m-0 font-medium text-zinc-900 dark:text-zinc-100">
              [{index}] {title}
            </p>
            {host && (
              <p className="m-0 font-mono text-[10px] text-zinc-400">
                {href ? (
                  <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                    {host}
                  </a>
                ) : (
                  host
                )}
              </p>
            )}
          </div>
        )}
      </HoverCardContent>
    </HoverCard>
  );
}

function MarkerSource({
  index,
  title,
  host,
  href,
  className,
}: {
  index: number | string;
  title: string;
  host?: string;
  href?: string;
  className?: string;
}) {
  const inner = (
    <>
      <div className="min-w-0 truncate">
        <span className="font-medium text-zinc-900 dark:text-zinc-100">
          [{index}] {title}
        </span>
        {host && <span className="ml-2 font-mono text-[10px] text-zinc-400">{host}</span>}
      </div>
      <svg
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="h-3 w-3 shrink-0 text-zinc-400"
      >
        <path
          d="M5 11 11 5M6 5h5v5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </>
  );

  const classes = cn(
    "bevel-surface motion-pop-in flex items-center justify-between rounded-[9px] px-3 py-1.5 text-[11px] motion-reduce:animate-none",
    className
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" data-slot="marker-source" className={classes}>
        {inner}
      </a>
    );
  }

  return (
    <div data-slot="marker-source" className={classes}>
      {inner}
    </div>
  );
}

export { Marker, MarkerSource };
