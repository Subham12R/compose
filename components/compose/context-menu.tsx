"use client";

import { MenuContextTrigger } from "@ui-sdk/react/menu";
import { styledPart } from "@/lib/styled-part";
import {
  DropdownMenu as ContextMenu,
  DropdownMenuContent as ContextMenuContent,
  DropdownMenuItem as ContextMenuItem,
  DropdownMenuSeparator as ContextMenuSeparator,
  DropdownMenuShortcut as ContextMenuShortcut,
} from "@/components/compose/dropdown-menu";

/** ComposeUI Context Menu: opens at the pointer on right-click, long press, or Shift+F10. */

const ContextMenuTrigger = styledPart(
  MenuContextTrigger,
  "bevel-well flex cursor-context-menu flex-col items-center justify-center rounded-[10px] border border-dashed border-zinc-300 text-center transition-colors hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-600",
  "ContextMenuTrigger"
);

export {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
};
