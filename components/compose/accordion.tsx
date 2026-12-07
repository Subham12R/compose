"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Accordion as AccordionRoot,
  AccordionHeader,
  AccordionItem as AccordionItemPart,
  AccordionPanel as AccordionPanelPart,
  AccordionTrigger as AccordionTriggerPart,
} from "@ui-sdk/react/accordion";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Accordion: stacked disclosure rows whose panels glide open to
 * their measured height. Pass `multiple` to keep several open, and
 * `hiddenUntilFound` so the browser's find-in-page can open them.
 */

function Accordion({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof AccordionRoot>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <AccordionRoot className={cn("bevel-frame-outer w-full rounded-[12px] p-1", className)} {...props}>
      <div className="bevel-frame-inner divide-y divide-black/[0.06] rounded-[8px] dark:divide-white/[0.08]">{children}</div>
    </AccordionRoot>
  );
}

const AccordionItem = styledPart(AccordionItemPart, "px-3.5 py-2.5", "AccordionItem");

function AccordionTrigger({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof AccordionTriggerPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <AccordionHeader className="m-0">
      <AccordionTriggerPart
        className={cn(
          "group/trigger flex w-full cursor-pointer items-center justify-between gap-2 border-0 bg-transparent p-0 text-left text-xs font-medium text-zinc-950 outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-zinc-900/20 data-disabled:cursor-not-allowed data-disabled:opacity-50 dark:text-zinc-50 dark:focus-visible:ring-white/25",
          className
        )}
        {...props}
      >
        <span className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 scale-75 rounded-full bg-zinc-300 transition-all duration-250 group-data-open/trigger:scale-100 group-data-open/trigger:bg-(--comp-solid) dark:bg-zinc-700"
          />
          <span>{children}</span>
        </span>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/trigger:text-zinc-700 group-data-open/trigger:rotate-180 group-data-open/trigger:text-zinc-700 dark:group-hover/trigger:text-zinc-200 dark:group-data-open/trigger:text-zinc-200"
        >
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </AccordionTriggerPart>
    </AccordionHeader>
  );
}

function AccordionPanel({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof AccordionPanelPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <AccordionPanelPart
      className={cn(
        "h-(--accordion-panel-height) overflow-hidden transition-[height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0",
        className
      )}
      {...props}
    >
      <div className="pt-1.5 pl-3.5 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">{children}</div>
    </AccordionPanelPart>
  );
}

export { Accordion, AccordionItem, AccordionPanel, AccordionTrigger };
