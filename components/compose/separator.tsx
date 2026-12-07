"use client";

import { Separator as SeparatorPart } from "@ui-sdk/react/separator";
import { styledPart } from "@/lib/styled-part";

/** ComposeUI Separator: a hairline divider, horizontal or vertical, announced to screen readers unless decorative. */
const Separator = styledPart(
  SeparatorPart,
  "shrink-0 border-0 bg-black/[0.08] data-[orientation=horizontal]:my-2.5 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-3.5 data-[orientation=vertical]:w-px dark:bg-white/[0.08]",
  "Separator"
);

export { Separator };
