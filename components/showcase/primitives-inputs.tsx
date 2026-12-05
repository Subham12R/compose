"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
} from "@/components/ui/icons";
import ThemeToggleControl from "@/components/ui/theme-toggle";
import WheelScrollArea from "@/components/ui/wheel-scroll-area";

/* 1. Button Group */
export function ButtonGroupDemo() {
  const [selected, setSelected] = useState<"Split" | "Merge" | "Archive">("Merge");
  const actions = ["Split", "Merge", "Archive"] as const;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const sync = () => {
      const btn = btnRefs.current[selected];
      const pill = pillRef.current;
      if (!btn || !pill) return;
      pill.style.width = `${btn.offsetWidth}px`;
      pill.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;
    };
    sync();
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(sync);
    ro.observe(container);
    return () => ro.disconnect();
  }, [selected]);

  return (
    <div
      ref={containerRef}
      className="bevel-well relative inline-flex items-center rounded-[10px] p-1"
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        className="bevel-tab-thumb pointer-events-none absolute top-1 bottom-1 left-0 z-0 rounded-[7px] transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      />
      {actions.map((act) => {
        const active = selected === act;
        return (
          <button
            key={act}
            ref={(el) => {
              btnRefs.current[act] = el;
            }}
            type="button"
            onClick={() => setSelected(act)}
            className={`relative z-10 cursor-pointer rounded-[7px] px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
              active
                ? "text-zinc-950 dark:text-zinc-50"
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
const MONTHS = ["November 2026", "December 2026", "January 2027"] as const;
const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"] as const;

export function CalendarDemo() {
  const [monthIdx, setMonthIdx] = useState(1);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [day, setDay] = useState(4);
  const days = Array.from({ length: 14 }, (_, i) => i + 1);

  return (
    <div className="bevel-frame-outer w-full max-w-[260px] rounded-[12px] p-1">
      <div className="bevel-frame-inner rounded-[8px] p-3">
        <div className="mb-2 flex items-center justify-between gap-1">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => {
              setDir("prev");
              setMonthIdx((i) => (i - 1 + MONTHS.length) % MONTHS.length);
            }}
            className="bevel-btn flex h-5 w-5 cursor-pointer items-center justify-center rounded-md text-zinc-600 dark:text-zinc-300"
          >
            <ArrowLeftIcon className="h-2.5 w-2.5" />
          </button>
          <span
            key={monthIdx}
            className={`text-xs font-semibold text-zinc-900 dark:text-zinc-100 ${
              dir === "next" ? "motion-slide-left" : "motion-slide-right"
            }`}
          >
            {MONTHS[monthIdx]}
          </span>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => {
              setDir("next");
              setMonthIdx((i) => (i + 1) % MONTHS.length);
            }}
            className="bevel-btn flex h-5 w-5 cursor-pointer items-center justify-center rounded-md text-zinc-600 dark:text-zinc-300"
          >
            <ArrowRightIcon className="h-2.5 w-2.5" />
          </button>
        </div>

        <div className="mb-1 grid grid-cols-7 text-center font-mono text-[9px] text-zinc-400 dark:text-zinc-500">
          {WEEKDAYS.map((w, i) => (
            <span key={`${w}-${i}`}>{w}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {days.map((d) => {
            const active = day === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => setDay(d)}
                className={`cursor-pointer rounded-md py-1 font-mono text-[11px] transition-all duration-150 ${
                  active
                    ? "bevel-btn-primary micro-pop"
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
      className="bevel-surface flex cursor-pointer items-center gap-2.5 rounded-[10px] px-3.5 py-2 text-xs text-zinc-800 transition-transform duration-150 active:scale-[0.98] dark:text-zinc-200"
    >
      <span
        className={`flex h-4 w-4 items-center justify-center rounded-[5px] transition-all duration-200 ${
          checked ? "bevel-btn-primary scale-100" : "bevel-well scale-95"
        }`}
      >
        {checked && <CheckIcon className="h-3 w-3" drawn />}
      </span>
      <span
        className={`transition-colors duration-200 ${
          checked ? "font-medium" : "text-zinc-500 dark:text-zinc-400"
        }`}
      >
        Accept design terms
      </span>
    </button>
  );
}

/* 4. Combobox */
const FRAMEWORKS = [
  "Next.js",
  "Remix",
  "Astro",
  "Vite",
  "SvelteKit",
  "Nuxt",
  "SolidStart",
] as const;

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
        <span key={value} className="micro-pop">
          {value}
        </span>
        <ChevronDownIcon
          className={`h-3 w-3 opacity-60 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="bevel-frame-outer motion-pop-in relative z-30 mt-1.5 rounded-[10px] p-1">
          <div className="bevel-menu-panel space-y-1.5 rounded-[7px] p-1.5">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter framework..."
              className="bevel-well w-full rounded-md px-2 py-1 text-[11px] focus:outline-none"
            />
            <WheelScrollArea
              wheel3d
              viewportClassName="max-h-28 space-y-0.5 py-1.5"
            >
              {filtered.length > 0 ? (
                filtered.map((item) => {
                  const active = value === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setValue(item);
                        setOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left text-[11px] transition-[transform,opacity,filter,background-color] duration-150 ${
                        active
                          ? "bg-black/[0.06] font-medium text-zinc-950 dark:bg-white/[0.1] dark:text-zinc-50"
                          : "text-zinc-700 hover:bg-black/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                      }`}
                    >
                      <span>{item}</span>
                      {active && <CheckIcon className="h-3 w-3" drawn />}
                    </button>
                  );
                })
              ) : (
                <p className="py-2 text-center font-mono text-[10px] text-zinc-400">
                  No matches
                </p>
              )}
            </WheelScrollArea>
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
        <span className="flex items-center gap-1.5">
          <CalendarIcon className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
          <span key={selectedDay} className="micro-pop">
            Dec {selectedDay}, 2026
          </span>
        </span>
        <ChevronDownIcon
          className={`h-3 w-3 opacity-60 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="bevel-frame-outer motion-pop-in relative z-30 mt-1.5 rounded-[10px] p-1">
          <div className="bevel-menu-panel space-y-2 rounded-[7px] p-2">
            <div className="grid grid-cols-7 text-center font-mono text-[9px] text-zinc-400">
              {WEEKDAYS.map((w, i) => (
                <span key={`${w}-${i}`}>{w}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center">
              {Array.from({ length: 14 }, (_, i) => i + 4).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setSelectedDay(d);
                    setOpen(false);
                  }}
                  className={`cursor-pointer rounded py-1 font-mono text-[10px] transition-all duration-150 ${
                    selectedDay === d
                      ? "bevel-btn-primary micro-pop"
                      : "text-zinc-700 hover:bg-black/[0.05] dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-black/[0.06] pt-1.5 dark:border-white/[0.08]">
              <span className="font-mono text-[9px] text-zinc-400">Quick</span>
              <button
                type="button"
                onClick={() => {
                  setSelectedDay(4);
                  setOpen(false);
                }}
                className="cursor-pointer rounded px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 hover:bg-black/[0.05] hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/[0.06]"
              >
                Today (Dec 4)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* 6. Range Picker (NEW) */
const RANGE_PRESETS = [
  { label: "3d", start: 4, end: 6 },
  { label: "7d", start: 4, end: 11 },
  { label: "14d", start: 4, end: 17 },
] as const;

export function RangePickerDemo() {
  const [open, setOpen] = useState(true);
  const [startDay, setStartDay] = useState<number | null>(4);
  const [endDay, setEndDay] = useState<number | null>(11);
  const [hoverDay, setHoverDay] = useState<number | null>(null);

  function handleDayClick(d: number) {
    if (startDay === null || (startDay !== null && endDay !== null)) {
      setStartDay(d);
      setEndDay(null);
      return;
    }
    if (d < startDay) {
      setEndDay(startDay);
      setStartDay(d);
    } else {
      setEndDay(d);
    }
  }

  const effectiveEnd =
    endDay ?? (startDay !== null && hoverDay !== null ? hoverDay : startDay);
  const lo =
    startDay !== null && effectiveEnd !== null
      ? Math.min(startDay, effectiveEnd)
      : null;
  const hi =
    startDay !== null && effectiveEnd !== null
      ? Math.max(startDay, effectiveEnd)
      : null;
  const spanDays =
    startDay !== null && endDay !== null ? Math.abs(endDay - startDay) + 1 : 0;

  return (
    <div className="w-full max-w-[270px]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="bevel-btn flex w-full cursor-pointer items-center justify-between gap-2 rounded-[9px] px-3 py-1.5 text-xs font-medium"
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
          <span key={`${startDay}-${endDay}`} className="micro-pop truncate">
            {startDay !== null && endDay !== null
              ? `Dec ${startDay} – Dec ${endDay}`
              : startDay !== null
                ? `Dec ${startDay} – ...`
                : "Select range"}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {spanDays > 0 && (
            <span className="bevel-pill rounded-full px-1.5 py-0.5 font-mono text-[9px] text-zinc-600 tabular-nums dark:text-zinc-300">
              {spanDays}d
            </span>
          )}
          <ChevronDownIcon
            className={`h-3 w-3 opacity-60 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      {open && (
        <div className="bevel-frame-outer motion-pop-in relative z-30 mt-1.5 rounded-[12px] p-1">
          <div className="bevel-menu-panel space-y-2 rounded-[8px] p-2.5">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100">
                December 2026
              </span>
              <div className="flex items-center gap-1">
                {RANGE_PRESETS.map((preset) => {
                  const active =
                    startDay === preset.start && endDay === preset.end;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setStartDay(preset.start);
                        setEndDay(preset.end);
                      }}
                      className={`cursor-pointer rounded-full px-2 py-0.5 font-mono text-[9px] transition-all duration-150 ${
                        active ? "bevel-btn-primary" : "bevel-pill text-zinc-600 dark:text-zinc-300"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-7 text-center font-mono text-[9px] text-zinc-400">
              {WEEKDAYS.map((w, i) => (
                <span key={`${w}-${i}`}>{w}</span>
              ))}
            </div>

            <div
              onMouseLeave={() => setHoverDay(null)}
              className="grid grid-cols-7 gap-y-1 text-center"
            >
              {Array.from({ length: 21 }, (_, i) => i + 1).map((d) => {
                const isStart = lo !== null && d === lo;
                const isEnd = hi !== null && d === hi;
                const isEdge = isStart || isEnd;
                const inRange =
                  lo !== null && hi !== null && d > lo && d < hi;
                const col = (d - 1) % 7;

                return (
                  <button
                    key={d}
                    type="button"
                    onMouseEnter={() => {
                      if (startDay !== null && endDay === null) {
                        setHoverDay(d);
                      }
                    }}
                    onClick={() => handleDayClick(d)}
                    style={
                      inRange
                        ? {
                            background:
                              "color-mix(in srgb, var(--comp-solid) 14%, transparent)",
                          }
                        : undefined
                    }
                    className={`relative flex h-6 cursor-pointer items-center justify-center font-mono text-[10px] transition-colors duration-150 ${
                      inRange
                        ? `text-zinc-950 dark:text-zinc-50 ${
                            col === 0 ? "rounded-l-md" : ""
                          } ${col === 6 ? "rounded-r-md" : ""}`
                        : ""
                    } ${
                      isEdge
                        ? `bevel-btn-primary micro-pop rounded-[6px]`
                        : !inRange
                          ? "rounded-[6px] text-zinc-700 hover:bg-black/[0.05] dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                          : ""
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-black/[0.06] pt-2 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => {
                  setStartDay(null);
                  setEndDay(null);
                }}
                className="cursor-pointer font-mono text-[10px] text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="bevel-btn-primary cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-medium"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* 7. Field */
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
        className="bevel-surface w-full rounded-[9px] px-3 py-1.5 text-xs transition-shadow duration-200 focus:ring-2 focus:ring-zinc-900/15 focus:outline-none dark:focus:ring-white/20"
      />
      <p
        key={isValid ? "valid" : "invalid"}
        className={`micro-pop flex items-center gap-1.5 text-[10px] ${
          isValid
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-rose-600 dark:text-rose-400"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            isValid ? "bg-emerald-500" : "bg-rose-500"
          }`}
        />
        <span>{isValid ? "Handle available" : "Minimum 3 characters"}</span>
      </p>
    </div>
  );
}

/* 8. Input Group */
export function InputGroupDemo() {
  const [domain, setDomain] = useState("composeui");
  const [copied, setCopied] = useState(false);

  function copyUrl() {
    navigator.clipboard?.writeText(`https://${domain}.dev`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div className="bevel-surface flex w-full max-w-[270px] items-center overflow-hidden rounded-[10px] transition-shadow duration-200 focus-within:ring-2 focus-within:ring-zinc-900/15 dark:focus-within:ring-white/20">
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
      <button
        type="button"
        onClick={copyUrl}
        className="cursor-pointer px-2.5 py-1.5 font-mono text-[11px] text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        {copied ? (
          <CheckIcon className="h-3 w-3 text-emerald-500" drawn />
        ) : (
          ".dev"
        )}
      </button>
    </div>
  );
}

/* 9. Input OTP */
export function InputOtpDemo() {
  const [digits, setDigits] = useState(["4", "8", "2", "", "", ""]);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  function updateDigit(idx: number, val: string) {
    const clean = val.replace(/\D/g, "");
    if (clean.length > 1) {
      const next = [...digits];
      clean
        .slice(0, 6)
        .split("")
        .forEach((ch, offset) => {
          if (idx + offset < 6) next[idx + offset] = ch;
        });
      setDigits(next);
      const nextFocus = Math.min(5, idx + clean.length);
      inputsRef.current[nextFocus]?.focus();
      return;
    }

    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  }

  function handleKeyDown(idx: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  }

  const complete = digits.every(Boolean);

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
            onKeyDown={(e) => handleKeyDown(idx, e)}
            aria-label={`Digit ${idx + 1}`}
            className={`bevel-well h-9 w-8 rounded-[8px] text-center font-mono text-xs font-semibold text-zinc-950 transition-all duration-150 focus:ring-2 focus:ring-zinc-900/20 focus:outline-none dark:text-zinc-50 dark:focus:ring-white/25 ${
              d ? "scale-[1.03]" : "scale-100"
            }`}
          />
        ))}
      </div>
      <span
        key={complete ? "verified" : "pending"}
        className={`micro-pop inline-flex items-center gap-1 font-mono text-[10px] ${
          complete
            ? "text-emerald-600 dark:text-emerald-400"
            : "text-zinc-500 dark:text-zinc-400"
        }`}
      >
        {complete && <CheckIcon className="h-3 w-3" drawn />}
        <span>{complete ? "Code verified" : "Enter 6-digit code"}</span>
      </span>
    </div>
  );
}

/* 10. Native Select */
const PRESET_COLORS: Record<string, string> = {
  monochrome: "bg-zinc-500",
  obsidian: "bg-zinc-950 dark:bg-zinc-200",
  alabaster: "bg-zinc-200 border border-black/15",
};

export function NativeSelectDemo() {
  const [val, setVal] = useState("monochrome");

  return (
    <div className="relative w-full max-w-[220px]">
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 left-3 z-10 h-2 w-2 -translate-y-1/2 rounded-full transition-colors duration-200 ${PRESET_COLORS[val]}`}
      />
      <select
        value={val}
        onChange={(e) => setVal(e.target.value)}
        aria-label="Select theme preset"
        className="bevel-btn w-full appearance-none rounded-[9px] py-1.5 pr-8 pl-7 text-xs font-medium focus:outline-none"
      >
        <option value="monochrome">Monochrome Zinc</option>
        <option value="obsidian">Obsidian Dark</option>
        <option value="alabaster">Alabaster Light</option>
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-2.5 h-3 w-3 -translate-y-1/2 opacity-60" />
    </div>
  );
}

/* 11. Radio Group */
const PLANS = [
  { id: "Starter", price: "$0" },
  { id: "Pro", price: "$24" },
  { id: "Enterprise", price: "$99" },
] as const;

export function RadioGroupDemo() {
  const [selected, setSelected] = useState<string>("Pro");

  return (
    <div
      role="radiogroup"
      aria-label="Plan tier"
      className="w-full max-w-[230px] space-y-1.5"
    >
      {PLANS.map((plan) => {
        const active = selected === plan.id;
        return (
          <button
            key={plan.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setSelected(plan.id)}
            className={`bevel-surface flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-[9px] px-3 py-1.5 text-xs transition-all duration-200 ${
              active ? "scale-[1.01]" : "opacity-80 hover:opacity-100"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <span
                style={active ? { borderColor: "var(--comp-solid)" } : undefined}
                className={`flex h-4 w-4 items-center justify-center rounded-full border transition-colors duration-200 ${
                  active ? "" : "border-zinc-400 dark:border-zinc-600"
                }`}
              >
                <span
                  style={{ background: "var(--comp-solid)" }}
                  className={`h-2 w-2 rounded-full transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    active ? "scale-100" : "scale-0"
                  }`}
                />
              </span>
              <span className={active ? "font-medium" : "text-zinc-500"}>
                {plan.id}
              </span>
            </span>
            <span className="font-mono text-[10px] text-zinc-400">
              {plan.price}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* 12. Select */
const RUNTIMES = [
  "Edge Runtime",
  "Node 24 LTS",
  "Bun 1.2",
  "Cloudflare Workers",
  "Deno 2",
  "Vercel Fluid",
] as const;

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
        <span key={runtime} className="micro-pop">
          {runtime}
        </span>
        <ChevronDownIcon
          className={`h-3 w-3 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      {open && (
        <div className="bevel-frame-outer motion-pop-in relative z-30 mt-1.5 rounded-[10px] p-1">
          <div className="bevel-menu-panel rounded-[7px] p-1">
            <WheelScrollArea
              wheel3d
              viewportClassName="max-h-28 space-y-0.5 py-1"
            >
              {RUNTIMES.map((rt) => {
                const active = runtime === rt;
                return (
                  <button
                    key={rt}
                    type="button"
                    onClick={() => {
                      setRuntime(rt);
                      setOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1 text-left text-[11px] transition-[transform,opacity,filter,background-color] duration-150 ${
                      active
                        ? "bg-black/[0.06] font-medium text-zinc-950 dark:bg-white/[0.1] dark:text-zinc-50"
                        : "text-zinc-700 hover:bg-black/[0.04] dark:text-zinc-300 dark:hover:bg-white/[0.06]"
                    }`}
                  >
                    <span>{rt}</span>
                    {active && <CheckIcon className="h-3 w-3" drawn />}
                  </button>
                );
              })}
            </WheelScrollArea>
          </div>
        </div>
      )}
    </div>
  );
}

