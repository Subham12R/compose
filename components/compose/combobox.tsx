"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Combobox,
  ComboboxContent as ComboboxContentPart,
  ComboboxEmpty as ComboboxEmptyPart,
  ComboboxInput as ComboboxInputPart,
  ComboboxItem as ComboboxItemPart,
  ComboboxItemIndicator,
  ComboboxItemText,
  ComboboxLabel as ComboboxLabelPart,
  ComboboxList as ComboboxListPart,
  ComboboxTrigger,
} from "@ui-sdk/react/combobox";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Combobox: type to filter, arrow keys to highlight, Enter to choose.
 * Closing without choosing restores the selected label; the value submits with a form.
 */

const ComboboxLabel = styledPart(ComboboxLabelPart, "text-xs font-medium text-zinc-900 dark:text-zinc-100", "ComboboxLabel");

function ComboboxInput({
  className,
  ...props
}: Omit<ComponentProps<typeof ComboboxInputPart>, "className"> & { className?: string }) {
  return (
    <div className="bevel-btn group relative flex w-full items-center rounded-[9px] focus-within:ring-2 focus-within:ring-zinc-900/20 dark:focus-within:ring-white/25">
      <ComboboxInputPart
        className={cn(
          "h-auto min-h-0 w-full rounded-none border-0 bg-transparent py-1.5 pr-7 pl-3 text-xs font-medium shadow-none outline-none placeholder:text-zinc-400",
          className
        )}
        {...props}
      />
      <ComboboxTrigger aria-label="Show options" className="absolute right-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 opacity-60">
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3 w-3 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-has-data-open:rotate-180">
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </ComboboxTrigger>
    </div>
  );
}

function ComboboxContent({
  className,
  children,
  sideOffset = 6,
  ...props
}: Omit<ComponentProps<typeof ComboboxContentPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <ComboboxContentPart
      sideOffset={sideOffset}
      className={cn(
        "bevel-frame-outer m-0 w-(--anchor-width) rounded-[10px] border-0 p-1 text-[11px] text-zinc-700 outline-none dark:text-zinc-200",
        "origin-(--transform-origin) transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
        className
      )}
      {...props}
    >
      <div className="bevel-menu-panel rounded-[7px] p-1">{children}</div>
    </ComboboxContentPart>
  );
}

const ComboboxList = styledPart(
  ComboboxListPart,
  "max-h-[min(12rem,var(--available-height))] space-y-0.5 overflow-y-auto",
  "ComboboxList"
);

function ComboboxItem({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof ComboboxItemPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <ComboboxItemPart
      className={cn(
        "flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-1 text-left outline-none select-none transition-colors",
        "data-highlighted:bg-black/[0.05] data-selected:font-medium data-selected:text-zinc-950 dark:data-highlighted:bg-white/[0.07] dark:data-selected:text-zinc-50",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <ComboboxItemText>{children}</ComboboxItemText>
      <ComboboxItemIndicator className="inline-flex">
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3 w-3">
          <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </ComboboxItemIndicator>
    </ComboboxItemPart>
  );
}

const ComboboxEmpty = styledPart(
  ComboboxEmptyPart,
  "block py-2 text-center font-mono text-[10px] text-zinc-400",
  "ComboboxEmpty"
);

export { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxLabel, ComboboxList };
