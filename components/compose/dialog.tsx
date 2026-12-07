"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Dialog as DialogRoot,
  DialogBackdrop as DialogBackdropPart,
  DialogClose as DialogClosePart,
  DialogContent as DialogContentPart,
  DialogDescription as DialogDescriptionPart,
  DialogTitle as DialogTitlePart,
  DialogTrigger as DialogTriggerPart,
} from "@ui-sdk/react/dialog";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Dialog: traps focus, closes on Escape or an outside press,
 * and returns focus to the trigger.
 */

type WithClassName<T> = Omit<T, "className"> & { className?: string };

const Dialog = DialogRoot;

function DialogTrigger({
  className,
  ...props
}: WithClassName<ComponentProps<typeof DialogTriggerPart>>) {
  return (
    <DialogTriggerPart
      className={cn(
        "bevel-btn cursor-pointer rounded-[9px] px-3.5 py-1.5 text-xs font-medium",
        className
      )}
      {...props}
    />
  );
}

function DialogBackdrop({
  className,
  ...props
}: WithClassName<ComponentProps<typeof DialogBackdropPart>>) {
  return (
    <DialogBackdropPart
      className={cn(
        "fixed inset-0 bg-black/30 backdrop-blur-[2px] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0",
        className
      )}
      {...props}
    />
  );
}

function DialogContent({
  className,
  children,
  ...props
}: Omit<WithClassName<ComponentProps<typeof DialogContentPart>>, "children"> & {
  children?: ReactNode;
}) {
  return (
    <DialogContentPart
      className={cn(
        "bevel-frame-outer m-auto w-full max-w-[320px] rounded-[12px] p-1 text-left text-zinc-700 outline-none dark:text-zinc-200",
        "transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-starting-style:scale-[0.96] data-starting-style:opacity-0",
        className
      )}
      {...props}
    >
      <div className="bevel-frame-inner rounded-[8px] p-3.5">{children}</div>
    </DialogContentPart>
  );
}

function DialogTitle({
  className,
  ...props
}: WithClassName<ComponentProps<typeof DialogTitlePart>>) {
  return (
    <DialogTitlePart
      className={cn("text-xs font-semibold text-zinc-950 dark:text-zinc-50", className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: WithClassName<ComponentProps<typeof DialogDescriptionPart>>) {
  return (
    <DialogDescriptionPart
      className={cn("mt-1 text-[11px] text-zinc-500 dark:text-zinc-400", className)}
      {...props}
    />
  );
}

function DialogClose({
  className,
  variant = "default",
  ...props
}: WithClassName<ComponentProps<typeof DialogClosePart>> & {
  variant?: "default" | "primary";
}) {
  return (
    <DialogClosePart
      className={cn(
        variant === "primary" ? "bevel-btn-primary" : "bevel-btn",
        "cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium",
        className
      )}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mt-3 flex justify-end gap-2", className)} {...props} />;
}

export {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
};
