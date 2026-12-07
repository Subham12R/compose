"use client";

import type { ComponentProps } from "react";
import {
  Command as CommandRoot,
  CommandEmpty as CommandEmptyPart,
  CommandGroup,
  CommandGroupLabel as CommandGroupLabelPart,
  CommandInput as CommandInputPart,
  CommandItem as CommandItemPart,
  CommandList as CommandListPart,
  CommandSeparator as CommandSeparatorPart,
  CommandShortcut as CommandShortcutPart,
} from "@ui-sdk/react/command";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Command: type to filter, arrow keys move the highlight while focus
 * stays in the field, Enter runs the command. Groups hide when filtering empties them.
 */

function Command({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof CommandRoot>, "className"> & { className?: string }) {
  return (
    <div className={cn("bevel-frame-outer w-full rounded-[12px] p-1", className)}>
      <CommandRoot className="bevel-frame-inner block rounded-[8px] p-2" {...props}>
        {children}
      </CommandRoot>
    </div>
  );
}

function CommandInput({
  className,
  ...props
}: Omit<ComponentProps<typeof CommandInputPart>, "className"> & { className?: string }) {
  return (
    <div className="bevel-well flex items-center gap-2 rounded-[7px] px-2.5 py-1.5">
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3 shrink-0 text-zinc-400">
        <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.35" />
        <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      </svg>
      <CommandInputPart
        className={cn("h-auto min-h-0 w-full rounded-none border-0 bg-transparent p-0 text-xs shadow-none outline-none focus:outline-none", className)}
        {...props}
      />
    </div>
  );
}

const CommandList = styledPart(CommandListPart, "mt-1.5 block max-h-40 space-y-0.5 overflow-y-auto py-1", "CommandList");

const CommandItem = styledPart(
  CommandItemPart,
  "flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-left text-[11px] transition-colors select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-black/[0.05] dark:data-highlighted:bg-white/[0.07]",
  "CommandItem"
);

const CommandEmpty = styledPart(
  CommandEmptyPart,
  "block py-3 text-center font-mono text-[10px] text-zinc-400",
  "CommandEmpty"
);

const CommandGroupLabel = styledPart(
  CommandGroupLabelPart,
  "px-2 pt-1.5 pb-1 font-mono text-[9.5px] tracking-wide text-zinc-400 uppercase",
  "CommandGroupLabel"
);

const CommandSeparator = styledPart(
  CommandSeparatorPart,
  "my-1 block h-px bg-black/[0.06] dark:bg-white/[0.08]",
  "CommandSeparator"
);

const CommandShortcut = styledPart(
  CommandShortcutPart,
  "bevel-pill rounded-[5px] px-1.5 py-0.5 font-mono text-[9px] text-zinc-600 dark:text-zinc-300",
  "CommandShortcut"
);

/** A static key hint, for commands whose shortcut is bound elsewhere. */
function CommandKbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "bevel-pill rounded-[5px] px-1.5 py-0.5 font-mono text-[9px] text-zinc-600 dark:text-zinc-300",
        className
      )}
      {...props}
    />
  );
}

export {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandKbd,
  CommandList,
  CommandSeparator,
  CommandShortcut,
};
