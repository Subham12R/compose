"use client";

import type { ComponentProps, ReactNode } from "react";
import { Avatar as AvatarRoot, AvatarFallback as AvatarFallbackPart, AvatarImage as AvatarImagePart } from "@ui-sdk/react/avatar";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Avatar: an image that falls back to initials while it loads or
 * if it fails, with a live status dot. Stack several with AvatarGroup.
 */

const SIZES = { sm: "h-8 w-8 text-[10px]", md: "h-11 w-11 text-xs", lg: "h-14 w-14 text-sm" } as const;

function Avatar({
  className,
  size = "md",
  status,
  children,
  ...props
}: Omit<ComponentProps<typeof AvatarRoot>, "className" | "children"> & {
  className?: string;
  children?: ReactNode;
  size?: keyof typeof SIZES;
  status?: "online" | "away" | "busy" | "offline";
}) {
  return (
    <AvatarRoot
      className={cn(
        "bevel-btn relative inline-flex shrink-0 items-center justify-center rounded-full font-mono font-semibold text-zinc-900 dark:text-zinc-100",
        SIZES[size],
        className
      )}
      {...props}
    >
      {children}
      {status && (
        <span className="absolute right-0 bottom-0 flex h-3 w-3 items-center justify-center" aria-label={status} role="img">
          {status === "online" && <span className="micro-pulse-ring absolute inset-0 rounded-full bg-emerald-500/60" />}
          <span
            className={cn(
              "relative h-3 w-3 rounded-full border-2 border-white transition-colors duration-200 dark:border-zinc-900",
              status === "online" && "bg-emerald-500",
              status === "away" && "bg-amber-500",
              status === "busy" && "bg-rose-500",
              status === "offline" && "bg-zinc-400"
            )}
          />
        </span>
      )}
    </AvatarRoot>
  );
}

const AvatarImage = styledPart(AvatarImagePart, "h-full w-full rounded-full object-cover", "AvatarImage");
const AvatarFallback = styledPart(AvatarFallbackPart, "select-none", "AvatarFallback");

/** Overlapping avatars that fan out on hover. */
function AvatarGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "group/stack flex -space-x-2.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:space-x-0.5",
        "[&>[data-slot=avatar]]:border [&>[data-slot=avatar]]:border-white [&>[data-slot=avatar]]:transition-transform [&>[data-slot=avatar]]:duration-250 group-hover/stack:[&>[data-slot=avatar]]:-translate-y-0.5 dark:[&>[data-slot=avatar]]:border-zinc-900",
        className
      )}
      {...props}
    />
  );
}

export { Avatar, AvatarFallback, AvatarGroup, AvatarImage };