/* 13. Textarea */
export function TextareaDemo() {
  const [note, setNote] = useState("Concentric 12px outer frame with 8px inner bevel.");
  const pct = Math.min(100, Math.round((note.length / 120) * 100));

  return (
    <div className="w-full max-w-[270px] space-y-1.5">
      <div className="bevel-surface overflow-hidden rounded-[10px] transition-shadow duration-200 focus-within:ring-2 focus-within:ring-zinc-900/15 dark:focus-within:ring-white/20">
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-label="Design notes"
          className="w-full resize-none bg-transparent p-2.5 text-xs text-zinc-900 focus:outline-none dark:text-zinc-100"
        />
        <div className="h-[2px] w-full bg-black/[0.05] dark:bg-white/[0.06]">
          <div
            className="h-full transition-[width,background-color] duration-200"
            style={{ width: `${pct}%`, background: "var(--comp-solid)" }}
          />
        </div>
      </div>
      <div className="flex justify-between font-mono text-[10px] text-zinc-500">
        <span>{note.length} / 120</span>
        <button
          type="button"
          onClick={() =>
            setNote(
              note
                ? ""
                : "Concentric 12px outer frame with 8px inner bevel."
            )
          }
          className="cursor-pointer hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          {note ? "Clear" : "Restore"}
        </button>
      </div>
    </div>
  );
}

