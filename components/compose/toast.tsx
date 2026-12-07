"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  Toast as ToastPart,
  ToastAction as ToastActionPart,
  ToastClose as ToastClosePart,
  ToastDescription as ToastDescriptionPart,
  ToastRegion,
  ToastTitle as ToastTitlePart,
  createToaster,
  toast,
} from "@ui-sdk/react/toast";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Toast: a stacked, swipe-to-dismiss queue with timed dismissal and
 * screen reader announcements. Place <Toaster /> once near the app root, then
 * call toast("Saved") from anywhere.
 */

const TOAST_CARD = [
  "bevel-frame-outer absolute inset-x-0 bottom-0 overflow-hidden rounded-[12px] p-1 select-none",
  "h-(--toast-height) [--y:calc(var(--toast-index)*-10px)] z-[calc(100-var(--toast-index))]",
  "[translate:var(--toast-swipe-x,0px)_calc(var(--y)+var(--toast-swipe-y,0px))] [scale:calc(1-var(--toast-index)*0.05)]",
  "transition-[translate,scale,opacity,height] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "not-data-front:not-data-expanded:h-(--toast-front-height)",
  "data-expanded:[--y:calc(-1*(var(--toast-offset)+var(--toast-index)*10px))] data-expanded:[scale:1]",
  "data-starting-style:transition-none data-starting-style:data-front:[--y:100%] data-swiping:transition-none",
  "data-ending-style:opacity-0 data-starting-style:not-data-front:opacity-0",
  "motion-reduce:transition-opacity",
].join(" ");

function Toaster({
  className,
  ...props
}: Omit<ComponentProps<typeof ToastRegion>, "className" | "children"> & { className?: string }) {
  return (
    <ToastRegion
      className={cn(
        "w-[min(340px,calc(100vw-2rem))] h-(--toast-front-height) data-expanded:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*10px)]",
        className
      )}
      {...props}
    >
      {() => (
        <Toast>
          <div className="min-w-0 text-left">
            <ToastTitle />
            <ToastDescription />
          </div>
          <ToastAction />
        </Toast>
      )}
    </ToastRegion>
  );
}

function Toast({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof ToastPart>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <ToastPart className={cn(TOAST_CARD, className)} {...props}>
      <div className="bevel-frame-inner flex h-full items-center justify-between gap-2 rounded-[8px] px-3 py-2.5">
        {children}
      </div>
    </ToastPart>
  );
}

const ToastTitle = styledPart(
  ToastTitlePart,
  "block truncate text-xs font-medium text-zinc-950 dark:text-zinc-50",
  "ToastTitle"
);
const ToastDescription = styledPart(
  ToastDescriptionPart,
  "block truncate text-[10px] text-zinc-500",
  "ToastDescription"
);
const ToastAction = styledPart(
  ToastActionPart,
  "bevel-btn shrink-0 cursor-pointer rounded-md px-2 py-1 text-[10px] font-medium",
  "ToastAction"
);
const ToastClose = styledPart(
  ToastClosePart,
  "shrink-0 cursor-pointer rounded-md px-1.5 py-1 text-[10px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100",
  "ToastClose"
);

export { Toast, ToastAction, ToastClose, ToastDescription, Toaster, ToastTitle, createToaster, toast };
