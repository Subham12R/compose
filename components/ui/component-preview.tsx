"use client";

import DonutChartDemo from "@/app/sections/donut-demo";
import VisitorArea from "@/app/sections/visitor-area";
import {
  ApprovalCardDemo,
  LoadingStateDemo,
  PromptBarDemo,
  StreamingTextDemo,
  TaskRowsDemo,
  ThinkingDemo,
  ToolChipsDemo,
} from "@/components/showcase/ai-native-demos";
import {
  ButtonDemo,
  InputDemo,
  SegmentedDemo,
  SliderDemo,
  StatusBadgeDemo,
  SwitchDemo,
} from "@/components/showcase/explore-demos";
import {
  AttachmentDemo,
  BubbleDemo,
  CodeBlockDemo,
  DataTableDemo,
  MarkerDemo,
  MessageDemo,
  MessageScrollerDemo,
  QuestionnaireDemo,
  TableDemo,
  TabsDemo,
  TraceDemo,
} from "@/components/showcase/primitives-data-ai";
import {
  ButtonGroupDemo,
  CalendarDemo,
  ChartPrimitiveDemo,
  CheckboxDemo,
  ComboboxDemo,
  DatePickerDemo,
  FieldDemo,
  InputGroupDemo,
  InputOtpDemo,
  NativeSelectDemo,
  PaginationDemo,
  RadioGroupDemo,
  RangePickerDemo,
  SelectDemo,
  TextareaDemo,
  ThemeToggleDemo,
  ToggleDemo,
  ToggleGroupDemo,
} from "@/components/showcase/primitives-inputs";
import {
  AccordionDemo,
  AspectRatioDemo,
  AvatarDemo,
  BreadcrumbDemo,
  CardDemo,
  CarouselDemo,
  CollapsibleDemo,
  DirectionDemo,
  EmptyDemo,
  ItemDemo,
  KbdDemo,
  LabelDemo,
  ResizableDemo,
  ScrollAreaDemo,
  SeparatorDemo,
  TypographyDemo,
} from "@/components/showcase/primitives-layout";
import {
  AlertDemo,
  AlertDialogDemo,
  CommandDemo,
  ContextMenuDemo,
  DialogDemo,
  DrawerDemo,
  DropdownMenuDemo,
  HoverCardDemo,
  MenubarDemo,
  NavigationMenuDemo,
  PopoverDemo,
  ProgressDemo,
  SheetDemo,
  SidebarDemo,
  SkeletonDemo,
  SpinnerDemo,
  ToastDemo,
  TooltipDemo,
} from "@/components/showcase/primitives-overlays";
import { BarChart } from "./charts";
import {
  HatchedRevenueChart,
  SalesGoalGauge,
  SegmentedMetricsChart,
} from "./extra-charts";
import FigmaFrame from "./figma-frame";
import GithubHeatmap from "./github-heatmap";
import { GooeyHoverDemo } from "./gooey-hover";
import InsightsBlock from "./insights-block";
import { LiquidGlassDemo } from "./liquid-glass";
import { BlurSweepLogosDemo } from "./logo-cloud";
import { RollingCounterDemo } from "./rolling-counter";
import { SignatureDemo, type SignatureConfig } from "./signature";

export type StudioStroke = "bevel" | "flat" | "figma";
export type StudioColor = "neutral" | "blue" | "emerald" | "amber" | "violet" | "rose";

const COLOR_HEX_MAP: Record<Exclude<StudioColor, "neutral">, string> = {
  blue: "#2874ff",
  emerald: "#19ba62",
  amber: "#f97316",
  violet: "#9333ea",
  rose: "#e11d48",
};

interface ComponentPreviewProps {
  slug: string;
  compact?: boolean;
  spotlight?: boolean;
  stroke?: StudioStroke;
  color?: StudioColor;
  scale?: number;
  replayKey?: number;
  signatureConfig?: SignatureConfig;
}

const WEEK_DATA = [
  { label: "Mon", value: 42 },
  { label: "Tue", value: 58 },
  { label: "Wed", value: 46 },
  { label: "Thu", value: 81 },
  { label: "Fri", value: 62 },
  { label: "Sat", value: 71 },
  { label: "Sun", value: 54 },
];

