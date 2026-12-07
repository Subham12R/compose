"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  NavigationMenu as NavigationMenuRoot,
  NavigationMenuContent as NavigationMenuContentPart,
  NavigationMenuItem,
  NavigationMenuLink as NavigationMenuLinkPart,
  NavigationMenuList as NavigationMenuListPart,
  NavigationMenuTrigger as NavigationMenuTriggerPart,
} from "@ui-sdk/react/navigation-menu";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Navigation Menu: site links grouped into panels that open on hover
 * or press, with arrow keys across the row and Escape back to the trigger.
 */

const NavigationMenu = NavigationMenuRoot;

const NavigationMenuList = styledPart(
  NavigationMenuListPart,
  "bevel-surface m-0 inline-flex list-none gap-1 rounded-[10px] p-1",
  "NavigationMenuList"
);

function NavigationMenuTrigger({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof NavigationMenuTriggerPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <NavigationMenuTriggerPart
      className={(state) =>
        cn(
          "group relative inline-flex cursor-pointer items-center gap-1 overflow-hidden rounded-[7px] px-2.5 py-1 text-xs font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/15",
          state.open ? "bevel-tab-thumb" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100",
          className
        )
      }
      {...props}
    >
      <span>{children}</span>
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3 w-3 transition-transform duration-200 group-data-open:rotate-180">
        <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </NavigationMenuTriggerPart>
  );
}

function NavigationMenuContent({
  className,
  sideOffset = 8,
  align = "start",
  ...props
}: Omit<ComponentProps<typeof NavigationMenuContentPart>, "className"> & { className?: string }) {
  return (
    <NavigationMenuContentPart
      sideOffset={sideOffset}
      align={align}
      className={cn(
        "bevel-well m-0 w-64 rounded-[10px] border-0 p-3 text-left text-[11px] text-zinc-600 dark:text-zinc-300",
        "origin-(--transform-origin) transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
        className
      )}
      {...props}
    />
  );
}

const NavigationMenuLink = styledPart(
  NavigationMenuLinkPart,
  "block rounded-md px-2 py-1.5 font-medium text-zinc-950 no-underline transition-colors hover:bg-black/[0.04] focus-visible:bg-black/[0.04] dark:text-zinc-50 dark:hover:bg-white/[0.06] dark:focus-visible:bg-white/[0.06]",
  "NavigationMenuLink"
);

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
};
