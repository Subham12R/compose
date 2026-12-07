"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { ICON_CATEGORIES, ICON_NAMES, ICONS, Icon, type IconAnimate, type IconName, type IconVariant } from "@/components/ui/compose-icons";
import {
  BRAND_CATEGORIES,
  BRAND_NAMES,
  BRANDS,
  BrandIcon,
  type BrandIconVariant,
  type BrandName,
} from "@/components/ui/brand-icons";

type SetId = "icons" | "brands";

const SWATCHES = [
  { id: "ink", label: "Text colour", value: "currentColor", dot: "bg-zinc-900 dark:bg-zinc-100" },
  { id: "terracotta", label: "Terracotta", value: "#ea8a52", dot: "bg-[#ea8a52]" },
  { id: "periwinkle", label: "Periwinkle", value: "#6f85e8", dot: "bg-[#6f85e8]" },
  { id: "emerald", label: "Emerald", value: "#10b981", dot: "bg-[#10b981]" },
  { id: "sky", label: "Sky", value: "#0ea5e9", dot: "bg-[#0ea5e9]" },
  { id: "violet", label: "Violet", value: "#8b5cf6", dot: "bg-[#8b5cf6]" },
  { id: "rose", label: "Rose", value: "#f43f5e", dot: "bg-[#f43f5e]" },
  { id: "amber", label: "Amber", value: "#f59e0b", dot: "bg-[#f59e0b]" },
] as const;

type SwatchId = (typeof SWATCHES)[number]["id"];

type MotionMode = "hover" | "loop" | "off";

const MOTION_MODES: readonly { id: MotionMode; label: string }[] = [
  { id: "hover", label: "Hover" },
  { id: "loop", label: "Loop" },
  { id: "off", label: "Off" },
];

const ICON_STYLE_OPTIONS: readonly { id: IconVariant; label: string }[] = [
  { id: "outline", label: "Outline" },
  { id: "filled", label: "Filled" },
  { id: "tone", label: "Tone" },
  { id: "duotone", label: "Duotone" },
  { id: "crayon", label: "Crayon" },
];

const VARIANTS: readonly { id: BrandIconVariant; label: string }[] = [
  { id: "mono", label: "Mono" },
  { id: "brand", label: "Brand" },
  { id: "tile", label: "Tile" },
];

function matches(query: string, ...fields: string[]) {
  if (!query) return true;
  const hay = fields.join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word));
}

function ControlSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  format: (value: number) => string;
}) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <span className="w-11 shrink-0 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">{label}</span>
      <Slider
        value={value}
        min={min}
        max={max}
        step={step}
        onValueChange={(next) => onChange(Array.isArray(next) ? next[0] : next)}
        className="!flex min-w-0 flex-1 !flex-row items-center"
      >
        <SliderControl className="relative flex flex-1 cursor-pointer touch-none items-center py-2.5">
          <SliderTrack className="relative h-[5px] w-full !rounded-full !border-0 !bg-zinc-200 !p-0 !shadow-[inset_0_1px_1px_rgba(0,0,0,0.08)] dark:!bg-zinc-800">
            <SliderIndicator className="!rounded-full !bg-zinc-900 dark:!bg-zinc-100" />
            <SliderThumb
              aria-label={label}
              className="bevel-btn !h-4 !w-4 !rounded-full !border-0 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-zinc-400 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background"
            />
          </SliderTrack>
        </SliderControl>
      </Slider>
      <span className="w-9 shrink-0 text-right font-mono text-[11px] text-zinc-600 tabular-nums dark:text-zinc-300">
        {format(value)}
      </span>
    </div>
  );
}

function snippetFor(
  set: SetId,
  name: string,
  size: number,
  stroke: number,
  color: string,
  iconVariant: IconVariant,
  variant: BrandIconVariant,
  mode: MotionMode,
) {
  const animateProp = mode === "loop" ? ' animate="loop"' : mode === "off" ? " animate={false}" : "";
  const colorProp = color === "currentColor" ? "" : ` color="${color}"`;
  if (set === "brands") {
    const variantProp = variant === "mono" ? "" : ` variant="${variant}"`;
    return `<BrandIcon name="${name}" size={${size}}${variantProp}${variant === "mono" ? colorProp : ""} />`;
  }
  const styleProp = iconVariant === "outline" ? "" : ` variant="${iconVariant}"`;
  const strokeProp = iconVariant === "outline" || iconVariant === "duotone" || stroke !== 1.5 ? ` strokeWidth={${stroke}}` : "";
  return `<Icon name="${name}"${styleProp} size={${size}}${strokeProp}${colorProp}${animateProp} />`;
}

