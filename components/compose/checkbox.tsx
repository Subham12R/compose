"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Checkbox as CheckboxPart,
  CheckboxGroup as CheckboxGroupPart,
  CheckboxIndicator,
} from "@ui-sdk/react/checkbox";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/** ComposeUI Checkbox: a native-form checkbox with checked, mixed and disabled states and an animated check. */

function Checkbox({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof CheckboxPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <CheckboxPart
      className={(state) =>
        cn(
          "inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[5px] p-0 transition-all duration-200 outline-none",
          "focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:focus-visible:ring-white/25",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50",
          state.checked || state.indeterminate ? "bevel-btn-primary scale-100" : "bevel-well scale-95",
          className
        )
      }
      {...props}
    >
      <CheckboxIndicator className="inline-flex transition-[opacity,transform] duration-200 data-ending-style:scale-50 data-ending-style:opacity-0 data-starting-style:scale-50 data-starting-style:opacity-0">
        {children ?? (
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3 w-3">
            <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </CheckboxIndicator>
    </CheckboxPart>
  );
}

const CheckboxGroup = styledPart(CheckboxGroupPart, "flex flex-col gap-2", "CheckboxGroup");

export { Checkbox, CheckboxGroup };
