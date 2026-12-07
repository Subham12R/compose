"use client";

import type { ComponentProps } from "react";
import { Menubar as MenubarRoot } from "@ui-sdk/react/menubar";
import { MenuTrigger } from "@ui-sdk/react/menu";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";
import {
  DropdownMenu as MenubarMenu,
  DropdownMenuContent as MenubarContent,
  DropdownMenuItem as MenubarItem,
  DropdownMenuSeparator as MenubarSeparator,
  DropdownMenuShortcut as MenubarShortcut,
} from "@/components/compose/dropdown-menu";

/**
 * ComposeUI Menubar: one tab stop for the whole bar, arrow keys between menus,
 * and hover moves between open menus like a desktop app.
 */

const Menubar = styledPart(MenubarRoot, "bevel-well inline-flex w-full gap-1 rounded-[10px] p-1", "Menubar");

function MenubarTrigger({
  className,
  ...props
}: Omit<ComponentProps<typeof MenuTrigger>, "className"> & { className?: string }) {
  return (
    <MenuTrigger
      className={(state) =>
        cn(
          "relative flex-1 cursor-pointer overflow-hidden rounded-[7px] px-2.5 py-1 text-xs font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/15",
          state.open
            ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
            : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
          className
        )
      }
      {...props}
    />
  );
}

export { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger };
