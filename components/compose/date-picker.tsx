"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  DatePicker as DatePickerRoot,
  DatePickerClear as DatePickerClearPart,
  DatePickerContent as DatePickerContentPart,
  DatePickerHint as DatePickerHintPart,
  DatePickerInput as DatePickerInputPart,
  DatePickerPreset as DatePickerPresetPart,
  DatePickerTrigger as DatePickerTriggerPart,
} from "@ui-sdk/react/date-picker";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";
import { CalendarHeader, CalendarMonth } from "@/components/compose/calendar";

/**
 * ComposeUI Date Picker: type a date in any locale or pick it from the
 * calendar popup. `mode="range"` adds an end input and range selection.
 * The value is an ISO date, or [start, end] for a range.
 */

function DatePicker({
  weekdayFormat = "narrow",
  ...props
}: ComponentProps<typeof DatePickerRoot>) {
  return <DatePickerRoot weekdayFormat={weekdayFormat} {...props} />;
}

/** The field that holds the input(s) and the calendar trigger. */
function DatePickerField({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "bevel-btn group flex w-full items-center gap-1 rounded-[9px] py-0.5 pr-1 pl-3 text-xs font-medium focus-within:ring-2 focus-within:ring-zinc-900/20 dark:focus-within:ring-white/25",
        "has-data-invalid:ring-2 has-data-invalid:ring-rose-500/40",
        className
      )}
      {...props}
    />
  );
}

const DatePickerInput = styledPart(
  DatePickerInputPart,
  "h-auto min-h-0 w-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-0 py-1 text-xs font-medium tabular-nums shadow-none outline-none placeholder:font-normal placeholder:text-zinc-400",
  "DatePickerInput"
);

function DatePickerTrigger({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof DatePickerTriggerPart>, "className"> & { className?: string }) {
  return (
    <DatePickerTriggerPart
      aria-label="Open calendar"
      className={cn(
        "flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-zinc-500 transition-colors outline-none hover:bg-black/[0.05] focus-visible:ring-2 focus-visible:ring-zinc-900/20 data-open:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:data-open:text-zinc-50",
        className
      )}
      {...props}
    >
      {children ?? (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
          <rect x="2.5" y="3.5" width="11" height="10" rx="2" stroke="currentColor" strokeWidth="1.3" />
          <path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      )}
    </DatePickerTriggerPart>
  );
}

const DatePickerHint = styledPart(DatePickerHintPart, "mt-1 block text-[10px] text-zinc-400", "DatePickerHint");

function DatePickerContent({
  className,
  children,
  sideOffset = 6,
  ...props
}: Omit<ComponentProps<typeof DatePickerContentPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <DatePickerContentPart
      sideOffset={sideOffset}
      className={cn(
        "bevel-frame-outer m-0 w-[248px] rounded-[12px] border-0 p-1 text-zinc-700 outline-none dark:text-zinc-200",
        "origin-(--transform-origin) transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
        className
      )}
      {...props}
    >
      <div className="bevel-menu-panel rounded-[8px] p-2.5">
        {children ?? (
          <>
            <CalendarHeader />
            <CalendarMonth />
          </>
        )}
      </div>
    </DatePickerContentPart>
  );
}

function DatePickerPreset({
  className,
  ...props
}: Omit<ComponentProps<typeof DatePickerPresetPart>, "className"> & { className?: string }) {
  return (
    <DatePickerPresetPart
      className={(state: { selected?: boolean }) =>
        cn(
          state.selected ? "bevel-btn-primary" : "bevel-pill text-zinc-600 dark:text-zinc-300",
          "cursor-pointer rounded-full border-0 px-2 py-0.5 font-mono text-[9px] transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20",
          className
        )
      }
      {...props}
    />
  );
}

const DatePickerClear = styledPart(
  DatePickerClearPart,
  "cursor-pointer border-0 bg-transparent p-0 font-mono text-[10px] text-zinc-400 transition-colors hover:text-zinc-900 data-empty:opacity-40 dark:hover:text-zinc-100",
  "DatePickerClear"
);

/** A row under the calendar for presets, Clear or an action. */
function DatePickerFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "mt-2 flex items-center justify-between gap-2 border-t border-black/[0.06] pt-2 dark:border-white/[0.08]",
        className
      )}
      {...props}
    />
  );
}

export {
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerField,
  DatePickerFooter,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
};
