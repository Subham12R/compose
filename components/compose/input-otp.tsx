"use client";

import type { ComponentProps } from "react";
import {
  OTPInput as OTPInputPart,
  OTPInputGroup as OTPInputGroupPart,
  OTPInputSeparator as OTPInputSeparatorPart,
  OTPInputSlot as OTPInputSlotPart,
} from "@ui-sdk/react/otp-input";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Input OTP: one slot per character. Paste, autofill
 * (one-time-code), arrow keys and undo all work; `onValueCommit` fires when full.
 */

function InputOTP({
  autoComplete = "one-time-code",
  pattern = "digits",
  ...props
}: ComponentProps<typeof OTPInputPart>) {
  return <OTPInputPart autoComplete={autoComplete} pattern={pattern} {...props} />;
}

const InputOTPGroup = styledPart(OTPInputGroupPart, "flex items-center gap-1.5", "InputOTPGroup");

function InputOTPSlot({
  className,
  ...props
}: Omit<ComponentProps<typeof OTPInputSlotPart>, "className"> & { className?: string }) {
  return (
    <OTPInputSlotPart
      className={cn(
        "bevel-well relative flex h-9 w-8 items-center justify-center rounded-[8px] font-mono text-xs font-semibold text-zinc-950 transition-[transform,box-shadow] duration-150 dark:text-zinc-50",
        "data-filled:scale-[1.03] data-active:ring-2 data-active:ring-zinc-900/20 dark:data-active:ring-white/25",
        "data-fake-caret:after:absolute data-fake-caret:after:h-3.5 data-fake-caret:after:w-px data-fake-caret:after:animate-pulse data-fake-caret:after:bg-current",
        "data-disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

const InputOTPSeparator = styledPart(
  OTPInputSeparatorPart,
  "flex w-3 items-center justify-center text-zinc-400 before:h-[1.5px] before:w-2.5 before:rounded-full before:bg-current dark:text-zinc-500",
  "InputOTPSeparator"
);

export { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot };
