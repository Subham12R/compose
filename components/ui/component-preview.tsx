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
  SelectDemo,
  TextareaDemo,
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

export type StudioStroke = "bevel" | "flat" | "figma";

interface ComponentPreviewProps {
  slug: string;
  compact?: boolean;
  spotlight?: boolean;
  stroke?: StudioStroke;
  scale?: number;
  replayKey?: number;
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

export default function ComponentPreview({
  slug,
  compact = false,
  spotlight = false,
  stroke = "bevel",
  scale = 100,
  replayKey = 0,
}: ComponentPreviewProps) {
  const strokeFrameClass =
    stroke === "flat"
      ? "rounded-xl border border-zinc-300/70 p-2 dark:border-zinc-700/80"
      : "";

  const compactWrap = (node: React.ReactNode, widthCls = "w-[320px] scale-[0.72]") =>
    compact ? <div className={`origin-center ${widthCls} flex justify-center`}>{node}</div> : node;

  function renderSotComponent() {
    switch (slug) {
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
        return compactWrap(<ThinkingDemo />, "w-[300px] scale-[0.68]");
      case "streaming-text":
        return compactWrap(<StreamingTextDemo />, "w-[360px] scale-[0.52]");
      case "approval-card":
        return compactWrap(<ApprovalCardDemo />, "w-[320px] scale-[0.54]");
      case "tool-chips":
        return compactWrap(<ToolChipsDemo />, "w-[360px] scale-[0.52]");
      case "task-rows":
        return compactWrap(<TaskRowsDemo />, "w-[360px] scale-[0.52]");
      case "prompt-bar":
        if (spotlight) {
          return (
            <div className="w-[420px] origin-center scale-[0.62]">
              <PromptBarDemo defaultSourcesOpen />
            </div>
          );
        }
        return compactWrap(
          <PromptBarDemo defaultSourcesOpen={!compact} />,
          "w-[360px] scale-[0.58]"
        );

      /* ---------------------------- Charts (6) ---------------------------- */
      case "visitor-traffic":
        return compactWrap(<VisitorArea bare />, "w-[340px] scale-[0.5]");
      case "daily-sessions":
        return compactWrap(
          <BarChart title="Daily sessions" data={WEEK_DATA} bare />,
          "w-[280px] scale-[0.54]"
        );
      case "visitors-donut":
        return compactWrap(<DonutChartDemo />, "w-[260px] scale-[0.56]");
      case "sales-goal-gauge":
        return compactWrap(<SalesGoalGauge bare />, "w-[280px] scale-[0.54]");
      case "hatched-revenue":
        return compactWrap(<HatchedRevenueChart bare />, "w-[280px] scale-[0.54]");
      case "segmented-metrics":
        return compactWrap(<SegmentedMetricsChart bare />, "w-[360px] scale-[0.48]");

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
      case "pagination":
        return compactWrap(<PaginationDemo />, "w-[260px] scale-[0.86]");
      case "chart":
        return compactWrap(<ChartPrimitiveDemo />, "w-[260px] scale-[0.78]");

      case "alert":
        return compactWrap(<AlertDemo />, "w-[300px] scale-[0.76]");
      case "alert-dialog":
        return compactWrap(<AlertDialogDemo />, "w-[290px] scale-[0.8]");
      case "command":
        return compactWrap(<CommandDemo />, "w-[290px] scale-[0.72]");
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
        return compactWrap(<SidebarDemo />, "w-[290px] scale-[0.78]");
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
        return compactWrap(<CodeBlockDemo />, "w-[320px] scale-[0.7]");
      case "data-table":
        return compactWrap(<DataTableDemo />, "w-[300px] scale-[0.72]");
      case "marker":
        return compactWrap(<MarkerDemo />, "w-[300px] scale-[0.78]");
      case "message":
        return compactWrap(<MessageDemo />, "w-[300px] scale-[0.78]");
      case "message-scroller":
        return compactWrap(<MessageScrollerDemo />, "w-[300px] scale-[0.72]");
      case "questionnaire":
        return compactWrap(<QuestionnaireDemo />, "w-[290px] scale-[0.72]");
      case "table":
        return compactWrap(<TableDemo />, "w-[290px] scale-[0.78]");
      case "tabs":
        return compactWrap(<TabsDemo />, "w-[280px] scale-[0.8]");
      case "trace":
        return compactWrap(<TraceDemo />, "w-[310px] scale-[0.74]");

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
      style={
        !compact && !spotlight && scale !== 100
          ? { transform: `scale(${scale / 100})` }
          : undefined
      }
      className={`group relative flex items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        compact || spotlight ? "w-full" : "w-full max-w-full"
      } ${strokeFrameClass}`}
    >
      {stroke === "figma" && (
        <div className="pointer-events-none absolute -inset-2 rounded-xl border border-dashed border-zinc-500/60 dark:border-zinc-400/60">
          <FigmaFrame radiusLabel="R 12" showDimensions />
        </div>
      )}
      {renderSotComponent()}
    </div>
  );
}
