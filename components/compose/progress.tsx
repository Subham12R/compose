"use client";

import type { ComponentProps } from "react";
import {
  Progress as ProgressRoot,
  ProgressIndicator as ProgressIndicatorPart,
  ProgressLabel as ProgressLabelPart,
  ProgressTrack as ProgressTrackPart,
  ProgressValue as ProgressValuePart,
} from "@ui-sdk/react/progress";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Progress: a recessed well with a springy fill. Leave out `value`
 * for an indeterminate shimmer; screen readers hear the value from the root.
 */

const Progress = styledPart(ProgressRoot, "w-full space-y-2.5", "Progress");

const ProgressLabel = styledPart(ProgressLabelPart, "font-mono text-[11px] text-zinc-500", "ProgressLabel");

const ProgressValue = styledPart(
  ProgressValuePart,
  "font-mono text-[11px] text-zinc-500 tabular-nums",
  "ProgressValue"
);

const ProgressTrack = styledPart(
  ProgressTrackPart,
  "bevel-well block h-3 w-full overflow-hidden rounded-full p-0.5",
  "ProgressTrack"
);

function ProgressIndicator({
  className,
  shimmer = true,
  style,
  ...props
}: Omit<ComponentProps<typeof ProgressIndicatorPart>, "className"> & {
  className?: string;
  /** Overlay a moving sheen while the task is still running. */
  shimmer?: boolean;
}) {
  return (
    <ProgressIndicatorPart
      className={cn(
        "relative block h-full overflow-hidden rounded-full transition-[width] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "group/indicator data-indeterminate:w-1/3 data-indeterminate:animate-pulse",
        className
      )}
      style={{ background: "var(--chart-1)", ...(typeof style === "object" ? style : {}) }}
      {...props}
    >
      {shimmer && (
        <span className="motion-shimmer-bar absolute inset-0 opacity-45 mix-blend-overlay group-data-complete/indicator:hidden" />
      )}
    </ProgressIndicatorPart>
  );
}

export { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue };
