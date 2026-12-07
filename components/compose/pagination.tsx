"use client";

import {
  Pagination as PaginationPart,
  PaginationEllipsis as PaginationEllipsisPart,
  PaginationItem,
  PaginationLink as PaginationLinkPart,
  PaginationList as PaginationListPart,
  PaginationNext as PaginationNextPart,
  PaginationPrevious as PaginationPreviousPart,
} from "@ui-sdk/react/pagination";
import { cn } from "@/lib/utils";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Pagination: page buttons with the current page raised.
 * Works with buttons (`onPageChange`) or links (`getHref`), so it fits any router.
 */

const Pagination = styledPart(PaginationPart, "inline-flex", "Pagination");
const PaginationList = styledPart(PaginationListPart, "m-0 flex list-none items-center gap-1.5 p-0", "PaginationList");

const STEP =
  "bevel-btn group/pg flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] border-0 p-0 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 aria-disabled:cursor-not-allowed aria-disabled:opacity-45 data-disabled:cursor-not-allowed data-disabled:opacity-45 dark:focus-visible:ring-white/25";

function PaginationLink({
  className,
  ...props
}: Omit<React.ComponentProps<typeof PaginationLinkPart>, "className"> & { className?: string }) {
  return (
    <PaginationLinkPart
      className={(state: { current: boolean }) =>
        cn(
          state.current ? "bevel-btn-primary micro-pop" : "bevel-btn",
          "flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-[8px] border-0 px-1.5 font-mono text-[11px] font-medium no-underline outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 dark:focus-visible:ring-white/25",
          className
        )
      }
      {...props}
    />
  );
}

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`h-3 w-3 transition-transform duration-150 ${dir === "left" ? "group-hover/pg:-translate-x-0.5" : "group-hover/pg:translate-x-0.5"}`}
    >
      <path
        d={dir === "left" ? "M13 8H3m4-4L3 8l4 4" : "M3 8h10M9 4l4 4-4 4"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const PreviousBase = styledPart(PaginationPreviousPart, STEP, "PaginationPrevious");
const NextBase = styledPart(PaginationNextPart, STEP, "PaginationNext");

function PaginationPrevious(props: React.ComponentProps<typeof PreviousBase>) {
  return (
    <PreviousBase aria-label="Previous page" {...props}>
      {props.children ?? <Arrow dir="left" />}
    </PreviousBase>
  );
}

function PaginationNext(props: React.ComponentProps<typeof NextBase>) {
  return (
    <NextBase aria-label="Next page" {...props}>
      {props.children ?? <Arrow dir="right" />}
    </NextBase>
  );
}

const PaginationEllipsis = styledPart(
  PaginationEllipsisPart,
  "flex h-7 w-5 items-end justify-center pb-1.5 font-mono text-[11px] text-zinc-400",
  "PaginationEllipsis"
);

export {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
};
