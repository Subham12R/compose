"use client";

import { useState } from "react";
import { CheckIcon } from "@/components/ui/icons";
import ThemeToggleControl from "@/components/ui/theme-toggle";
import { Calendar, CalendarHeader, CalendarMonth } from "@/components/compose/calendar";
import {
  DatePicker,
  DatePickerContent,
  DatePickerField,
  DatePickerFooter,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
} from "@/components/compose/date-picker";
import { RangePicker, type RangePreset } from "@/components/compose/range-picker";
import { ButtonGroup, ButtonGroupItem } from "@/components/compose/button-group";
import { Checkbox } from "@/components/compose/checkbox";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/compose/combobox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/compose/field";
import { Input, InputAddon, InputGroup } from "@/components/compose/input-group";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/compose/input-otp";
import { NativeSelect } from "@/components/compose/native-select";
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@/components/compose/pagination";
import { RadioCard, RadioGroup } from "@/components/compose/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/compose/select";
import { Textarea } from "@/components/compose/textarea";
import { Toggle } from "@/components/compose/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/compose/toggle-group";

/* 1. Button Group */
export function ButtonGroupDemo() {
  return (
    <ButtonGroup defaultValue="Merge" aria-label="Branch action">
      {(["Split", "Merge", "Archive"] as const).map((act) => (
        <ButtonGroupItem key={act} value={act}>
          {act}
        </ButtonGroupItem>
      ))}
    </ButtonGroup>
  );
}

/* 2. Calendar */
export function CalendarDemo() {
  return <Calendar defaultValue="2026-12-04" />;
}

