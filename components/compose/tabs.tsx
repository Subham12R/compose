"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Tabs,
  TabsIndicator,
  TabsList as TabsListPart,
  TabsPanel as TabsPanelPart,
  TabsTab as TabsTabPart,
} from "@ui-sdk/react/tabs";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Tabs: a rail with a sliding thumb. Arrow keys move
 * between tabs, and each panel is labelled by its tab.
 */

function TabsList({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof TabsListPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <TabsListPart className={cn("bevel-well relative inline-flex w-full rounded-[10px] p-1", className)} {...props}>
      <TabsIndicator
        aria-hidden="true"
        className="bevel-tab-thumb pointer-events-none absolute top-(--active-tab-top) left-(--active-tab-left) z-0 h-(--active-tab-height) w-(--active-tab-width) rounded-[7px] transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] not-data-visible:opacity-0 motion-reduce:transition-none"
      />
      {children}
    </TabsListPart>
  );
}

const TabsTab = styledPart(
  TabsTabPart,
  "relative z-10 flex-1 cursor-pointer rounded-[7px] border-0 bg-transparent px-3 py-1 text-xs font-medium text-zinc-500 transition-colors duration-200 outline-none hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900/20 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-selected:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 dark:data-selected:text-zinc-50",
  "TabsTab"
);

const TabsPanel = styledPart(
  TabsPanelPart,
  "bevel-surface ai-fade-up mt-2.5 rounded-[10px] p-3 text-left text-[11px] text-zinc-600 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:text-zinc-300",
  "TabsPanel"
);

export { Tabs, TabsList, TabsPanel, TabsTab };