function workbenchWidthClass(slug: string): string {
  switch (slug) {
    case "button":
    case "switch":
    case "segmented-control":
    case "badge":
    case "loading-state":
    case "button-group":
    case "checkbox":
    case "toggle":
    case "toggle-group":
    case "theme-toggle":
    case "spinner":
    case "pagination":
    case "avatar":
    case "kbd":
    case "breadcrumb":
    case "tooltip":
      return "w-fit";
    case "combobox":
    case "date-picker":
    case "select":
    case "native-select":
    case "dropdown-menu":
    case "popover":
    case "radio-group":
      return "w-full max-w-[240px]";
    case "input":
    case "slider":
    case "label":
    case "field":
    case "input-group":
    case "input-otp":
    case "textarea":
    case "chart":
    case "progress":
    case "skeleton":
    case "calendar":
    case "range-picker":
    case "context-menu":
    case "drawer":
    case "menubar":
    case "separator":
    case "scroll-area":
      return "w-full max-w-[270px]";
    case "card":
    case "carousel":
    case "collapsible":
    case "direction":
    case "empty":
    case "item":
    case "resizable":
    case "typography":
    case "alert":
    case "alert-dialog":
    case "command":
    case "dialog":
    case "navigation-menu":
    case "sheet":
    case "sidebar":
    case "toast":
    case "attachment":
    case "bubble":
    case "data-table":
    case "marker":
    case "message":
    case "message-scroller":
    case "questionnaire":
    case "table":
    case "tabs":
    case "trace":
      return "w-full max-w-[300px]";
    case "code-block":
      return "w-full max-w-[440px]";
    case "thinking":
    case "approval-card":
    case "tool-chips":
      return "w-full max-w-[460px]";
    case "streaming-text":
    case "task-rows":
    case "prompt-bar":
      return "w-full max-w-[520px]";
    case "visitor-traffic":
    case "daily-sessions":
    case "visitors-donut":
    case "sales-goal-gauge":
    case "hatched-revenue":
    case "segmented-metrics":
      return "w-full max-w-[460px]";
    case "signature":
      return "w-full max-w-[460px]";
    case "rolling-counter":
      return "w-full max-w-[360px]";
    case "gooey-hover":
      return "w-full max-w-[540px]";
    case "liquid-glass":
    case "logo-cloud":
    case "github-heatmap":
    case "insights-block":
      return "w-full max-w-[580px]";
    default:
      return "w-full max-w-[340px]";
  }
}