export interface IconExplorerProps {
  /** Show at most this many tiles and link to the full page. */
  limit?: number;
  /** Where the "view all" link points when limit cuts the list. */
  href?: string;
  defaultSet?: SetId;
}

export function IconExplorer({ limit, href = "/icons", defaultSet = "icons" }: IconExplorerProps) {
  const [set, setSet] = useState<SetId>(defaultSet);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [size, setSize] = useState(24);
  const [stroke, setStroke] = useState(1.5);
  const [swatch, setSwatch] = useState<SwatchId>("ink");
  const [iconVariant, setIconVariant] = useState<IconVariant>("outline");
  const [variant, setVariant] = useState<BrandIconVariant>("brand");
  const [mode, setMode] = useState<MotionMode>("hover");
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const deferredQuery = useDeferredValue(query.trim());

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  const animate: IconAnimate = mode === "off" ? false : mode;
  const color = SWATCHES.find((s) => s.id === swatch)?.value ?? "currentColor";
  const categories = set === "icons" ? ICON_CATEGORIES : BRAND_CATEGORIES;

  const results = useMemo(() => {
    if (set === "icons") {
      return ICON_NAMES.filter((name) => {
        const def = ICONS[name];
        return (category === "All" || def.category === category) && matches(deferredQuery, name, def.tags, def.category);
      });
    }
    return BRAND_NAMES.filter((name) => {
      const brand = BRANDS[name];
      return (category === "All" || brand.category === category) && matches(deferredQuery, name, brand.title, brand.category);
    });
  }, [set, category, deferredQuery]);

  const visible = limit ? results.slice(0, limit) : results;
  const hidden = results.length - visible.length;
  const total = set === "icons" ? ICON_NAMES.length : BRAND_NAMES.length;

  async function copy(name: string) {
    const text = snippetFor(set, name, size, stroke, color, iconVariant, variant, mode);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopied(name);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 1400);
  }

  const tile = Math.max(84, size + 48);

  return (
    <div className="flat-card rounded-[16px] p-3 sm:p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedTabs<SetId>
          ariaLabel="Icon set"
          value={set}
          onChange={(next) => {
            setSet(next);
            setCategory("All");
          }}
          options={[
            { id: "icons", label: `Icons · ${ICON_NAMES.length}` },
            { id: "brands", label: `Brands · ${BRAND_NAMES.length}` },
          ]}
        />
        <label className="bevel-surface flex w-full items-center gap-2 rounded-[10px] px-3 py-2 sm:w-64">
          <Icon name="search" size={14} strokeWidth={2} className="shrink-0 text-zinc-400 dark:text-zinc-500" />
          <span className="sr-only">Search {set === "icons" ? "icons" : "brands"}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={set === "icons" ? `Search ${total} icons…` : `Search ${total} brands…`}
            className="w-full bg-transparent text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="shrink-0 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            >
              <Icon name="x" size={12} strokeWidth={2} />
            </button>
          )}
        </label>
      </div>

      <div className="flat-well mt-3 grid gap-x-6 gap-y-1.5 rounded-[12px] px-3 py-2.5 sm:grid-cols-2 sm:items-center">
        {set === "icons" ? (
          <div className="flex items-center gap-3 py-1 sm:col-span-2">
            <span className="w-11 shrink-0 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Style</span>
            <SegmentedTabs<IconVariant>
              ariaLabel="Icon style"
              value={iconVariant}
              onChange={setIconVariant}
              options={ICON_STYLE_OPTIONS}
            />
          </div>
        ) : null}
        <ControlSlider label="Size" value={size} min={16} max={48} step={2} onChange={setSize} format={(v) => `${v}px`} />
        {set === "icons" ? (
          <ControlSlider
            label={iconVariant === "outline" || iconVariant === "duotone" ? "Stroke" : "Weight"}
            value={stroke}
            min={0.75}
            max={3}
            step={0.25}
            onChange={setStroke}
            format={(v) => v.toFixed(2).replace(/0$/, "")}
          />
        ) : (
          <div className="flex items-center gap-3 py-1">
            <span className="w-11 shrink-0 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Style</span>
            <SegmentedTabs<BrandIconVariant> ariaLabel="Brand style" value={variant} onChange={setVariant} options={VARIANTS} />
          </div>
        )}
        {set === "icons" ? (
          <div className="flex items-center gap-3 py-1">
            <span className="w-11 shrink-0 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Motion</span>
            <SegmentedTabs<MotionMode> ariaLabel="Motion" value={mode} onChange={setMode} options={MOTION_MODES} />
          </div>
        ) : (
          <div className="hidden sm:block" />
        )}
        <div
          className={`flex items-center gap-1.5 py-1.5 sm:justify-end transition-opacity ${set === "brands" && variant !== "mono" ? "pointer-events-none opacity-35" : ""}`}
          aria-label="Colour"
          role="group"
        >
          {SWATCHES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-label={s.label}
              aria-pressed={swatch === s.id}
              disabled={set === "brands" && variant !== "mono"}
              onClick={() => setSwatch(s.id)}
              className={`grid h-6 w-6 place-items-center rounded-full transition-transform duration-200 active:scale-90 ${
                swatch === s.id ? "bevel-btn" : "hover:scale-110"
              }`}
            >
              <span className={`h-3 w-3 rounded-full ${s.dot}`} />
            </button>
          ))}
        </div>
      </div>

      <div className="-mx-1 mt-3 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {["All", ...categories].map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={category === cat}
            onClick={() => setCategory(cat)}
            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
              category === cat
                ? "bevel-btn text-zinc-950 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="flat-well mt-3 grid h-40 place-items-center rounded-[12px] text-center text-xs text-zinc-500 dark:text-zinc-400">
          <div>
            <Icon name="search" size={20} className="mx-auto mb-2 opacity-60" />
            Nothing matches “{query}”.
          </div>
        </div>
      ) : (
        <ul
          className="mt-3 grid gap-2"
          style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${tile}px, 1fr))` }}
        >
          {visible.map((name, index) => {
            const isCopied = copied === name;
            const label = set === "icons" ? name : BRANDS[name as BrandName].title;
            return (
              <li key={`${set}-${name}`} style={{ ["--cicon-delay" as string]: `${(index % 9) * 80 + Math.floor(index / 9) * 40}ms` }}>
                <button
                  type="button"
                  onClick={() => copy(name)}
                  title={set === "icons" ? `${label}: ${ICONS[name as IconName].story}` : `Copy ${label}`}
                  className="group/tile flat-well relative flex w-full flex-col items-center justify-center gap-2 rounded-[12px] px-1.5 pt-4 pb-2.5 text-zinc-800 transition-[transform,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:text-zinc-950 active:scale-[0.96] dark:text-zinc-200 dark:hover:text-white"
                  style={{ minHeight: tile }}
                >
                  <span className="grid flex-1 place-items-center transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/tile:scale-110">
                    {set === "icons" ? (
                      <Icon name={name as IconName} variant={iconVariant} size={size} strokeWidth={stroke} color={color} animate={animate} />
                    ) : (
                      <BrandIcon
                        name={name as BrandName}
                        size={size}
                        variant={variant}
                        color={variant === "mono" && color !== "currentColor" ? color : undefined}
                        title=""
                      />
                    )}
                  </span>
                  <span className="w-full truncate text-center font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                    {isCopied ? "copied" : label}
                  </span>
                  {isCopied && (
                    <span className="absolute top-1.5 right-1.5 grid h-4 w-4 place-items-center rounded-full bg-emerald-500 text-white">
                      <Icon name="check" size={10} strokeWidth={3} />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <span className="sr-only" aria-live="polite">
        {copied ? `Copied ${copied}` : ""}
      </span>

      {hidden > 0 && (
        <div className="mt-4 flex justify-center">
          <Link href={href} className="bevel-btn relative rounded-full px-5 py-2.5 text-sm font-medium">
            View all {results.length} {set === "icons" ? "icons" : "brands"} <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}
    </div>
  );
}

export default IconExplorer;
