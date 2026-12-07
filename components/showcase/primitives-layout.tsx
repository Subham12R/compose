"use client";

import { Fragment, useEffect, useState } from "react";
import { CheckIcon } from "@/components/ui/icons";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@/components/compose/accordion";
import { AspectRatio } from "@/components/compose/aspect-ratio";
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/compose/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/compose/breadcrumb";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/compose/card";
import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@/components/compose/carousel";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/compose/collapsible";
import { Direction } from "@/components/compose/direction";
import { Empty, EmptyActions, EmptyDescription, EmptyIcon, EmptyTitle } from "@/components/compose/empty";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/compose/item";
import { Kbd, KbdGroup } from "@/components/compose/kbd";
import { H3, InlineCode, P } from "@/components/compose/typography";
import { Toggle } from "@/components/compose/toggle";
import { Field, FieldLabel } from "@/components/compose/field";
import { Input } from "@/components/compose/input-group";
import { Resizable, ResizableHandle, ResizablePanel } from "@/components/compose/resizable";
import { ScrollArea } from "@/components/compose/scroll-area";
import { Separator } from "@/components/compose/separator";

/* 1. Accordion */
const ACCORDION_ITEMS = [
  {
    id: "bevels",
    title: "Concentric bevel tokens",
    body: "Nested 12px outer and 8px inner radii align specular highlights cleanly.",
  },
  {
    id: "motion",
    title: "Motion physics",
    body: "Zero-dependency CSS cubic-bezier springs with reduced-motion fallbacks.",
  },
  {
    id: "theming",
    title: "Light & dark parity",
    body: "Calibrated luminance tokens adapt automatically under .dark and data-theme-scope.",
  },
] as const;

