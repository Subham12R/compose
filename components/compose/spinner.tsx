import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Spinner: smooth rotating progress ring with accessible status role.
 */

const SIZE_CLASSES = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-7 w-7",
} as const;

export interface SpinnerProps extends Omit<ComponentProps<"svg">, "children"> {
  size?: keyof typeof SIZE_CLASSES;
}

function Spinner({
  size = "md",
  role = "status",
  "aria-label": ariaLabel = "Loading",
  className,
  ...props
}: SpinnerProps) {
  return (
    <svg
      data-slot="spinner"
      role={role}
      aria-label={ariaLabel}
      viewBox="0 0 24 24"
      className={cn(
        "ai-ring-spin text-zinc-900 transition-all duration-200 motion-reduce:animate-none dark:text-zinc-100",
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="2.4"
      />
      <path
        d="M12 3a9 9 0 0 1 9 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export { Spinner };
