"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Menu,
  MenuCheckboxItem as MenuCheckboxItemPart,
  MenuContent as MenuContentPart,
  MenuGroup,
  MenuGroupLabel as MenuGroupLabelPart,
  MenuItem as MenuItemPart,
  MenuItemIndicator as MenuItemIndicatorPart,
  MenuRadioGroup,
  MenuRadioItem as MenuRadioItemPart,
  MenuSeparator as MenuSeparatorPart,
  MenuShortcut as MenuShortcutPart,
  MenuSub,
  MenuSubContent as MenuSubContentPart,
  MenuSubTrigger as MenuSubTriggerPart,
  MenuTrigger as MenuTriggerPart,
} from "@ui-sdk/react/menu";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Dropdown Menu: arrow keys, typeahead, Home/End, submenus,
 * checkbox and radio items, and focus return.
 */

const MENU_PANEL = [
  "bevel-frame-outer m-0 min-w-40 rounded-[10px] border-0 p-1 text-[11px] text-zinc-700 outline-none dark:text-zinc-200",
  "origin-(--transform-origin) transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
].join(" ");

const MENU_ITEM =
  "flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-1 text-left outline-none select-none transition-colors data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-black/[0.05] dark:data-highlighted:bg-white/[0.07]";

const DropdownMenu = Menu;

const DropdownMenuTrigger = styledPart(
  MenuTriggerPart,
  "bevel-btn flex cursor-pointer items-center justify-between gap-2 rounded-[9px] px-3 py-1.5 text-xs font-medium",
  "DropdownMenuTrigger"
);

function DropdownMenuContent({
  className,
  children,
  sideOffset = 6,
  ...props
}: Omit<ComponentProps<typeof MenuContentPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <MenuContentPart sideOffset={sideOffset} className={cn(MENU_PANEL, className)} {...props}>
      <div className="bevel-menu-panel space-y-0.5 rounded-[7px] p-1">{children}</div>
    </MenuContentPart>
  );
}

function DropdownMenuItem({
  className,
  destructive,
  ...props
}: Omit<ComponentProps<typeof MenuItemPart>, "className"> & { className?: string }) {
  return (
    <MenuItemPart
      destructive={destructive}
      className={cn(
        MENU_ITEM,
        destructive && "text-rose-600 data-highlighted:bg-rose-500/10 dark:text-rose-400 dark:data-highlighted:bg-rose-500/15",
        className
      )}
      {...props}
    />
  );
}

const DropdownMenuCheckboxItem = styledPart(MenuCheckboxItemPart, MENU_ITEM, "DropdownMenuCheckboxItem");
const DropdownMenuRadioItem = styledPart(MenuRadioItemPart, MENU_ITEM, "DropdownMenuRadioItem");
const DropdownMenuSubTrigger = styledPart(MenuSubTriggerPart, MENU_ITEM, "DropdownMenuSubTrigger");
const DropdownMenuSubContent = styledPart(
  MenuSubContentPart,
  `${MENU_PANEL} bevel-menu-panel`,
  "DropdownMenuSubContent"
);

function DropdownMenuItemIndicator({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof MenuItemIndicatorPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <MenuItemIndicatorPart className={cn("inline-flex size-3 items-center justify-center", className)} {...props}>
      {children ?? (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3">
          <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </MenuItemIndicatorPart>
  );
}

const DropdownMenuGroupLabel = styledPart(
  MenuGroupLabelPart,
  "px-2.5 pt-1.5 pb-1 font-mono text-[9.5px] tracking-wide text-zinc-400 uppercase",
  "DropdownMenuGroupLabel"
);
const DropdownMenuSeparator = styledPart(
  MenuSeparatorPart,
  "my-1 h-px bg-black/[0.06] dark:bg-white/[0.08]",
  "DropdownMenuSeparator"
);
const DropdownMenuShortcut = styledPart(
  MenuShortcutPart,
  "bevel-pill rounded-[5px] px-1.5 py-0.5 font-mono text-[9px] text-zinc-600 dark:text-zinc-300",
  "DropdownMenuShortcut"
);

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  MenuGroup as DropdownMenuGroup,
  DropdownMenuGroupLabel,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  MenuRadioGroup as DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  MenuSub as DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
};
