"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Drawer,
  DrawerBackdrop as DrawerBackdropPart,
  DrawerClose as DrawerClosePart,
  DrawerContent as DrawerContentPart,
  DrawerDescription as DrawerDescriptionPart,
  DrawerTitle as DrawerTitlePart,
  DrawerTrigger as DrawerTriggerPart,
} from "@ui-sdk/react/drawer";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Drawer: a sheet that slides from any edge, follows the finger,
 * snaps, and dismisses on a fling, Escape or an outside press. Focus is
 * trapped while it's open and returns to the trigger after.
 */

const DrawerTrigger = styledPart(
  DrawerTriggerPart,
  "bevel-btn cursor-pointer rounded-[12px] px-3.5 py-2 text-[12.5px] font-medium active:scale-[0.97]",
  "DrawerTrigger"
);

const DrawerBackdrop = styledPart(DrawerBackdropPart, "bg-black/45", "DrawerBackdrop");

const SIDE_SHAPE = [
  "data-[side=bottom]:max-h-[85dvh] data-[side=bottom]:w-full data-[side=bottom]:rounded-t-[22px] data-[side=bottom]:border-t",
  "data-[side=top]:max-h-[85dvh] data-[side=top]:w-full data-[side=top]:rounded-b-[22px] data-[side=top]:border-b",
  "data-[side=right]:h-full data-[side=right]:w-[min(360px,90vw)] data-[side=right]:rounded-l-[22px] data-[side=right]:border-l",
  "data-[side=left]:h-full data-[side=left]:w-[min(360px,90vw)] data-[side=left]:rounded-r-[22px] data-[side=left]:border-r",
].join(" ");

function DrawerContent({
  className,
  children,
  grip = true,
  ...props
}: Omit<ComponentProps<typeof DrawerContentPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
  /** Show the drag grip at the leading edge of a top or bottom sheet. */
  grip?: boolean;
}) {
  return (
    <DrawerContentPart
      className={cn(
        "border-white/60 bg-white px-4 pt-2 pb-4 text-left text-zinc-700 shadow-[0_-12px_40px_-12px_rgba(0,0,0,0.45)] outline-none dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200",
        SIDE_SHAPE,
        className
      )}
      {...props}
    >
      {grip && (
        <div aria-hidden="true" className="flex justify-center pt-0.5 pb-2.5">
          <span className="block h-1.5 w-9 rounded-full bg-zinc-300 dark:bg-zinc-600" />
        </div>
      )}
      {children}
    </DrawerContentPart>
  );
}

const DrawerTitle = styledPart(
  DrawerTitlePart,
  "text-[14px] font-semibold text-zinc-950 dark:text-zinc-50",
  "DrawerTitle"
);
const DrawerDescription = styledPart(DrawerDescriptionPart, "text-[11px] text-zinc-500", "DrawerDescription");

function DrawerClose({
  className,
  variant = "default",
  ...props
}: Omit<ComponentProps<typeof DrawerClosePart>, "className"> & {
  className?: string;
  variant?: "default" | "primary" | "icon";
}) {
  return (
    <DrawerClosePart
      className={cn(
        "cursor-pointer active:scale-[0.97]",
        variant === "primary" &&
          "w-full rounded-[12px] bg-zinc-950 py-2.5 text-[12.5px] font-medium text-white dark:bg-white dark:text-zinc-950",
        variant === "default" && "bevel-btn rounded-[10px] px-3 py-1.5 text-[12px] font-medium",
        variant === "icon" &&
          "grid h-6 w-6 place-items-center rounded-full bg-zinc-100 text-[12px] text-zinc-500 hover:text-zinc-900 dark:bg-white/[0.07] dark:hover:text-zinc-100",
        className
      )}
      {...props}
    />
  );
}

export { Drawer, DrawerBackdrop, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger };
