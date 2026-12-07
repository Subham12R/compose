import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Attachment: compact file chip with icon/dot, filename, size and remove action.
 */

export interface AttachmentProps extends ComponentProps<"span"> {
  name: string;
  size?: string;
  icon?: ReactNode;
  dotClassName?: string;
  onRemove?: () => void;
}

function Attachment({
  name,
  size,
  icon,
  dotClassName = "bg-sky-500",
  onRemove,
  className,
  ...props
}: AttachmentProps) {
  return (
    <span
      data-slot="attachment"
      className={cn(
        "bevel-pill micro-pop inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] motion-reduce:animate-none",
        className
      )}
      {...props}
    >
      {icon ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center text-zinc-500 dark:text-zinc-400">
          {icon}
        </span>
      ) : (
        <span aria-hidden="true" className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dotClassName)} />
      )}
      <span className="font-medium text-zinc-900 dark:text-zinc-100">{name}</span>
      {size && <span className="font-mono text-[10px] text-zinc-400">{size}</span>}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
          className="cursor-pointer font-mono text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          ×
        </button>
      )}
    </span>
  );
}

function AttachmentList({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="attachment-list" className={cn("flex flex-wrap gap-1.5", className)} {...props} />;
}

export { Attachment, AttachmentList };
