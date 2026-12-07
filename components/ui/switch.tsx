"use client";

export function Switch({
  checked,
  onCheckedChange,
  label = "Toggle option",
  "aria-label": ariaLabel,
}: {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  label?: string;
  "aria-label"?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel ?? label}
      onClick={() => onCheckedChange(!checked)}
      className={`bevel-well relative flex h-7 w-12 cursor-pointer items-center rounded-full p-1 transition-colors duration-200 ${
        checked ? "!bg-zinc-900 dark:!bg-zinc-100" : ""
      }`}
    >
      <span
        className={`bevel-btn block h-5 w-5 rounded-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export { SwitchDemo } from "@/components/showcase/explore-demos";
