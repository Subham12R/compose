"use client";

import type { ReactNode } from "react";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/compose/collapsible";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Trace: collapsible agent/pipeline execution timeline built on Collapsible
 * with status dot, total duration and animated span bars.
 */

export interface TraceSpan {
  name: string;
  duration: string;
  width: string;
  color?: string;
}

export interface TraceProps {
  title?: string;
  totalDuration?: string;
  statusColor?: string;
  defaultOpen?: boolean;
  spans?: readonly TraceSpan[];
  children?: ReactNode;
  className?: string;
}

function Trace({
  title = "Execution Trace",
  totalDuration,
  statusColor = "var(--chart-2)",
  defaultOpen = true,
  spans,
  children,
  className,
}: TraceProps) {
  return (
    <div data-slot="trace" className={cn("bevel-frame-outer w-full rounded-[12px] p-1", className)}>
      <div className="bevel-frame-inner rounded-[8px] p-3 text-left">
        <Collapsible defaultOpen={defaultOpen}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2 items-center justify-center" aria-hidden="true">
                <span
                  className="micro-pulse-ring absolute inset-0 rounded-full opacity-60 motion-reduce:animate-none"
                  style={{ background: statusColor }}
                />
                <span className="relative h-2 w-2 rounded-full" style={{ background: statusColor }} />
              </span>
              <span className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">{title}</span>
            </div>

            <CollapsibleTrigger className="h-auto w-auto gap-1 border-0 bg-transparent px-1 py-0.5 font-mono text-[10px] text-zinc-500 shadow-none hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
              {totalDuration && <span>{totalDuration}</span>}
              <svg
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="h-2.5 w-2.5 transition-transform duration-200 group-data-open:rotate-180 motion-reduce:transition-none"
              >
                <path
                  d="m4 6 4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </CollapsibleTrigger>
          </div>

          <CollapsiblePanel>
            <div className="mt-2.5 space-y-2">
              {spans?.map((span, idx) => (
                <TraceStep
                  key={span.name}
                  name={span.name}
                  duration={span.duration}
                  width={span.width}
                  color={span.color}
                  delayMs={idx * 70}
                />
              ))}
              {children}
            </div>
          </CollapsiblePanel>
        </Collapsible>
      </div>
    </div>
  );
}

function TraceStep({
  name,
  duration,
  width,
  color = "var(--chart-2)",
  delayMs = 0,
  className,
}: TraceSpan & { delayMs?: number; className?: string }) {
  return (
    <div data-slot="trace-step" className={cn("space-y-1", className)}>
      <div className="flex justify-between font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
        <span>{name}</span>
        <span>{duration}</span>
      </div>
      <div className="bevel-well h-1.5 w-full overflow-hidden rounded-full">
        <div
          className="motion-span-grow h-full rounded-full motion-reduce:animate-none"
          style={{
            width,
            background: color,
            animationDelay: `${delayMs}ms`,
          }}
        />
      </div>
    </div>
  );
}

export { Trace, TraceStep };