export function AccordionDemo() {
  return (
    <Accordion defaultValue={["bevels"]} className="max-w-sm">
      {ACCORDION_ITEMS.map((item) => (
        <AccordionItem key={item.id} value={item.id}>
          <AccordionTrigger>{item.title}</AccordionTrigger>
          <AccordionPanel>{item.body}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

/* 2. Aspect Ratio */
const RATIO_OPTIONS = [
  { id: "16/9", label: "16:9", ratio: 16 / 9, cls: "w-52" },
  { id: "4/3", label: "4:3", ratio: 4 / 3, cls: "w-44" },
  { id: "1/1", label: "1:1", ratio: 1, cls: "w-32" },
] as const;

export function AspectRatioDemo() {
  const [ratio, setRatio] = useState<"16/9" | "4/3" | "1/1">("16/9");
  const active = RATIO_OPTIONS.find((r) => r.id === ratio) ?? RATIO_OPTIONS[0];

  return (
    <div className="flex flex-col items-center gap-3">
      <AspectRatio
        ratio={active.ratio}
        className={`bevel-well flex items-center justify-center rounded-[10px] ${active.cls}`}
      >
        <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 rounded-tl-[2px] border-t border-l border-zinc-400/60 dark:border-zinc-500/60" />
        <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 rounded-tr-[2px] border-t border-r border-zinc-400/60 dark:border-zinc-500/60" />
        <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 rounded-bl-[2px] border-b border-l border-zinc-400/60 dark:border-zinc-500/60" />
        <span className="pointer-events-none absolute right-2 bottom-2 h-2 w-2 rounded-br-[2px] border-r border-b border-zinc-400/60 dark:border-zinc-500/60" />
        <span
          key={active.id}
          className="bevel-pill micro-pop rounded-full px-2.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:text-zinc-200"
        >
          {active.label}
        </span>
      </AspectRatio>
      <SegmentedTabs
        options={RATIO_OPTIONS}
        value={ratio}
        onChange={setRatio}
        ariaLabel="Aspect ratio"
      />
    </div>
  );
}

/* 3. Avatar */
export function AvatarDemo() {
  const [statusOnline, setStatusOnline] = useState(true);

  return (
    <div className="flex items-center gap-5">
      <button
        type="button"
        onClick={() => setStatusOnline((s) => !s)}
        aria-label="Toggle avatar status"
        className="cursor-pointer rounded-full transition-transform duration-200 hover:scale-105 active:scale-95"
      >
        <Avatar status={statusOnline ? "online" : "away"}>
          <AvatarFallback>SR</AvatarFallback>
        </Avatar>
      </button>

      <AvatarGroup>
        {["AK", "MJ", "TC", "+4"].map((init) => (
          <Avatar key={init} size="sm" className="bevel-pill font-medium text-zinc-700 dark:text-zinc-200">
            <AvatarFallback>{init}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
    </div>
  );
}

/* 4. Breadcrumb */
const CRUMB_PATHS = ["ComposeUI", "Components", "Primitives"] as const;

export function BreadcrumbDemo() {
  const [activeIdx, setActiveIdx] = useState(2);

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {CRUMB_PATHS.map((crumb, idx) => (
          <Fragment key={crumb}>
            {idx > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              {idx === activeIdx ? (
                <BreadcrumbPage key={crumb}>{crumb}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveIdx(idx);
                  }}
                >
                  {crumb}
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

/* 5. Card */
export function CardDemo() {
  const [starred, setStarred] = useState(false);
  const [copiedSpec, setCopiedSpec] = useState(false);

  function handleCopySpec() {
    navigator.clipboard?.writeText("radius: 12px / 8px").catch(() => {});
    setCopiedSpec(true);
    window.setTimeout(() => setCopiedSpec(false), 1200);
  }

  return (
    <Card interactive className="max-w-[290px]">
      <CardHeader>
        <div>
          <CardTitle>Token Spec</CardTitle>
          <CardDescription>Synced 2 minutes ago</CardDescription>
        </div>
        <span className="bevel-pill rounded-full px-2 py-0.5 font-mono text-[10px]">v4.3</span>
      </CardHeader>
      <CardContent>
        <button
          type="button"
          onClick={handleCopySpec}
          className="bevel-well flex w-full cursor-pointer items-center justify-between rounded-[8px] px-3 py-2 font-mono text-[11px] text-zinc-600 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-100"
        >
          <span>radius: 12px / 8px</span>
          {copiedSpec && (
            <span className="micro-pop inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400">
              <CheckIcon className="h-2.5 w-2.5" drawn />
            </span>
          )}
        </button>
      </CardContent>
      <CardFooter>
        <Toggle pressed={starred} onPressedChange={setStarred} className="rounded-[8px] px-2.5 py-1 text-[11px]">
          <svg
            key={String(starred)}
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill={starred ? "currentColor" : "none"}
            className={`micro-pop h-3 w-3 ${starred ? "text-amber-500" : "text-zinc-400 dark:text-zinc-500"}`}
          >
            <path
              d="m8 2 1.85 3.75 4.15.6-3 2.92.71 4.13L8 11.45 4.29 13.4l.71-4.13-3-2.92 4.15-.6L8 2Z"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </svg>
          <span>{starred ? "Starred" : "Star"}</span>
        </Toggle>
      </CardFooter>
    </Card>
  );
}

/* 6. Carousel */
const SLIDES = [
  { title: "01 / Bevel Surfaces", note: "1px specular highlights" },
  { title: "02 / AI Traces", note: "Streaming & reasoning logs" },
  { title: "03 / Flat Charts", note: "Interactive scrubbing plots" },
] as const;

export function CarouselDemo() {
  return (
    <Carousel aria-label="Highlights" loop className="flex w-full max-w-[300px] flex-col items-center gap-3">
      <div className="flex w-full items-center gap-2">
        <CarouselPrevious />
        <CarouselViewport>
          <CarouselContent>
            {SLIDES.map((slide) => (
              <CarouselItem key={slide.title}>
                <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">{slide.title}</p>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">{slide.note}</p>
              </CarouselItem>
            ))}
          </CarouselContent>
        </CarouselViewport>
        <CarouselNext />
      </div>
      <CarouselIndicatorGroup aria-label="Choose a slide">
        {SLIDES.map((slide, i) => (
          <CarouselIndicator key={slide.title} page={i + 1} aria-label={`Go to slide ${i + 1}`} />
        ))}
      </CarouselIndicatorGroup>
    </Carousel>
  );
}

/* 7. Collapsible */
export function CollapsibleDemo() {
  return (
    <Collapsible defaultOpen className="w-full max-w-[290px]">
      <div className="bevel-surface flex items-center justify-between rounded-[10px] px-3 py-2">
        <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">3 tokens pinned</span>
        <CollapsibleTrigger aria-label="Toggle pinned tokens" />
      </div>
      <CollapsiblePanel>
        <div className="space-y-1.5 pt-2">
          {["--bevel-noise", "--bevel-glow", "--chart-1"].map((tok) => (
            <div
              key={tok}
              className="bevel-well rounded-[8px] px-3 py-1.5 font-mono text-[11px] text-zinc-700 dark:text-zinc-300"
            >
              {tok}
            </div>
          ))}
        </div>
      </CollapsiblePanel>
    </Collapsible>
  );
}

/* 8. Direction */
export function DirectionDemo() {
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");

  return (
    <div className="flex w-full max-w-[290px] flex-col items-center gap-3">
      <Direction
        dir={dir}
        className="bevel-surface flex w-full items-center justify-between gap-3 rounded-[10px] px-3.5 py-2.5 transition-all duration-250"
      >
        <span key={`badge-${dir}`} className="bevel-pill micro-pop rounded-md px-2 py-0.5 font-sans text-xs">
          {dir}
        </span>
        <span
          key={`text-${dir}`}
          className={
            dir === "rtl"
              ? "motion-slide-right text-xs text-zinc-700 dark:text-zinc-200"
              : "motion-slide-left text-xs text-zinc-700 dark:text-zinc-200"
          }
        >
          ComposeUI Layout
        </span>
      </Direction>
      <SegmentedTabs
        options={[
          { id: "ltr", label: "LTR" },
          { id: "rtl", label: "RTL" },
        ]}
        value={dir}
        onChange={setDir}
        ariaLabel="Text direction"
      />
    </div>
  );
}

/* 9. Empty */
export function EmptyDemo() {
  const [created, setCreated] = useState(false);

  return (
    <Empty
      className={`max-w-[290px] ${
        created
          ? "border-emerald-500/45 bg-emerald-500/[0.04] dark:border-emerald-400/35 dark:bg-emerald-500/[0.06]"
          : ""
      }`}
    >
      <EmptyIcon
        key={String(created)}
        className={created ? "text-emerald-600 dark:text-emerald-400" : ""}
      >
        {created ? <CheckIcon className="h-4 w-4" drawn /> : <span>+</span>}
      </EmptyIcon>
      <EmptyTitle key={`title-${created}`}>
        {created ? "Token pack created" : "No token packs"}
      </EmptyTitle>
      <EmptyDescription>
        {created ? "Ready to sync with CLI" : "Create a pack to start tracking."}
      </EmptyDescription>
      <EmptyActions>
        <button
          type="button"
          onClick={() => setCreated((c) => !c)}
          className="bevel-btn-primary cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium"
        >
          {created ? "Reset" : "Create pack"}
        </button>
      </EmptyActions>
    </Empty>
  );
}

/* 10. Item */
export function ItemDemo() {
  const [verified, setVerified] = useState(false);

  return (
    <Item className="max-w-[300px]">
      <div className="flex min-w-0 items-center gap-2.5">
        <ItemMedia
          className={
            verified ? "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400" : ""
          }
        >
          {verified ? (
            <CheckIcon className="h-3 w-3" drawn />
          ) : (
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
          )}
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Security key synced</ItemTitle>
          <ItemDescription>Verified via hardware passkey</ItemDescription>
        </ItemContent>
      </div>
      <ItemActions>
        <button
          type="button"
          onClick={() => setVerified((v) => !v)}
          className={`shrink-0 cursor-pointer rounded-[8px] px-2.5 py-1 text-[11px] font-medium transition-all duration-200 ${
            verified ? "bevel-btn-primary" : "bevel-btn"
          }`}
        >
          {verified ? "Done" : "Verify"}
        </button>
      </ItemActions>
    </Item>
  );
}

/* 11. Kbd */
const KEY_CHORDS = [
  { id: "⌘K", keys: ["⌘", "K"], match: "k", label: "Quick Search" },
  { id: "⇧⌘P", keys: ["⇧", "⌘", "P"], match: "p", label: "Command Palette" },
  { id: "Esc", keys: ["Esc"], match: "escape", label: "Dismiss Overlay" },
  { id: "⌥Space", keys: ["⌥", "Space"], match: " ", label: "AI Composer" },
] as const;

export function KbdDemo() {
  const [pressedChord, setPressedChord] = useState<string>("⌘K");
  const [livePressed, setLivePressed] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      const found = KEY_CHORDS.find((c) => c.match === key);
      if (found) {
        setPressedChord(found.id);
        setLivePressed(found.id);
      }
    };

    const onKeyUp = () => setLivePressed(null);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  const activeMeta =
    KEY_CHORDS.find((c) => c.id === pressedChord) ?? KEY_CHORDS[0];

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {KEY_CHORDS.map((chord) => {
          const active = pressedChord === chord.id;
          const depressed = livePressed === chord.id;
          return (
            <button
              key={chord.id}
              type="button"
              onClick={() => setPressedChord(chord.id)}
              aria-pressed={active}
              className="cursor-pointer bg-transparent p-0"
            >
              <KbdGroup pressed={depressed}>
                {chord.keys.map((cap) => (
                  <Kbd key={cap} active={active}>
                    {cap}
                  </Kbd>
                ))}
              </KbdGroup>
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500" />
        <span key={activeMeta.id} className="micro-pop">
          {activeMeta.label} ({activeMeta.id})
        </span>
      </div>
    </div>
  );
}

/* 12. Label */
export function LabelDemo() {
  const [val, setVal] = useState("");
  const valid = val.trim().length >= 3;

  return (
    <Field className="flex w-full max-w-[240px] flex-col gap-1.5 text-left">
      <FieldLabel className="flex items-center justify-between text-zinc-800 dark:text-zinc-200">
        <span>Workspace handle</span>
        <span
          key={valid ? "ok" : "req"}
          className={`micro-pop font-mono text-[10px] ${
            valid ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400 dark:text-zinc-500"
          }`}
        >
          {valid ? "valid" : "required"}
        </span>
      </FieldLabel>
      <Input value={val} onValueChange={setVal} placeholder="compose-studio" />
    </Field>
  );
}

/* 13. Resizable */
export function ResizableDemo() {
  const [layout, setLayout] = useState([42, 58]);

  return (
    <div className="w-full max-w-[300px] space-y-2.5">
      <div className="bevel-frame-outer rounded-[12px] p-1">
        <Resizable
          layout={layout}
          onLayoutChange={(next) => setLayout(next)}
          className="flex h-20 overflow-hidden rounded-[8px] select-none"
        >
          <ResizablePanel minSize={22} className="bevel-frame-inner flex items-center justify-center font-mono text-[11px] text-zinc-700 dark:text-zinc-200">
            {Math.round(layout[0])}%
          </ResizablePanel>
          <ResizableHandle aria-label="Resize panes" />
          <ResizablePanel minSize={22} className="bevel-well flex items-center justify-center font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
            {Math.round(layout[1])}%
          </ResizablePanel>
        </Resizable>
      </div>
      <div className="flex justify-center gap-1.5">
        {[30, 50, 70].map((pct) => (
          <button
            key={pct}
            type="button"
            onClick={() => setLayout([pct, 100 - pct])}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] transition-all duration-150 ${
              Math.round(layout[0]) === pct ? "bevel-btn-primary" : "bevel-btn"
            }`}
          >
            {pct}/{100 - pct}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 14. Scroll Area */
const VERSIONS = [
  "v4.3.3 — Flat telemetry charts",
  "v4.3.2 — Concentric studio bench",
  "v4.3.1 — Squircle range slider",
  "v4.3.0 — AI-Native prompt composer",
  "v4.2.9 — Figma hover overlay",
  "v4.2.8 — Halftone lakeside canvas",
  "v4.2.7 — Dual-handle range picker",
  "v4.2.6 — Wheel blur scroll container",
] as const;

export function ScrollAreaDemo() {
  const [selected, setSelected] = useState<string>(VERSIONS[0]);

  return (
    <div className="bevel-frame-outer w-full max-w-[280px] rounded-[12px] p-1">
      <div className="bevel-well overflow-hidden rounded-[8px]">
        <ScrollArea aria-label="Releases" className="h-36" viewportClassName="snap-y">
          <div className="space-y-1.5 px-2.5 py-3">
            {VERSIONS.map((v) => {
              const active = selected === v;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => setSelected(v)}
                  className={`block w-full snap-center cursor-pointer truncate rounded-[7px] px-2.5 py-1.5 text-left font-mono text-[10px] transition-colors duration-150 ${
                    active ? "bevel-btn-primary" : "bevel-frame-inner text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {v}
                </button>
              );
            })}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

/* 15. Separator */
const SEP_LINKS = ["Docs", "API", "Source"] as const;

export function SeparatorDemo() {
  const [active, setActive] = useState<(typeof SEP_LINKS)[number]>("Docs");

  return (
    <div className="bevel-surface w-full max-w-[270px] rounded-[12px] p-3.5 text-left">
      <p className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">ComposeUI Design</p>
      <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">Open-source UI tokens</p>
      <Separator />
      <div className="flex h-5 items-center gap-2.5 text-[11px] font-medium">
        {SEP_LINKS.map((item, idx) => (
          <span key={item} className="flex items-center gap-2.5">
            {idx > 0 && <Separator orientation="vertical" />}
            <button
              type="button"
              onClick={() => setActive(item)}
              className={`cursor-pointer rounded-md px-1.5 py-0.5 transition-colors ${
                active === item
                  ? "bevel-pill text-zinc-950 dark:text-zinc-50"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              {item}
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

/* 16. Typography */
export function TypographyDemo() {
  const [copied, setCopied] = useState(false);

  function handleCopyFont() {
    navigator.clipboard?.writeText("font-mono").catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div className="w-full max-w-[300px] space-y-1.5 text-left">
      <H3>Sculpted typography.</H3>
      <P>
        Geist Sans paired with{" "}
        <button type="button" onClick={handleCopyFont} className="inline cursor-pointer bg-transparent p-0">
          <InlineCode>{copied ? "Copied" : "Geist Mono"}</InlineCode>
        </button>{" "}
        for clear hierarchy.
      </P>
    </div>
  );
}
