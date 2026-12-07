"use client";

import { Label as LabelPart } from "@ui-sdk/react/label";
import { styledPart } from "@/lib/styled-part";

/** ComposeUI Label: names a control; pressing it focuses or toggles the control. */
const Label = styledPart(
  LabelPart,
  "flex items-center justify-between gap-2 text-xs font-medium text-zinc-800 select-none data-disabled:opacity-50 dark:text-zinc-200",
  "Label"
);

export { Label };
