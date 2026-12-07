"use client";

import type { ComponentProps, ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/compose/avatar";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Message: structured user or assistant message card with avatar,
 * content body and action bar.
 */

export interface MessageProps extends ComponentProps<"div"> {
  from?: "user" | "assistant";
}

function Message({ from = "assistant", className, children, ...props }: MessageProps) {
  return (
    <div
      data-slot="message"
      data-from={from}
      className={cn("bevel-frame-outer ai-fade-up w-full rounded-[12px] p-1 motion-reduce:animate-none", className)}
      {...props}
    >
      <div
        className={cn(
          "bevel-frame-inner rounded-[8px] p-3 text-left",
          from === "user" && "bg-zinc-950/[0.03] dark:bg-white/[0.04]"
        )}
      >
        {children}
      </div>
    </div>
  );
}

function MessageAvatar({
  src,
  alt,
  fallback,
  className,
}: {
  src?: string;
  alt?: string;
  fallback: ReactNode;
  className?: string;
}) {
  return (
    <Avatar size="sm" className={cn("h-6 w-6 text-[9px]", className)}>
      {src && <AvatarImage src={src} alt={alt ?? ""} />}
      <AvatarFallback>{fallback}</AvatarFallback>
    </Avatar>
  );
}

function MessageContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="message-content"
      className={cn("mt-1.5 text-xs leading-relaxed text-zinc-800 dark:text-zinc-200", className)}
      {...props}
    />
  );
}

function MessageActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="message-actions"
      className={cn("flex items-center justify-between gap-2", className)}
      {...props}
    />
  );
}

export { Message, MessageActions, MessageAvatar, MessageContent };
