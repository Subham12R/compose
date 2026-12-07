import type { ComponentProps } from "react";

/**
 * ComposeUI Direction: sets reading direction for everything inside it.
 * ComposeUI components read the computed direction, so arrow keys, menus
 * and sliders flip on their own under `dir="rtl"`.
 */

function Direction({ dir = "ltr", ...props }: ComponentProps<"div"> & { dir?: "ltr" | "rtl" }) {
  return <div data-slot="direction" dir={dir} {...props} />;
}

export { Direction };