/* 3. Checkbox */
export function CheckboxDemo() {
  const [checked, setChecked] = useState(true);

  return (
    <label className="bevel-surface flex cursor-pointer items-center gap-2.5 rounded-[10px] px-3.5 py-2 text-xs text-zinc-800 transition-transform duration-150 active:scale-[0.98] dark:text-zinc-200">
      <Checkbox checked={checked} onCheckedChange={(next) => setChecked(next === true)} />
      <span
        className={`transition-colors duration-200 ${
          checked ? "font-medium" : "text-zinc-500 dark:text-zinc-400"
        }`}
      >
        Accept design terms
      </span>
    </label>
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
  return (
    <div className="w-full max-w-[230px]">
      <Combobox defaultValue="Next.js">
        <ComboboxInput aria-label="Framework" placeholder="Filter framework..." />
        <ComboboxContent>
          <ComboboxEmpty>No matches</ComboboxEmpty>
          <ComboboxList>
            {FRAMEWORKS.map((item) => (
              <ComboboxItem key={item} value={item} label={item}>
                {item}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

/* 5. Date Picker */
export function DatePickerDemo() {
  return (
    <div className="w-full max-w-[230px]">
      <DatePicker defaultValue="2026-12-12" closeOnSelect>
        <DatePickerField>
          <DatePickerInput aria-label="Due date" />
          <DatePickerTrigger />
        </DatePickerField>
        <DatePickerContent>
          <CalendarHeader />
          <CalendarMonth />
          <DatePickerFooter>
            <span className="font-mono text-[9px] text-zinc-400">Quick</span>
            <DatePickerPreset value="2026-12-04">Dec 4</DatePickerPreset>
          </DatePickerFooter>
        </DatePickerContent>
      </DatePicker>
    </div>
  );
}

/* 6. Range Picker (NEW) */
const RANGE_PRESETS: RangePreset[] = [
  { label: "3d", value: ["2026-12-04", "2026-12-06"] },
  { label: "7d", value: ["2026-12-04", "2026-12-10"] },
  { label: "14d", value: ["2026-12-04", "2026-12-17"] },
];

export function RangePickerDemo() {
  return (
    <div className="w-full max-w-[270px]">
      <RangePicker defaultValue={["2026-12-04", "2026-12-10"]} presets={RANGE_PRESETS} />
    </div>
  );
}

/* 7. Field */
export function FieldDemo() {
  const [username, setUsername] = useState("subham");
  const isValid = username.trim().length >= 3;

  return (
    <Field invalid={!isValid} className="flex w-full max-w-[250px] flex-col gap-1.5 text-left">
      <FieldLabel>Username</FieldLabel>
      <Input value={username} onValueChange={setUsername} autoComplete="username" />
      {isValid ? (
        <FieldDescription className="micro-pop flex items-center gap-1.5 text-emerald-600 before:h-1.5 before:w-1.5 before:rounded-full before:bg-emerald-500 dark:text-emerald-400">
          Handle available
        </FieldDescription>
      ) : (
        <FieldError match className="micro-pop">
          Minimum 3 characters
        </FieldError>
      )}
    </Field>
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
    <InputGroup className="max-w-[270px]">
      <InputAddon>https://</InputAddon>
      <Input value={domain} onValueChange={setDomain} aria-label="Domain" className="px-2" />
      <button
        type="button"
        onClick={copyUrl}
        aria-label="Copy URL"
        className="cursor-pointer px-2.5 py-1.5 font-mono text-[11px] text-zinc-400 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        {copied ? <CheckIcon className="h-3 w-3 text-emerald-500" drawn /> : ".dev"}
      </button>
    </InputGroup>
  );
}

/* 9. Input OTP */
export function InputOtpDemo() {
  const [code, setCode] = useState("482");
  const complete = code.length === 6;

  return (
    <div className="flex flex-col items-center gap-2">
      <InputOTP maxLength={6} value={code} onValueChange={setCode} aria-label="Verification code">
        <InputOTPGroup>
          {[0, 1, 2].map((i) => (
            <InputOTPSlot key={i} index={i} />
          ))}
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          {[3, 4, 5].map((i) => (
            <InputOTPSlot key={i} index={i} />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <span
        key={complete ? "verified" : "pending"}
        className={`micro-pop inline-flex items-center gap-1 font-mono text-[10px] ${
          complete ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-500 dark:text-zinc-400"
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
      <NativeSelect
        value={val}
        onChange={(e) => setVal(e.target.value)}
        aria-label="Theme preset"
        className="pl-7"
      >
        <option value="monochrome">Monochrome Zinc</option>
        <option value="obsidian">Obsidian Dark</option>
        <option value="alabaster">Alabaster Light</option>
      </NativeSelect>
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
  return (
    <RadioGroup defaultValue="Pro" aria-label="Plan tier" className="max-w-[230px]">
      {PLANS.map((plan) => (
        <RadioCard key={plan.id} value={plan.id} hint={plan.price}>
          {plan.id}
        </RadioCard>
      ))}
    </RadioGroup>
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
  return (
    <div className="w-full max-w-[220px]">
      <Select defaultValue={RUNTIMES[0]}>
        <SelectTrigger aria-label="Runtime" />
        <SelectContent>
          {RUNTIMES.map((rt) => (
            <SelectItem key={rt} value={rt}>
              {rt}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/* 13. Textarea */
const NOTE_DEFAULT = "Concentric 12px outer frame with 8px inner bevel.";

export function TextareaDemo() {
  const [note, setNote] = useState(NOTE_DEFAULT);
  const pct = Math.min(100, Math.round((note.length / 120) * 100));

  return (
    <div className="w-full max-w-[270px] space-y-1.5">
      <div className="relative">
        <Textarea
          autoResize
          rows={3}
          maxLength={120}
          value={note}
          onValueChange={setNote}
          aria-label="Design notes"
          className="max-h-28 pb-3.5"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden rounded-b-[10px] bg-black/[0.05] dark:bg-white/[0.06]">
          <div
            className="h-full transition-[width] duration-200"
            style={{ width: `${pct}%`, background: "var(--comp-solid)" }}
          />
        </div>
      </div>
      <div className="flex justify-between font-mono text-[10px] text-zinc-500">
        <span>{note.length} / 120</span>
        <button
          type="button"
          onClick={() => setNote(note ? "" : NOTE_DEFAULT)}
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
    <Toggle pressed={pressed} onPressedChange={setPressed}>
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
    </Toggle>
  );
}

/* 15. Toggle Group */
export function ToggleGroupDemo() {
  return (
    <ToggleGroup multiple defaultValue={["B", "Code"]} aria-label="Text formatting">
      {(["B", "I", "U", "Code"] as const).map((opt) => (
        <ToggleGroupItem key={opt} value={opt}>
          {opt}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/* 16. Pagination */
export function PaginationDemo() {
  return (
    <Pagination aria-label="Pagination" pageCount={4} defaultPage={2}>
      <PaginationList>
        {({ items }) => (
          <>
            <PaginationItem>
              <PaginationPrevious />
            </PaginationItem>
            {items.map((item) => (
              <PaginationItem key={item}>
                {typeof item === "number" ? <PaginationLink page={item} /> : <PaginationEllipsis />}
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext />
            </PaginationItem>
          </>
        )}
      </PaginationList>
    </Pagination>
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