export default function ComponentPreview({
  slug,
  compact = false,
  spotlight = false,
  stroke = "bevel",
  color = "neutral",
  scale = 100,
  replayKey = 0,
  signatureConfig,
}: ComponentPreviewProps) {
  const isWorkbench = !compact && !spotlight;
  const accentHex =
    isWorkbench && color !== "neutral" ? COLOR_HEX_MAP[color] : undefined;

  const compactWrap = (node: React.ReactNode, widthCls = "w-[320px] scale-[0.76]") =>
    compact ? <div className={`origin-center ${widthCls} flex justify-center`}>{node}</div> : node;

  function renderSotComponent() {
    switch (slug) {
      /* --------------------- Composed Flagships (5) ---------------------- */
      case "liquid-glass":
        return (
          <div className={spotlight ? "w-full max-w-[560px]" : "w-full max-w-[580px]"}>
            <LiquidGlassDemo
              compact={compact && !spotlight}
              tint={accentHex}
            />
          </div>
        );
      case "gooey-hover":
        return compactWrap(
          <GooeyHoverDemo bare compact />,
          "w-[480px] scale-[0.9]"
        );
      case "github-heatmap":
        return compactWrap(
          <GithubHeatmap bare compact />,
          "w-[560px] scale-[0.94]"
        );
      case "insights-block":
        return compactWrap(
          <InsightsBlock bare compact />,
          "w-[540px] scale-[0.88]"
        );
      case "signature":
        if (isWorkbench && signatureConfig) {
          return <SignatureDemo bare config={signatureConfig} />;
        }
        return compactWrap(
          <SignatureDemo bare compact />,
          "w-[440px] scale-[0.96]"
        );
      case "rolling-counter":
        return <RollingCounterDemo bare compact={compact} />;
      case "logo-cloud":
        return compactWrap(
          <BlurSweepLogosDemo bare compact />,
          "w-[540px] scale-[0.92]"
        );

      /* ---------------------- Explore Primitives (6) ---------------------- */
      case "button":
        return <ButtonDemo />;
      case "switch":
        return <SwitchDemo />;
      case "segmented-control":
        return <SegmentedDemo />;
      case "input":
        return <InputDemo />;
      case "slider":
        return <SliderDemo />;
      case "badge":
        return <StatusBadgeDemo />;

      /* -------------------------- AI-Native (7) --------------------------- */
      case "loading-state":
        return <LoadingStateDemo />;
      case "thinking":
        return compactWrap(<ThinkingDemo />, "w-[460px] scale-[0.92]");
      case "streaming-text":
        return compactWrap(<StreamingTextDemo />, "w-[520px] scale-[0.9]");
      case "approval-card":
        return compactWrap(<ApprovalCardDemo />, "w-[440px] scale-[0.88]");
      case "tool-chips":
        return compactWrap(<ToolChipsDemo />, "w-[520px] scale-[0.9]");
      case "task-rows":
        return compactWrap(<TaskRowsDemo />, "w-[520px] scale-[0.9]");
      case "prompt-bar":
        if (spotlight) {
          return (
            <div className="w-[520px] origin-center scale-[0.88]">
              <PromptBarDemo defaultSourcesOpen />
            </div>
          );
        }
        return compactWrap(
          <PromptBarDemo defaultSourcesOpen={!compact} />,
          "w-[520px] scale-[0.84]"
        );

      /* ---------------------------- Charts (6) ---------------------------- */
      case "visitor-traffic":
        return compactWrap(<VisitorArea bare />, "w-[480px] scale-[0.9]");
      case "daily-sessions":
        return compactWrap(
          <BarChart title="Daily sessions" data={WEEK_DATA} bare />,
          "w-[440px] scale-[0.9]"
        );
      case "visitors-donut":
        return compactWrap(<DonutChartDemo />, "w-[340px] scale-[0.88]");
      case "sales-goal-gauge":
        return compactWrap(<SalesGoalGauge bare />, "w-[380px] scale-[0.88]");
      case "hatched-revenue":
        return compactWrap(<HatchedRevenueChart bare />, "w-[420px] scale-[0.88]");
      case "segmented-metrics":
        return compactWrap(<SegmentedMetricsChart bare />, "w-[500px] scale-[0.92]");

      /* ------------------------ Base Primitives (61) ---------------------- */
      case "accordion":
        return compactWrap(<AccordionDemo />, "w-[320px] scale-[0.66]");
      case "aspect-ratio":
        return compactWrap(<AspectRatioDemo />, "w-[260px] scale-[0.72]");
      case "avatar":
        return compactWrap(<AvatarDemo />, "w-[240px] scale-[0.9]");
      case "breadcrumb":
        return compactWrap(<BreadcrumbDemo />, "w-[290px] scale-[0.82]");
      case "card":
        return compactWrap(<CardDemo />, "w-[290px] scale-[0.74]");
      case "carousel":
        return compactWrap(<CarouselDemo />, "w-[300px] scale-[0.76]");
      case "collapsible":
        return compactWrap(<CollapsibleDemo />, "w-[290px] scale-[0.74]");
      case "direction":
        return compactWrap(<DirectionDemo />, "w-[290px] scale-[0.78]");
      case "empty":
        return compactWrap(<EmptyDemo />, "w-[290px] scale-[0.72]");
      case "item":
        return compactWrap(<ItemDemo />, "w-[300px] scale-[0.78]");
      case "kbd":
        return compactWrap(<KbdDemo />, "w-[280px] scale-[0.84]");
      case "label":
        return compactWrap(<LabelDemo />, "w-[250px] scale-[0.86]");
      case "resizable":
        return compactWrap(<ResizableDemo />, "w-[300px] scale-[0.78]");
      case "scroll-area":
        return compactWrap(<ScrollAreaDemo />, "w-[280px] scale-[0.78]");
      case "separator":
        return compactWrap(<SeparatorDemo />, "w-[270px] scale-[0.82]");
      case "typography":
        return compactWrap(<TypographyDemo />, "w-[300px] scale-[0.8]");

      case "button-group":
        return <ButtonGroupDemo />;
      case "calendar":
        return compactWrap(<CalendarDemo />, "w-[260px] scale-[0.78]");
      case "checkbox":
        return <CheckboxDemo />;
      case "combobox":
        return compactWrap(<ComboboxDemo />, "w-[240px] scale-[0.85]");
      case "date-picker":
        return compactWrap(<DatePickerDemo />, "w-[240px] scale-[0.85]");
      case "range-picker":
        return compactWrap(<RangePickerDemo />, "w-[270px] scale-[0.78]");
      case "field":
        return compactWrap(<FieldDemo />, "w-[250px] scale-[0.84]");
      case "input-group":
        return compactWrap(<InputGroupDemo />, "w-[270px] scale-[0.82]");
      case "input-otp":
        return compactWrap(<InputOtpDemo />, "w-[260px] scale-[0.82]");
      case "native-select":
        return compactWrap(<NativeSelectDemo />, "w-[220px] scale-[0.9]");
      case "radio-group":
        return compactWrap(<RadioGroupDemo />, "w-[230px] scale-[0.82]");
      case "select":
        return compactWrap(<SelectDemo />, "w-[230px] scale-[0.85]");
      case "textarea":
        return compactWrap(<TextareaDemo />, "w-[270px] scale-[0.78]");
      case "toggle":
        return <ToggleDemo />;
      case "toggle-group":
        return <ToggleGroupDemo />;
      case "theme-toggle":
        return compactWrap(<ThemeToggleDemo />, "w-[260px] scale-[0.82]");
      case "pagination":
        return compactWrap(<PaginationDemo />, "w-[260px] scale-[0.86]");
      case "chart":
        return compactWrap(<ChartPrimitiveDemo />, "w-[260px] scale-[0.78]");

      case "alert":
        return compactWrap(<AlertDemo />, "w-[300px] scale-[0.76]");
      case "alert-dialog":
        return compactWrap(<AlertDialogDemo />, "w-[290px] scale-[0.8]");
      case "command":
        return compactWrap(<CommandDemo />, "w-[380px] scale-[0.86]");
      case "context-menu":
        return compactWrap(<ContextMenuDemo />, "w-[260px] scale-[0.68]");
      case "dialog":
        return compactWrap(<DialogDemo />, "w-[280px] scale-[0.84]");
      case "drawer":
        return compactWrap(<DrawerDemo />, "w-[270px] scale-[0.78]");
      case "dropdown-menu":
        return compactWrap(<DropdownMenuDemo />, "w-[220px] scale-[0.86]");
      case "hover-card":
        return compactWrap(<HoverCardDemo />, "w-[240px] scale-[0.85]");
      case "menubar":
        return compactWrap(<MenubarDemo />, "w-[270px] scale-[0.82]");
      case "navigation-menu":
        return compactWrap(<NavigationMenuDemo />, "w-[300px] scale-[0.76]");
      case "popover":
        return compactWrap(<PopoverDemo />, "w-[240px] scale-[0.82]");
      case "progress":
        return compactWrap(<ProgressDemo />, "w-[260px] scale-[0.84]");
      case "sheet":
        return compactWrap(<SheetDemo />, "w-[290px] scale-[0.78]");
      case "sidebar":
        return compactWrap(<SidebarDemo />, "w-[380px] scale-[0.88]");
      case "skeleton":
        return compactWrap(<SkeletonDemo />, "w-[270px] scale-[0.8]");
      case "spinner":
        return <SpinnerDemo />;
      case "toast":
        return compactWrap(<ToastDemo />, "w-[290px] scale-[0.78]");
      case "tooltip":
        return compactWrap(<TooltipDemo />, "w-[240px] scale-[0.86]");

      case "attachment":
        return compactWrap(<AttachmentDemo />, "w-[300px] scale-[0.78]");
      case "bubble":
        return compactWrap(<BubbleDemo />, "w-[300px] scale-[0.78]");
      case "code-block":
        return compactWrap(<CodeBlockDemo />, "w-[420px] scale-[0.88]");
      case "data-table":
        return compactWrap(<DataTableDemo />, "w-[420px] scale-[0.88]");
      case "marker":
        return compactWrap(<MarkerDemo />, "w-[300px] scale-[0.78]");
      case "message":
        return compactWrap(<MessageDemo />, "w-[300px] scale-[0.78]");
      case "message-scroller":
        return compactWrap(<MessageScrollerDemo />, "w-[400px] scale-[0.86]");
      case "questionnaire":
        return compactWrap(<QuestionnaireDemo />, "w-[290px] scale-[0.72]");
      case "table":
        return compactWrap(<TableDemo />, "w-[290px] scale-[0.78]");
      case "tabs":
        return compactWrap(<TabsDemo />, "w-[280px] scale-[0.8]");
      case "trace":
        return compactWrap(<TraceDemo />, "w-[400px] scale-[0.88]");

      default:
        return (
          <div className="bevel-pill rounded-full px-3 py-1.5 font-mono text-xs">
            {slug}
          </div>
        );
    }
  }

  return (
    <div
      key={replayKey}
      data-component-stroke={isWorkbench ? stroke : undefined}
      data-component-color={isWorkbench ? color : undefined}
      style={
        isWorkbench && scale !== 100
          ? { transform: `scale(${scale / 100})` }
          : undefined
      }
      className={`group relative flex items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isWorkbench ? workbenchWidthClass(slug) : "w-full"
      }`}
    >
      {isWorkbench && stroke === "figma" && (
        <FigmaFrame
          radiusLabel="R 12"
          showDimensions
          alwaysVisible
          accent="figma"
        />
      )}
      {renderSotComponent()}
    </div>
  );
}
