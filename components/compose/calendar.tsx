"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Calendar as CalendarRoot,
  CalendarDay as CalendarDayPart,
  CalendarGrid as CalendarGridPart,
  CalendarHeading as CalendarHeadingPart,
  CalendarNext as CalendarNextPart,
  CalendarPrevious as CalendarPreviousPart,
  CalendarWeekday as CalendarWeekdayPart,
  CalendarWeekdays,
  CalendarWeeks,
} from "@ui-sdk/react/calendar";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Calendar: a month grid in a framed card. Single,
 * multiple or range selection, arrow-key navigation, min/max and unavailable
 * dates, any locale. Dates in and out are ISO strings ("2026-12-04").
 */

const NAV =
  "bevel-btn flex h-5 w-5 cursor-pointer items-center justify-center rounded-md border-0 p-0 text-zinc-600 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 data-disabled:cursor-not-allowed data-disabled:opacity-40 dark:text-zinc-300 dark:focus-visible:ring-white/25";

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-2.5 w-2.5">
      <path
        d={dir === "left" ? "m10 4-4 4 4 4" : "m6 4 4 4-4 4"}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const CalendarPreviousBase = styledPart(CalendarPreviousPart, NAV, "CalendarPrevious");
const CalendarNextBase = styledPart(CalendarNextPart, NAV, "CalendarNext");

function CalendarPrevious(props: ComponentProps<typeof CalendarPreviousBase>) {
  return (
    <CalendarPreviousBase aria-label="Previous month" {...props}>
      {props.children ?? <Chevron dir="left" />}
    </CalendarPreviousBase>
  );
}

function CalendarNext(props: ComponentProps<typeof CalendarNextBase>) {
  return (
    <CalendarNextBase aria-label="Next month" {...props}>
      {props.children ?? <Chevron dir="right" />}
    </CalendarNextBase>
  );
}

const CalendarHeading = styledPart(
  CalendarHeadingPart,
  "text-xs font-semibold text-zinc-900 dark:text-zinc-100",
  "CalendarHeading"
);

/** Previous, the month name and Next, in one row. */
function CalendarHeader({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <div className={cn("mb-2 flex items-center justify-between gap-1", className)}>
      <CalendarPrevious />
      {children ?? <CalendarHeading />}
      <CalendarNext />
    </div>
  );
}

const CalendarGrid = styledPart(CalendarGridPart, "w-full border-separate border-spacing-x-0 border-spacing-y-0.5", "CalendarGrid");

const CalendarWeekday = styledPart(
  CalendarWeekdayPart,
  "pb-1 text-center font-mono text-[9px] font-normal text-zinc-400 dark:text-zinc-500",
  "CalendarWeekday"
);

type DayState = {
  selected: boolean;
  today: boolean;
  outside: boolean;
  disabled: boolean;
  unavailable: boolean;
  rangeStart: boolean;
  rangeEnd: boolean;
  inRange: boolean;
};

function CalendarDay({
  className,
  ...props
}: Omit<ComponentProps<typeof CalendarDayPart>, "className"> & { className?: string }) {
  return (
    <CalendarDayPart
      className={(state: DayState) => {
        const edge = state.rangeStart || state.rangeEnd;
        const middle = state.inRange && !edge;
        return cn(
          "relative h-6 min-w-6 cursor-pointer border-0 p-0 text-center align-middle font-mono text-[11px] outline-none transition-colors duration-150",
          "focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:focus-visible:ring-white/25",
          middle
            ? "rounded-none bg-[color-mix(in_srgb,var(--comp-solid)_14%,transparent)] text-zinc-950 dark:text-zinc-50"
            : "rounded-[6px]",
          edge || (state.selected && !state.inRange)
            ? "bevel-btn-primary micro-pop"
            : !middle && "text-zinc-600 hover:bg-black/[0.05] dark:text-zinc-300 dark:hover:bg-white/[0.06]",
          state.outside && !state.selected && "text-zinc-300 dark:text-zinc-600",
          state.today &&
            !state.selected &&
            "after:absolute after:bottom-0.5 after:left-1/2 after:h-0.5 after:w-0.5 after:-translate-x-1/2 after:rounded-full after:bg-current",
          state.disabled && "cursor-not-allowed opacity-40",
          state.unavailable && "line-through",
          className
        );
      }}
      {...props}
    />
  );
}

/** One month: weekday headers and the day grid. `offset` picks a later month when several show. */
function CalendarMonth({ offset, className }: { offset?: number; className?: string }) {
  return (
    <CalendarGrid offset={offset} className={className}>
      <CalendarWeekdays>{(index: number) => <CalendarWeekday index={index} />}</CalendarWeekdays>
      <CalendarWeeks>{(cell: { date: string }) => <CalendarDay value={cell.date} />}</CalendarWeeks>
    </CalendarGrid>
  );
}

function Calendar({
  className,
  children,
  weekdayFormat = "narrow",
  ...props
}: Omit<ComponentProps<typeof CalendarRoot>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <CalendarRoot
      weekdayFormat={weekdayFormat}
      className={cn("bevel-frame-outer w-full max-w-[260px] rounded-[12px] p-1 text-zinc-700 dark:text-zinc-200", className)}
      {...props}
    >
      <div className="bevel-frame-inner rounded-[8px] p-3">
        {children ?? (
          <>
            <CalendarHeader />
            <CalendarMonth />
          </>
        )}
      </div>
    </CalendarRoot>
  );
}

export {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarHeader,
  CalendarHeading,
  CalendarMonth,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
};
