"use client";

import { Input as InputPart, InputClear as InputClearPart, InputGroup as InputGroupPart } from "@ui-sdk/react/input";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Input: a ready-to-use text field. InputGroup sets text or buttons around it,
 * and InputClear shows only while there is text to clear.
 */

const FOCUS_RING = "focus-visible:ring-2 focus-visible:ring-zinc-900/15 dark:focus-visible:ring-white/20";

const Input = styledPart(
  InputPart,
  `bevel-surface h-auto min-h-0 w-full rounded-[9px] border-0 px-3 py-1.5 text-xs shadow-none outline-none transition-shadow duration-200 placeholder:text-zinc-400 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-invalid:ring-2 data-invalid:ring-rose-500/40 ${FOCUS_RING}`,
  "Input"
);

const InputGroup = styledPart(
  InputGroupPart,
  [
    "bevel-surface flex w-full items-center overflow-hidden rounded-[10px] transition-shadow duration-200",
    "focus-within:ring-2 focus-within:ring-zinc-900/15 dark:focus-within:ring-white/20",
    // Inputs inside a group drop their own surface and ring.
    "[&_[data-slot=input]]:rounded-none [&_[data-slot=input]]:bg-transparent [&_[data-slot=input]]:shadow-none [&_[data-slot=input]]:ring-0 [&_[data-slot=input]]:[background-image:none]",
  ].join(" "),
  "InputGroup"
);

const InputClear = styledPart(
  InputClearPart,
  "mr-1.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100",
  "InputClear"
);

function InputAddon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={["bevel-well self-stretch px-2.5 py-1.5 font-mono text-[11px] text-zinc-500", className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}

export { Input, InputAddon, InputClear, InputGroup };
