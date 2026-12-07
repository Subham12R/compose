"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Select,
  SelectContent as SelectContentPart,
  SelectGroup,
  SelectGroupLabel as SelectGroupLabelPart,
  SelectItem as SelectItemPart,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel as SelectLabelPart,
  SelectSeparator as SelectSeparatorPart,
  SelectTrigger as SelectTriggerPart,
  SelectValue as SelectValuePart,
} from "@ui-sdk/react/select";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Select: a popup listbox. Arrow keys, typeahead,
 * Home/End, and the value submits with a native form.
 */

const SelectLabel = styledPart(SelectLabelPart, "text-xs font-medium text-zinc-900 dark:text-zinc-100", "SelectLabel");

function SelectTrigger({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof SelectTriggerPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <SelectTriggerPart
      className={cn(
        "bevel-btn group flex w-full cursor-pointer items-center justify-between gap-2 rounded-[9px] px-3 py-1.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 data-disabled:cursor-not-allowed data-disabled:opacity-50 dark:focus-visible:ring-white/25",
        className
      )}
      {...props}
    >
      {children ?? <SelectValue />}
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3 w-3 shrink-0 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-open:rotate-180">
        <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </SelectTriggerPart>
  );
}

const SelectValue = styledPart(SelectValuePart, "truncate data-placeholder:text-zinc-400", "SelectValue");

function SelectContent({
  className,
  children,
  sideOffset = 6,
  ...props
}: Omit<ComponentProps<typeof SelectContentPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <SelectContentPart
      sideOffset={sideOffset}
      className={cn(
        "bevel-frame-outer m-0 min-w-(--anchor-width) rounded-[10px] border-0 p-1 text-[11px] text-zinc-700 outline-none dark:text-zinc-200",
        "origin-(--transform-origin) transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
        className
      )}
      {...props}
    >
      <div className="bevel-menu-panel max-h-[min(14rem,var(--available-height))] space-y-0.5 overflow-y-auto rounded-[7px] p-1">
        {children}
      </div>
    </SelectContentPart>
  );
}

function SelectItem({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof SelectItemPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <SelectItemPart
      className={cn(
        "flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-1 text-left outline-none select-none transition-colors",
        "data-highlighted:bg-black/[0.05] data-selected:font-medium data-selected:text-zinc-950 dark:data-highlighted:bg-white/[0.07] dark:data-selected:text-zinc-50",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SelectItemText>{children}</SelectItemText>
      <SelectItemIndicator className="inline-flex">
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3 w-3">
          <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </SelectItemIndicator>
    </SelectItemPart>
  );
}

const SelectGroupLabel = styledPart(
  SelectGroupLabelPart,
  "px-2.5 pt-1.5 pb-1 font-mono text-[9.5px] tracking-wide text-zinc-400 uppercase",
  "SelectGroupLabel"
);
const SelectSeparator = styledPart(SelectSeparatorPart, "my-1 h-px bg-black/[0.06] dark:bg-white/[0.08]", "SelectSeparator");

export { Select, SelectContent, SelectGroup, SelectGroupLabel, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue };
