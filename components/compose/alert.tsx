import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Alert: status banner with default, success, warning and danger variants.
 */

export type AlertVariant = "default" | "success" | "warning" | "danger";

const VARIANT_STYLES: Record<AlertVariant, string> = {
  default: "border-black/[0.08] bg-white/95 dark:border-white/[0.1] dark:bg-zinc-900/75",
  success: "border-emerald-500/25 bg-emerald-500/[0.06] dark:border-emerald-400/25 dark:bg-emerald-500/10",
  warning: "border-amber-500/25 bg-amber-500/[0.06] dark:border-amber-400/25 dark:bg-amber-500/10",
  danger: "border-rose-500/25 bg-rose-500/[0.06] dark:border-rose-400/25 dark:bg-rose-500/10",
};

const ICON_STYLES: Record<AlertVariant, string> = {
  default: "bg-zinc-900/10 text-zinc-700 dark:bg-white/10 dark:text-zinc-200",
  success: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  warning: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  danger: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
};

export interface AlertProps extends ComponentProps<"div"> {
  variant?: AlertVariant;
}

function Alert({ variant = "default", role, className, ...props }: AlertProps) {
  const computedRole = role ?? (variant === "danger" || variant === "warning" ? "alert" : "status");
  return (
    <div
      data-slot="alert"
      data-variant={variant}
      role={computedRole}
      className={cn(
        "micro-pop flex items-start gap-2.5 rounded-[12px] border p-3.5 text-left transition-colors duration-250 motion-reduce:animate-none motion-reduce:transition-none",
        VARIANT_STYLES[variant],
        className
      )}
      {...props}
    />
  );
}

function AlertIcon({
  variant = "default",
  className,
  ...props
}: ComponentProps<"span"> & { variant?: AlertVariant }) {
  return (
    <span
      data-slot="alert-icon"
      aria-hidden="true"
      className={cn(
        "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
        ICON_STYLES[variant],
        className
      )}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="alert-title"
      className={cn("m-0 text-xs font-semibold text-zinc-950 dark:text-zinc-50", className)}
      {...props}
    />
  );
}

function AlertDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="alert-description"
      className={cn("m-0 mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-400", className)}
      {...props}
    />
  );
}

function AlertAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn("ml-auto flex shrink-0 items-center gap-1.5", className)}
      {...props}
    />
  );
}

export { Alert, AlertAction, AlertDescription, AlertIcon, AlertTitle };
