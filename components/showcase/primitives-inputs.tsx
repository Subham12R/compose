"use client";

import { useRef, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronDownIcon,
} from "@/components/ui/icons";

/* 1. Button Group */
export function ButtonGroupDemo() {
  const [selected, setSelected] = useState("Merge");
  const actions = ["Split", "Merge", "Archive"] as const;

  return (
    <div className="bevel-well inline-flex rounded-[10px] p-1">
      {actions.map((act) => {
        const active = selected === act;
        return (
          <button
            key={act}
            type="button"
            onClick={() => setSelected(act)}
            className={`cursor-pointer rounded-[7px] px-3 py-1.5 text-xs font-medium transition-all ${
              active
                ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {act}
          </button>
        );
      })}
    </div>
  );
}

/* 2. Calendar */
export function CalendarDemo() {
  const [day, setDay] = useState(4);
  const days = Array.from({ length: 14 }, (_, i) => i + 1);

  return (
    <div className="bevel-frame-outer w-full max-w-[260px] rounded-[12px] p-1">
      <div className="bevel-frame-inner rounded-[8px] p-3">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          <span>December 2026</span>
          <span className="font-mono text-[10px] text-zinc-400">Dec {day}</span>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {days.map((d) => {
            const active = day === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setDay(d)}
                className={`cursor-pointer rounded-md py-1 font-mono text-[11px] transition-all ${
                  active
                    ? "bevel-btn-primary"
                    : "text-zinc-600 hover:bg-black/[0.05] dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* 3. Checkbox */
export function CheckboxDemo() {
  const [checked, setChecked] = useState(true);

  return (
    <button
      type="button"
      onClick={() => setChecked((c) => !c)}
      className="bevel-surface flex cursor-pointer items-center gap-2.5 rounded-[10px] px-3.5 py-2 text-xs text-zinc-800 dark:text-zinc-200"
    >
      <span
        className={`flex h-4 w-4 items-center justify-center rounded-[5px] transition-all ${
          checked ? "bevel-btn-primary" : "bevel-well"
        }`}
      >
        {checked && (
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3">
            <path
              d="M3.5 8.5 6.5 11.5 12.5 5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
      <span className={checked ? "font-medium" : "text-zinc-500"}>
        Accept design terms
      </span>
    </button>
  );
}

/* 4. Combobox */
const FRAMEWORKS = ["Next.js", "Remix", "Astro", "Vite"] as const;

export function ComboboxDemo() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [value, setValue] = useState<string>("Next.js");

  const filtered = FRAMEWORKS.filter((f) =>
    f.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="relative w-full max-w-[230px]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="bevel-btn flex w-full cursor-pointer items-center justify-between rounded-[9px] px-3 py-1.5 text-xs font-medium"
      >
        <span>{value}</span>
        <ChevronDownIcon className="h-3 w-3 opacity-60" />
      </button>

      {open && (
        <div className="bevel-frame-outer ai-fade-up mt-1.5 rounded-[10px] p-1">
          <div className="bevel-frame-inner space-y-1 rounded-[7px] p-1.5">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter..."
              className="bevel-well w-full rounded-md px-2 py-1 text-[11px] focus:outline-none"
            />
            {filtered.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setValue(item);
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left text-[11px] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
              >
                <span>{item}</span>
                {value === item && <span className="font-mono text-[10px]">✓</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* 5. Date Picker */
export function DatePickerDemo() {
  const [open, setOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState(12);

  return (
    <div className="w-full max-w-[230px]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="bevel-btn flex w-full cursor-pointer items-center justify-between rounded-[9px] px-3 py-1.5 text-xs font-medium"
      >
        <span>Dec {selectedDay}, 2026</span>
        <ChevronDownIcon className="h-3 w-3 opacity-60" />
      </button>

      {open && (
        <div className="bevel-frame-outer ai-fade-up mt-1.5 rounded-[10px] p-1">
          <div className="bevel-frame-inner grid grid-cols-7 gap-1 rounded-[7px] p-2 text-center">
            {[10, 11, 12, 13, 14, 15, 16].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setSelectedDay(d);
                  setOpen(false);
                }}
                className={`cursor-pointer rounded py-1 font-mono text-[10px] ${
                  selectedDay === d ? "bevel-btn-primary" : "hover:bg-black/[0.05]"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* 6. Field */
export function FieldDemo() {
  const [username, setUsername] = useState("subham");
  const isValid = username.trim().length >= 3;

  return (
    <div className="w-full max-w-[250px] space-y-1.5 text-left">
      <label className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
        Username
      </label>
      <input
        type="text"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className="bevel-surface w-full rounded-[9px] px-3 py-1.5 text-xs focus:outline-none"
      />
      <p
        className={`text-[10px] ${
          isValid
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-rose-600 dark:text-rose-400"
        }`}
      >
        {isValid ? "Handle available" : "Minimum 3 characters"}
      </p>
    </div>
  );
}

/* 7. Input Group */
export function InputGroupDemo() {
  const [domain, setDomain] = useState("composeui");

  return (
    <div className="bevel-surface flex w-full max-w-[270px] items-center overflow-hidden rounded-[10px]">
      <span className="bevel-well px-2.5 py-1.5 font-mono text-[11px] text-zinc-500">
        https://
      </span>
      <input
        type="text"
        value={domain}
        onChange={(e) => setDomain(e.target.value)}
        aria-label="Domain input"
        className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-xs focus:outline-none"
      />
      <span className="px-2.5 font-mono text-[11px] text-zinc-400">.dev</span>
    </div>
  );
}

/* 8. Input OTP */
export function InputOtpDemo() {
  const [digits, setDigits] = useState(["4", "8", "2", "", "", ""]);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  function updateDigit(idx: number, val: string) {
    const clean = val.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-1.5">
        {digits.map((d, idx) => (
          <input
            key={idx}
            ref={(el) => {
              inputsRef.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            value={d}
            onChange={(e) => updateDigit(idx, e.target.value)}
            aria-label={`Digit ${idx + 1}`}
            className="bevel-well h-9 w-8 rounded-[8px] text-center font-mono text-xs font-semibold text-zinc-950 focus:outline-none dark:text-zinc-50"
          />
        ))}
      </div>
      <span className="font-mono text-[10px] text-zinc-500">
        {digits.every(Boolean) ? "Code verified" : "Enter 6-digit code"}
      </span>
    </div>
  );
}

/* 9. Native Select */
export function NativeSelectDemo() {
  const [val, setVal] = useState("monochrome");

  return (
    <div className="relative w-full max-w-[220px]">
      <select
        value={val}
        onChange={(e) => setVal(e.target.value)}
        aria-label="Select theme preset"
        className="bevel-btn w-full appearance-none rounded-[9px] px-3 py-1.5 pr-8 text-xs font-medium focus:outline-none"
      >
        <option value="monochrome">Monochrome Zinc</option>
        <option value="obsidian">Obsidian Dark</option>
        <option value="alabaster">Alabaster Light</option>
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3 w-3 -translate-y-1/2 opacity-60" />
    </div>
  );
}

/* 10. Radio Group */
const PLANS = ["Starter", "Pro", "Enterprise"] as const;

export function RadioGroupDemo() {
  const [selected, setSelected] = useState<string>("Pro");

  return (
    <div role="radiogroup" aria-label="Plan tier" className="w-full max-w-[230px] space-y-1.5">
      {PLANS.map((plan) => {
        const active = selected === plan;
        return (
          <button
            key={plan}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setSelected(plan)}
            className="bevel-surface flex w-full cursor-pointer items-center gap-2.5 rounded-[9px] px-3 py-1.5 text-xs"
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                active ? "border-zinc-900 dark:border-zinc-100" : "border-zinc-400"
              }`}
            >
              {active && (
                <span className="micro-pop h-2 w-2 rounded-full bg-zinc-900 dark:bg-zinc-100" />
              )}
            </span>
            <span className={active ? "font-medium" : "text-zinc-500"}>{plan}</span>
          </button>
        );
      })}
    </div>
  );
}

/* 11. Select */
const RUNTIMES = ["Edge Runtime", "Node 24 LTS", "Bun 1.2"] as const;

export function SelectDemo() {
  const [open, setOpen] = useState(false);
  const [runtime, setRuntime] = useState<string>(RUNTIMES[0]);

  return (
    <div className="relative w-full max-w-[220px]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="bevel-btn flex w-full cursor-pointer items-center justify-between rounded-[9px] px-3 py-1.5 text-xs font-medium"
      >
        <span>{runtime}</span>
        <ChevronDownIcon
          className={`h-3 w-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="bevel-frame-outer ai-fade-up mt-1.5 rounded-[10px] p-1">
          <div className="bevel-frame-inner space-y-0.5 rounded-[7px] p-1">
            {RUNTIMES.map((rt) => (
              <button
                key={rt}
                type="button"
                onClick={() => {
                  setRuntime(rt);
                  setOpen(false);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1 text-left text-[11px] hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
              >
                <span>{rt}</span>
                {runtime === rt && <span className="font-mono text-[10px]">✓</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* 12. Textarea */
export function TextareaDemo() {
  const [note, setNote] = useState("Concentric 12px outer frame with 8px inner bevel.");

  return (
    <div className="w-full max-w-[270px] space-y-1.5">
      <textarea
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        aria-label="Design notes"
        className="bevel-surface w-full resize-none rounded-[10px] p-2.5 text-xs text-zinc-900 focus:outline-none dark:text-zinc-100"
      />
      <div className="flex justify-between font-mono text-[10px] text-zinc-500">
        <span>{note.length} chars</span>
        <button
          type="button"
          onClick={() => setNote("")}
          className="cursor-pointer hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          Clear
        </button>
      </div>
    </div>
  );
}

/* 13. Toggle */
export function ToggleDemo() {
  const [pressed, setPressed] = useState(true);

  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => setPressed((p) => !p)}
      className={`cursor-pointer rounded-[9px] px-3.5 py-1.5 text-xs font-medium transition-all ${
        pressed ? "bevel-btn-primary" : "bevel-btn text-zinc-600 dark:text-zinc-300"
      }`}
    >
      {pressed ? "Pinned" : "Pin token"}
    </button>
  );
}

/* 14. Toggle Group */
export function ToggleGroupDemo() {
  const [activeFormats, setActiveFormats] = useState<string[]>(["B", "Code"]);
  const opts = ["B", "I", "U", "Code"] as const;

  function toggle(opt: string) {
    setActiveFormats((prev) =>
      prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt]
    );
  }

  return (
    <div className="bevel-well inline-flex gap-1 rounded-[10px] p-1">
      {opts.map((opt) => {
        const active = activeFormats.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(opt)}
            className={`cursor-pointer rounded-[7px] px-2.5 py-1 font-mono text-[11px] font-medium transition-all ${
              active
                ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

/* 15. Pagination */
export function PaginationDemo() {
  const [page, setPage] = useState(2);

  return (
    <nav aria-label="Pagination" className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setPage((p) => Math.max(1, p - 1))}
        aria-label="Previous page"
        className="bevel-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px]"
      >
        <ArrowLeftIcon className="h-3 w-3" />
      </button>
      {[1, 2, 3, 4].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => setPage(n)}
          className={`h-7 w-7 cursor-pointer rounded-[8px] font-mono text-[11px] font-medium ${
            page === n ? "bevel-btn-primary" : "bevel-btn"
          }`}
        >
          {n}
        </button>
      ))}
      <button
        type="button"
        onClick={() => setPage((p) => Math.min(4, p + 1))}
        aria-label="Next page"
        className="bevel-btn flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px]"
      >
        <ArrowRightIcon className="h-3 w-3" />
      </button>
    </nav>
  );
}

/* 16. Chart Primitive */
const MINI_BARS = [
  { label: "Jan", value: 42, color: "var(--chart-1)" },
  { label: "Feb", value: 68, color: "var(--chart-2)" },
  { label: "Mar", value: 54, color: "var(--chart-3)" },
  { label: "Apr", value: 86, color: "var(--chart-4)" },
  { label: "May", value: 62, color: "var(--chart-5)" },
] as const;

export function ChartPrimitiveDemo() {
  const [selected, setSelected] = useState(3);

  return (
    <div className="w-full max-w-[260px] rounded-[12px] border border-black/[0.06] bg-white/95 p-3.5 dark:border-white/[0.08] dark:bg-zinc-900/80">
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
          Throughput
        </span>
        <span className="font-mono text-[11px] font-medium tabular-nums">
          {MINI_BARS[selected].value}k req
        </span>
      </div>
      <div className="flex h-20 items-end gap-2">
        {MINI_BARS.map((bar, idx) => (
          <button
            key={bar.label}
            type="button"
            onClick={() => setSelected(idx)}
            className="flex flex-1 cursor-pointer flex-col items-center gap-1"
          >
            <span
              className={`w-full rounded-[5px] transition-opacity ${
                idx === selected ? "opacity-100" : "opacity-35 hover:opacity-65"
              }`}
              style={{
                height: `${Math.round((bar.value / 86) * 56)}px`,
                background: bar.color,
              }}
            />
            <span className="font-mono text-[9px] text-zinc-500">{bar.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
