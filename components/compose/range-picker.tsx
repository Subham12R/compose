"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerField,
  DatePickerFooter,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
} from "@/components/compose/date-picker";
import { CalendarHeader, CalendarMonth } from "@/components/compose/calendar";

/**
 * ComposeUI Range Picker: a start and end input sharing one calendar popup.
 * Hover previews the span, Escape drops an unfinished range, and presets
 * jump to common windows. The value is [start, end] as ISO dates.
 */

type RangePreset = { label: ReactNode; value: [string, string] };

function RangePicker({
  presets,
  startLabel = "Start date",
  endLabel = "End date",
  children,
  ...props
}: Omit<ComponentProps<typeof DatePicker>, "mode"> & {
  presets?: RangePreset[];
  startLabel?: string;
  endLabel?: string;
}) {
  return (
    <DatePicker mode="range" {...props}>
      {children ?? (
        <>
          <DatePickerField>
            <DatePickerInput aria-label={startLabel} placeholder="Start" className="w-[10.5ch] flex-none" />
            <span aria-hidden="true" className="flex-1 text-center text-zinc-400">
              –
            </span>
            <DatePickerInput end aria-label={endLabel} placeholder="End" className="w-[10.5ch] flex-none" />
            <DatePickerTrigger />
          </DatePickerField>
          <DatePickerContent>
            <CalendarHeader />
            <CalendarMonth />
            <DatePickerFooter>
              <DatePickerClear>Clear</DatePickerClear>
              {presets && presets.length > 0 && (
                <div className="flex items-center gap-1">
                  {presets.map((preset, i) => (
                    <DatePickerPreset key={i} value={preset.value}>
                      {preset.label}
                    </DatePickerPreset>
                  ))}
                </div>
              )}
            </DatePickerFooter>
          </DatePickerContent>
        </>
      )}
    </DatePicker>
  );
}

export { RangePicker };
export type { RangePreset };
