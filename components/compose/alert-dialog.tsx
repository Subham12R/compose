"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogBackdrop as AlertDialogBackdropPart,
  AlertDialogClose as AlertDialogClosePart,
  AlertDialogContent as AlertDialogContentPart,
  AlertDialogDescription as AlertDialogDescriptionPart,
  AlertDialogTitle as AlertDialogTitlePart,
  AlertDialogTrigger as AlertDialogTriggerPart,
} from "@ui-sdk/react/alert-dialog";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Alert Dialog: always modal, never closes on an outside press, and
 * reports which answer closed it, so destructive actions need a deliberate choice.
 */

const AlertDialogTrigger = styledPart(
  AlertDialogTriggerPart,
  "bevel-btn cursor-pointer rounded-[9px] px-3.5 py-1.5 text-xs font-medium",
  "AlertDialogTrigger"
);

const AlertDialogBackdrop = styledPart(
  AlertDialogBackdropPart,
  "fixed inset-0 bg-black/30 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0",
  "AlertDialogBackdrop"
);

function AlertDialogContent({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof AlertDialogContentPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <AlertDialogContentPart
      className={cn(
        "bevel-frame-outer m-auto w-full max-w-[320px] rounded-[12px] p-1 text-left text-zinc-700 outline-none dark:text-zinc-200",
        "transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-starting-style:scale-[0.96] data-starting-style:opacity-0",
        className
      )}
      {...props}
    >
      <div className="bevel-frame-inner rounded-[8px] p-3.5">{children}</div>
    </AlertDialogContentPart>
  );
}

const AlertDialogTitle = styledPart(
  AlertDialogTitlePart,
  "text-xs font-semibold text-zinc-950 dark:text-zinc-50",
  "AlertDialogTitle"
);
const AlertDialogDescription = styledPart(
  AlertDialogDescriptionPart,
  "mt-1 text-[11px] text-zinc-500 dark:text-zinc-400",
  "AlertDialogDescription"
);

function AlertDialogClose({
  className,
  variant = "default",
  ...props
}: Omit<ComponentProps<typeof AlertDialogClosePart>, "className"> & {
  className?: string;
  variant?: "default" | "primary" | "destructive";
}) {
  return (
    <AlertDialogClosePart
      className={cn(
        variant === "default" ? "bevel-btn" : "bevel-btn-primary",
        variant === "destructive" && "text-rose-50 dark:text-rose-950",
        "cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium",
        className
      )}
      {...props}
    />
  );
}

function AlertDialogFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mt-3 flex justify-end gap-2", className)} {...props} />;
}

export {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
};
