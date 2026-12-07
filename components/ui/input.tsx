"use client";

export function CommandInput({
  value,
  onChange,
  placeholder = "Search primitives...",
  shortcut = "⌘K",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  shortcut?: string;
}) {
  return (
    <div className="bevel-surface flex w-full items-center gap-2 rounded-[10px] px-2.5 py-1.5">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          className="cursor-pointer font-mono text-[10px] text-zinc-500"
        >
          clear
        </button>
      ) : (
        <kbd className="bevel-btn shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px]">
          {shortcut}
        </kbd>
      )}
    </div>
  );
}

export { InputDemo } from "@/components/showcase/explore-demos";
