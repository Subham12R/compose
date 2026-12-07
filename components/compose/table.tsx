import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Table: semantic tabular grid with crisp row states and dark mode support.
 */

function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div data-slot="table-wrapper" className="bevel-frame-outer w-full rounded-[12px] p-1">
      <div className="bevel-frame-inner overflow-x-auto rounded-[8px]">
        <table
          data-slot="table"
          className={cn("w-full border-collapse text-left text-[11px]", className)}
          {...props}
        />
      </div>
    </div>
  );
}

function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("bevel-well font-medium text-zinc-500 dark:text-zinc-400", className)}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("divide-y divide-black/[0.06] dark:divide-white/[0.08]", className)}
      {...props}
    />
  );
}

function TableRow({
  selected = false,
  className,
  ...props
}: ComponentProps<"tr"> & { selected?: boolean }) {
  return (
    <tr
      data-slot="table-row"
      data-selected={selected ? "" : undefined}
      className={cn(
        "transition-colors duration-150 motion-reduce:transition-none",
        selected
          ? "bg-black/[0.045] dark:bg-white/[0.06]"
          : "hover:bg-black/[0.025] dark:hover:bg-white/[0.03]",
        className
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      scope="col"
      className={cn("px-3 py-1.5 font-medium text-zinc-500 dark:text-zinc-400", className)}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn("px-3 py-1.5 align-middle text-zinc-800 dark:text-zinc-200", className)}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("px-3 py-2 text-left text-[10.5px] text-zinc-500 dark:text-zinc-400", className)}
      {...props}
    />
  );
}

export { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow };
