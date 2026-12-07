"use client";

import { Textarea as TextareaPart } from "@ui-sdk/react/textarea";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Textarea: a multi-line field. Pass `autoResize` to grow with
 * the text up to its max height, and `submitShortcut` for Enter-to-send.
 */

const Textarea = styledPart(
  TextareaPart,
  [
    "bevel-surface block min-h-16 w-full resize-none rounded-[10px] border-0 p-2.5 text-xs text-zinc-900 shadow-none outline-none transition-shadow duration-200 placeholder:text-zinc-400 dark:text-zinc-100",
    "focus-visible:ring-2 focus-visible:ring-zinc-900/15 dark:focus-visible:ring-white/20",
    "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-invalid:ring-2 data-invalid:ring-rose-500/40",
  ].join(" "),
  "Textarea"
);

export { Textarea };
