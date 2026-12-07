"use client";

import type { ComponentProps } from "react";
import {
  Carousel,
  CarouselContent as CarouselContentPart,
  CarouselIndicator as CarouselIndicatorPart,
  CarouselIndicatorGroup as CarouselIndicatorGroupPart,
  CarouselItem as CarouselItemPart,
  CarouselNext as CarouselNextPart,
  CarouselPrevious as CarouselPreviousPart,
  CarouselViewport as CarouselViewportPart,
} from "@ui-sdk/react/carousel";
import { styledPart } from "@/lib/styled-part";

/**
 * ComposeUI Carousel: snapping slides with swipe, drag, arrow keys and a
 * stretching pill indicator. Pass `loop`, `slidesPerPage` or `autoplay`.
 */

const CarouselViewport = styledPart(
  CarouselViewportPart,
  "bevel-surface min-w-0 flex-1 overflow-hidden rounded-[10px]",
  "CarouselViewport"
);
const CarouselContent = styledPart(CarouselContentPart, "flex", "CarouselContent");
const CarouselItem = styledPart(
  CarouselItemPart,
  "flex h-20 min-w-0 shrink-0 grow-0 basis-full flex-col items-center justify-center px-3 text-center",
  "CarouselItem"
);

const STEP =
  "bevel-btn group/step flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 p-0 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/20 data-disabled:cursor-not-allowed data-disabled:opacity-40 dark:focus-visible:ring-white/25";

function Arrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`h-3 w-3 transition-transform duration-200 ${dir === "left" ? "group-hover/step:-translate-x-0.5" : "group-hover/step:translate-x-0.5"}`}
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

const PreviousBase = styledPart(CarouselPreviousPart, STEP, "CarouselPrevious");
const NextBase = styledPart(CarouselNextPart, STEP, "CarouselNext");

function CarouselPrevious(props: ComponentProps<typeof PreviousBase>) {
  return (
    <PreviousBase aria-label="Previous slide" {...props}>
      {props.children ?? <Arrow dir="left" />}
    </PreviousBase>
  );
}

function CarouselNext(props: ComponentProps<typeof NextBase>) {
  return (
    <NextBase aria-label="Next slide" {...props}>
      {props.children ?? <Arrow dir="right" />}
    </NextBase>
  );
}

const CarouselIndicatorGroup = styledPart(CarouselIndicatorGroupPart, "flex items-center gap-1.5", "CarouselIndicatorGroup");
const CarouselIndicator = styledPart(
  CarouselIndicatorPart,
  "h-1.5 w-1.5 cursor-pointer rounded-full border-0 bg-zinc-300 p-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none hover:bg-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-900/20 data-selected:w-5 data-selected:bg-(--comp-solid) dark:bg-zinc-700 dark:hover:bg-zinc-500",
  "CarouselIndicator"
);

export {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
};