/* 14. Toggle */
export function ToggleDemo() {
  const [pressed, setPressed] = useState(true);

  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => setPressed((p) => !p)}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
        pressed ? "bevel-btn-primary" : "bevel-btn text-zinc-600 dark:text-zinc-300"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        className={`h-3.5 w-3.5 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          pressed ? "rotate-0 scale-105" : "-rotate-45 opacity-70"
        }`}
      >
        <path
          d="M9.5 3.25 12.75 6.5l-1.5 1.5-1.5-.25-2.25 2.25.25 1.75-1.25 1.25-2-2L2.5 13l2-2-2-2L3.75 7.75 5.5 8l2.25-2.25-.25-1.5 2-1Z"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </svg>
      <span>{pressed ? "Pinned" : "Pin token"}</span>
    </button>
  );
}

/* 15. Toggle Group */
export function ToggleGroupDemo() {
  const [activeFormats, setActiveFormats] = useState<string[]>(["B", "Code"]);
  const opts = ["B", "I", "U", "Code"] as const;

  function toggle(opt: string) {
    setActiveFormats((prev) =>
      prev.includes(opt) ? prev.filter((item) => item !== opt) : [...prev, opt]
    );
  }

  return (
    <div className="bevel-well relative inline-flex gap-1 rounded-[10px] p-1">
      {opts.map((opt) => {
        const active = activeFormats.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(opt)}
            className={`relative cursor-pointer overflow-hidden rounded-[7px] px-2.5 py-1 font-mono text-[11px] font-medium transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 ${
              active
                ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

/* 16. Pagination */
export function PaginationDemo() {
  const [page, setPage] = useState(2);

  return (
    <nav aria-label="Pagination" className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setPage((p) => Math.max(1, p - 1))}
        disabled={page === 1}
        aria-label="Previous page"
        className="bevel-btn group/pg flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] disabled:cursor-not-allowed disabled:opacity-45"
      >
        <ArrowLeftIcon className="h-3 w-3 transition-transform duration-150 group-hover/pg:-translate-x-0.5" />
      </button>
      {[1, 2, 3, 4].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => setPage(n)}
          className={`h-7 w-7 cursor-pointer rounded-[8px] font-mono text-[11px] font-medium transition-all duration-150 ${
            page === n ? "bevel-btn-primary micro-pop" : "bevel-btn"
          }`}
        >
          {n}
        </button>
      ))}
      <button
        type="button"
        onClick={() => setPage((p) => Math.min(4, p + 1))}
        disabled={page === 4}
        aria-label="Next page"
        className="bevel-btn group/pg flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] disabled:cursor-not-allowed disabled:opacity-45"
      >
        <ArrowRightIcon className="h-3 w-3 transition-transform duration-150 group-hover/pg:translate-x-0.5" />
      </button>
    </nav>
  );
}

/* 17. Chart Primitive */
const MINI_BARS = [
  { label: "Jan", value: 42 },
  { label: "Feb", value: 68 },
  { label: "Mar", value: 54 },
  { label: "Apr", value: 86 },
  { label: "May", value: 62 },
  { label: "Jun", value: 74 },
] as const;
const MINI_MAX = 100;
const CHART_SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

export function ChartPrimitiveDemo() {
  const [selected, setSelected] = useState(3);
  const [hover, setHover] = useState<number | null>(null);
  const focus = hover ?? selected;
  const bar = MINI_BARS[focus];
  const prev = focus > 0 ? MINI_BARS[focus - 1].value : null;
  const delta = prev === null ? null : Math.round(((bar.value - prev) / prev) * 100);
  const total = MINI_BARS.reduce((sum, b) => sum + b.value, 0);

  return (
    <div className="bevel-frame-outer w-full max-w-[270px] rounded-[16px] p-1">
      <div className="bevel-frame-inner rounded-[12px] p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Throughput</p>
            <p className="mt-0.5 flex items-baseline gap-1.5">
              <span key={focus} className="micro-pop text-[20px] font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50">
                {bar.value}k
              </span>
              <span className="text-[10.5px] text-zinc-500">req · {bar.label}</span>
            </p>
          </div>
          {delta !== null && (
            <span
              key={`d${focus}`}
              className={`micro-pop rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                delta >= 0
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "bg-rose-500/10 text-rose-700 dark:text-rose-400"
              }`}
            >
              {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}%
            </span>
          )}
        </div>

        <div className="relative mt-3 h-24" onPointerLeave={() => setHover(null)}>
          {/* grid */}
          {[0, 50, 100].map((g) => (
            <span
              key={g}
              aria-hidden="true"
              className="absolute inset-x-0 border-t border-dashed border-black/[0.07] dark:border-white/[0.08]"
              style={{ bottom: `${g}%` }}
            />
          ))}
          <div className="relative flex h-full items-end gap-1.5">
            {MINI_BARS.map((b, idx) => {
              const on = idx === focus;
              return (
                <button
                  key={b.label}
                  type="button"
                  aria-pressed={idx === selected}
                  aria-label={`${b.label}: ${b.value}k requests`}
                  onClick={() => setSelected(idx)}
                  onPointerEnter={() => setHover(idx)}
                  onFocus={() => setHover(idx)}
                  onBlur={() => setHover(null)}
                  className="group relative flex h-full flex-1 cursor-pointer items-end outline-none"
                >
                  <span
                    className={`chart-bar-rise relative w-full rounded-[6px] ${
                      on
                        ? "bg-gradient-to-b from-zinc-700 to-zinc-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_12px_-6px_rgba(0,0,0,0.5)] dark:from-white dark:to-zinc-300 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_6px_12px_-6px_rgba(0,0,0,0.8)]"
                        : "bevel-btn"
                    }`}
                    style={{
                      height: `${(b.value / MINI_MAX) * 100}%`,
                      animationDelay: `${idx * 55}ms`,
                      transform: `scaleX(${on ? 1 : 0.86})`,
                      transition: `transform 420ms ${CHART_SPRING}, background-color 200ms`,
                    }}
                  >
                    {!on && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[inherit] opacity-60 [background-image:repeating-linear-gradient(135deg,rgba(113,113,122,0.28)_0_1px,transparent_1px_5px)]"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-1.5 flex gap-1.5">
          {MINI_BARS.map((b, idx) => (
            <span
              key={b.label}
              className={`flex-1 text-center font-mono text-[9px] transition-colors ${
                idx === focus ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-400 dark:text-zinc-500"
              }`}
            >
              {b.label}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-black/[0.06] pt-2.5 text-[10.5px] text-zinc-500 dark:border-white/[0.08] dark:text-zinc-400">
          <span>6-month total</span>
          <span className="font-mono text-zinc-900 tabular-nums dark:text-zinc-100">{total}k req</span>
        </div>
      </div>
    </div>
  );
}

/* 18. Theme Toggle (NEW) */
export function ThemeToggleDemo() {
  return (
    <div className="flex flex-col items-center gap-2.5">
      <ThemeToggleControl align="left" />
      <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
        View Transitions API · persisted
      </span>
    </div>
  );
}
