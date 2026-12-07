"use client";

import type { ComponentProps, ReactNode } from "react";
import { Radio as RadioPart, RadioGroup as RadioGroupPart, RadioIndicator } from "@ui-sdk/react/radio";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/** ComposeUI Radio Group: one tab stop, arrow keys move the choice, and it submits with a native form. */

const RadioGroup = styledPart(RadioGroupPart, "flex w-full flex-col gap-1.5", "RadioGroup");

/** The round control on its own. Put it in a <label> with its text, or use RadioCard. */
function Radio({
  className,
  ...props
}: Omit<ComponentProps<typeof RadioPart>, "className" | "children"> & { className?: string }) {
  return (
    <RadioPart
      className={(state) =>
        cn(
          "flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full border p-0 transition-colors duration-200 outline-none",
          "focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:focus-visible:ring-white/25 data-disabled:cursor-not-allowed data-disabled:opacity-50",
          state.checked ? "border-(--comp-solid)" : "border-zinc-400 dark:border-zinc-600",
          className
        )
      }
      {...props}
    >
      <RadioIndicator
        keepMounted
        className="h-2 w-2 rounded-full bg-(--comp-solid) transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] data-unchecked:scale-0"
      />
    </RadioPart>
  );
}

/** A full-width option row: the radio, its label and an optional trailing hint. */
function RadioCard({
  className,
  value,
  children,
  hint,
  ...props
}: Omit<ComponentProps<typeof RadioPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <label
      className={cn(
        "bevel-surface group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[9px] px-3 py-1.5 text-xs transition-all duration-200 has-data-checked:scale-[1.01] not-has-data-checked:opacity-80 hover:opacity-100",
        className
      )}
    >
      <span className="flex items-center gap-2.5">
        <Radio value={value} {...props} />
        <span className="text-zinc-500 group-has-data-checked:font-medium group-has-data-checked:text-zinc-950 dark:group-has-data-checked:text-zinc-50">
          {children}
        </span>
      </span>
      {hint && <span className="font-mono text-[10px] text-zinc-400">{hint}</span>}
    </label>
  );
}

export { Radio, RadioCard, RadioGroup };
