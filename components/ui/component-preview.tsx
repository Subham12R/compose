"use client";

import { ActivityRings } from "@/components/showcase/activity-rings";
import { RadarComparison } from "@/components/showcase/radar-comparison";
import { CalendarSchedule } from "@/components/showcase/calendar-schedule";
import { ModelPicker } from "@/components/showcase/model-picker";
import { SpotlightCommand } from "@/components/showcase/spotlight-command";
import { NotificationCenter } from "@/components/showcase/notification-center";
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
  SkeletonDemo,
  SpinnerDemo,
  ToastDemo,
  TooltipDemo,
} from "@/components/showcase/primitives-overlays";
import {
  FlipCalendarDemo,
  FloatingInputDemo,
  MotionButtonDemo,
  MotionDropdownDemo,
  MotionSwitchDemo,
  RangeSelectorDemo,
} from "@/components/showcase/motion-primitives";
import {
  AnimatedTableDemo,
  Book3DDemo,
  Bookshelf,
  FileDropzoneDemo,
  LoopingText,
  ImageCarouselDemo,
  TextAnimationsDemo,
} from "@/components/showcase/media-primitives";
import { AiOrbDemo, CodeDiffDemo } from "@/components/showcase/ai-extras";
import { AnimatedButtonsDemo } from "@/components/showcase/animated-buttons";
import { EventCalendarDemo } from "@/components/showcase/event-calendar";
import { LiveOrbDemo } from "@/components/showcase/live-orb";
import { GenieMenuDemo } from "@/components/showcase/genie-menu";
import { GenieViewerDemo } from "@/components/showcase/genie-viewer";
import { InlineCitationsDemo } from "@/components/showcase/inline-citations";
import { ReviewerSelectDemo } from "@/components/showcase/reviewer-select";
import ButtonWithIconDemo from "@/components/ui/button-witn-icon";
import {
  BalanceCard,
  DeliveryTracker,
  ProfileCardsDemo,
  SignaturePad,
  SwapWidget,
} from "@/components/showcase/motion-cards";
import {
  CoverageScanner,
  EditorToolbar,
  InstallCommand,
  StarsButton,
  TestimonialSpotlight,
  ToastStack,
  LineMap,
  WordSwap,
} from "@/components/showcase/motion-text-dev";
import {
  MagneticProximityText,
  ParagraphMaskReveal,
  ScrollHighlightParagraph,
  ScrollTextReveal,
  ScrollVelocityMarquee,
  SplitHeadlineFlip,
} from "@/components/showcase/text-scroll-animations";
import { TickSlider } from "@/components/showcase/tick-slider";
import {
  EmojiReactor,
  ImageCompare,
  ThermalHeatmap,
} from "@/components/showcase/crafted-widgets";
import { CreditCard, type CreditCardConfig } from "@/components/showcase/credit-card";
import { SelectionFrameDemo } from "@/components/showcase/selection-frame";
import { StatusBadgesDemo } from "@/components/showcase/status-badges";
import { LogoGridDemo } from "@/components/showcase/logo-grid";
import { NotificationPillDemo } from "@/components/showcase/notification-pill";
import { ActivityToastsDemo } from "@/components/showcase/activity-toasts";
import { BendingTocDemo } from "@/components/showcase/bending-toc";
import { IsometricSalesChartDemo } from "@/components/showcase/isometric-sales-chart";
import { AvatarStatusPickerDemo } from "@/components/showcase/avatar-status-picker";
import { AiEffortSliderDemo } from "@/components/showcase/ai-effort-slider";
import { MergePrButtonDemo } from "@/components/showcase/merge-pr-button";
import { ReviewPrButtonDemo } from "@/components/showcase/review-pr-button";
import { VoiceRecordButtonDemo } from "@/components/showcase/voice-record-button";
import { MusicPlayerDemo } from "@/components/showcase/music-player";
import { WalletDemo } from "@/components/showcase/wallet";
import { ProgressBarsDemo } from "@/components/showcase/progress-bars";
import { HairlineBarChart3DDemo } from "@/components/showcase/hairline-bar-chart-3d";
import { HairlineGlobeDemo } from "@/components/showcase/hairline-globe";
import {
  HairlineCubeDemo,
  HairlineMacbookDemo,
  HairlineMusicPodDemo,
  HairlinePhoneDemo,
} from "@/components/showcase/device-mockups";
import {
  AirpodsMockupDemo,
  DuoMockupDemo,
  IphoneMockupDemo,
  MacbookMockupDemo,
  SamsungMockupDemo,
  TabletMockupDemo,
} from "@/components/showcase/mockups-3d";
import {
  BrowserFrameDemo,
  IpadFrameDemo,
  IphoneFrameDemo,
  MacbookFrameDemo,
  TerminalFrameDemo,
} from "@/components/showcase/flat-mockups";
import { BarChart } from "./charts";
import {
  HatchedRevenueChart,
  SalesGoalGauge,
  SegmentedMetricsChart,
} from "./extra-charts";
import { ContributionsSkyline } from "./contributions-skyline";
import FigmaFrame from "./figma-frame";
import GithubHeatmap from "./github-heatmap";
import { GooeyHoverDemo } from "./gooey-hover";
import { GlassControls } from "./glass-controls";
import InsightsBlock from "./insights-block";
import { LiquidGlassDemo } from "./liquid-glass";
import { LiquidPayPreview } from "@/components/showcase/liquid-pay-preview";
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

/** Demos that paint their own backdrop: callers drop the well padding and let them fill it. */
const FULL_BLEED_SLUGS = new Set(["liquid-glass"]);
export function isFullBleed(slug: string) {
  return FULL_BLEED_SLUGS.has(slug);
}

interface ComponentPreviewProps {
  slug: string;
  compact?: boolean;
  spotlight?: boolean;
  /** Fill the parent edge to edge (only for isFullBleed slugs). */
  bleed?: boolean;
  stroke?: StudioStroke;
  color?: StudioColor;
  scale?: number;
  replayKey?: number;
  signatureConfig?: SignatureConfig;
  creditCardConfig?: CreditCardConfig;
  onCreditCardFlip?: (flipped: boolean) => void;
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
    case "calendar-schedule":
      return "w-full max-w-[980px]";
    case "activity-rings":
    case "radar-comparison":
    case "spotlight-command":
      return "w-full max-w-[550px]";
    case "glass-controls":
      return "w-full max-w-[480px]";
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
    case "menubar":
    case "separator":
    case "scroll-area":
      return "w-full max-w-[270px]";
    case "drawer":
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
    case "inline-citations":
    case "genie-viewer":
    case "genie-menu":
    case "reviewer-select":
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
    case "contributions-skyline":
      return "w-full max-w-[760px]";
    case "signature":
      return "w-full max-w-[460px]";
    case "motion-button":
    case "floating-input":
    case "motion-dropdown":
    case "flip-calendar":
    case "range-selector":
    case "motion-switch":
      return "w-full max-w-[380px]";
    case "rolling-counter":
      return "w-full max-w-[360px]";
    case "button-with-icon":
    case "stars-button":
      return "w-fit";
    case "selection-frame":
      return "w-full max-w-[520px]";
    case "status-badges":
      return "w-full max-w-[520px]";
    case "logo-grid":
      return "w-full max-w-[820px]";
    case "notification-pill":
      return "w-full max-w-[360px]";
    case "activity-toasts":
      return "w-full max-w-[460px]";
    case "bending-toc":
      return "w-full max-w-[320px]";
    case "isometric-sales-chart":
      return "w-full max-w-[440px]";
    case "avatar-status-picker":
      return "w-full max-w-[380px]";
    case "ai-effort-slider":
      return "w-full max-w-[440px]";
    case "merge-pr-button":
    case "review-pr-button":
    case "voice-record-button":
      return "w-full max-w-[400px]";
    case "music-player":
      return "w-full max-w-[420px]";
    case "wallet":
      return "w-full max-w-[460px]";
    case "progress-bars":
      return "w-full max-w-[460px]";
    case "text-reveal":
    case "text-stagger":
    case "text-blur":
    case "text-scramble":
    case "text-typewriter":
    case "text-wave":
      return "w-full max-w-[460px]";
    case "bookshelf":
      return "w-full max-w-[580px]";
    case "word-swap":
    case "line-map":
    case "toast-stack":
    case "balance-card":
    case "swap-widget":
      return "w-full max-w-[400px]";
    case "install-command":
    case "editor-toolbar":
    case "signature-pad":
    case "delivery-tracker":
    case "coverage-scanner":
      return "w-full max-w-[480px]";
    case "profile-card":
    case "testimonial":
      return "w-full max-w-[640px]";
    case "file-dropzone":
    case "text-animations":
    case "book-3d":
      return "w-full max-w-[420px]";
    case "image-carousel":
    case "animated-buttons":
      return "w-full max-w-[560px]";
    case "event-calendar":
      return "w-full max-w-[820px]";
    case "live-orb":
      return "w-full max-w-[600px]";
    case "ai-orb":
      return "w-full max-w-[480px]";
    case "animated-table":
    case "code-diff":
      return "w-full max-w-[580px]";
    case "hairline-phone":
    case "hairline-music-pod":
    case "iphone-mockup":
    case "samsung-mockup":
    case "airpods-mockup":
      return "w-full max-w-[320px]";
    case "hairline-macbook":
    case "hairline-cube":
    case "tablet-mockup":
      return "w-full max-w-[380px]";
    case "macbook-mockup":
    case "duo-mockup":
      return "w-full max-w-[460px]";
    case "hairline-bar-chart-3d":
    case "hairline-globe":
      return "w-full max-w-[720px]";
    case "iphone-frame":
      return "w-full max-w-[340px]";
    case "ipad-frame":
      return "w-full max-w-[600px]";
    case "macbook-frame":
    case "browser-frame":
    case "terminal-frame":
      return "w-full max-w-[720px]";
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
  bleed = false,
  stroke = "bevel",
  color = "neutral",
  scale = 100,
  replayKey = 0,
  signatureConfig,
  creditCardConfig,
  onCreditCardFlip,
}: ComponentPreviewProps) {
  const isWorkbench = !compact && !spotlight;
  const accentHex =
    isWorkbench && color !== "neutral" ? COLOR_HEX_MAP[color] : undefined;

  const compactWrap = (node: React.ReactNode, widthCls = "w-[320px] scale-[0.76]") =>
    compact ? <div className={`origin-center ${widthCls} flex justify-center`}>{node}</div> : node;

  function renderSotComponent() {
    switch (slug) {
      case "activity-rings":
        return compactWrap(<ActivityRings />, "w-[320px] scale-[0.7]");
      case "radar-comparison":
        return compactWrap(<RadarComparison />, "w-[280px] scale-[0.56]");
      case "calendar-schedule":
        return compactWrap(<CalendarSchedule />, "w-[600px] scale-[0.39]");
      case "model-picker":
        return <ModelPicker />;
      case "spotlight-command":
        return compactWrap(<SpotlightCommand />, "w-[350px] scale-[0.6]");
      case "notification-center":
        return <NotificationCenter />;
      case "liquid-pay-button":
        return <LiquidPayPreview compact={compact} />;
      case "glass-controls":
        return <GlassControls />;
      /* --------------------- Composed Flagships (5) ---------------------- */
      case "liquid-glass":
        if (bleed) {
          return (
            <div className="h-full w-full">
              <LiquidGlassDemo fill compact={compact && !spotlight} tint={accentHex} />
            </div>
          );
        }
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

      /* ------------------------ Motion Primitives (6) -------------------- */
      case "motion-button":
        return compactWrap(<MotionButtonDemo switcher={!compact} initial="morph" />, "w-[260px] scale-[0.9]");
      case "floating-input":
        return compactWrap(<FloatingInputDemo switcher={!compact} />, "w-[260px] scale-[0.9]");
      case "motion-dropdown":
        return compactWrap(<MotionDropdownDemo switcher={!compact} initial="multi" />, "w-[260px] scale-[0.8]");
      case "flip-calendar":
        return compactWrap(<FlipCalendarDemo switcher={!compact} />, "w-[280px] scale-[0.62]");
      case "range-selector":
        return compactWrap(<RangeSelectorDemo switcher={!compact} />, "w-[300px] scale-[0.66]");
      case "motion-switch":
        return compactWrap(<MotionSwitchDemo switcher={!compact} initial="daynight" />, "w-[220px] scale-[0.95]");
      case "file-dropzone":
        return compactWrap(<FileDropzoneDemo compact={compact} />, "w-[300px] scale-[0.8]");
      case "text-animations":
        return compactWrap(<TextAnimationsDemo compact={compact} initial="blur" />, "w-[320px] scale-[0.72]");
      case "image-carousel":
        return compactWrap(<ImageCarouselDemo switcher={!compact} />, "w-[340px] scale-[0.66]");
      case "animated-table":
        return compactWrap(<AnimatedTableDemo compact={compact} />, "w-[440px] scale-[0.62]");
      case "book-3d":
        return compactWrap(<Book3DDemo compact={compact} />, "w-[300px] scale-[0.62]");
      case "button-with-icon":
        return compactWrap(<ButtonWithIconDemo />, "w-[240px] scale-[0.9]");
      case "credit-card":
        return compact ? (
          compactWrap(<CreditCard compact />, "w-[330px] scale-[0.74]")
        ) : (
          <CreditCard config={creditCardConfig} onToggleFlip={onCreditCardFlip} />
        );
      case "thermal-heatmap":
        return compact ? compactWrap(<ThermalHeatmap compact />, "w-[360px] scale-[0.82]") : <ThermalHeatmap />;
      case "image-compare":
        return compact ? compactWrap(<ImageCompare compact />, "w-[320px] scale-[0.76]") : <ImageCompare />;
      case "emoji-reactor":
        return compact ? compactWrap(<EmojiReactor compact />, "w-[320px] scale-[0.84]") : <EmojiReactor />;
      case "tick-slider":
        return compact ? compactWrap(<TickSlider />, "w-[300px] scale-[0.9]") : <TickSlider />;
      case "scroll-text-reveal":
        return compact ? compactWrap(<ScrollTextReveal compact />, "w-[400px] scale-[0.76]") : <ScrollTextReveal />;
      case "paragraph-mask-reveal":
        return compact ? compactWrap(<ParagraphMaskReveal compact />, "w-[360px] scale-[0.82]") : <ParagraphMaskReveal />;
      case "scroll-highlight-paragraph":
        return compact ? compactWrap(<ScrollHighlightParagraph compact />, "w-[380px] scale-[0.8]") : <ScrollHighlightParagraph />;
      case "split-headline-flip":
        return compact ? compactWrap(<SplitHeadlineFlip compact />, "w-[320px] scale-[0.88]") : <SplitHeadlineFlip />;
      case "scroll-velocity-marquee":
        return compact ? compactWrap(<ScrollVelocityMarquee compact />, "w-[440px] scale-[0.8]") : <ScrollVelocityMarquee />;
      case "magnetic-proximity-text":
        return compact ? compactWrap(<MagneticProximityText compact />, "w-[340px] scale-[0.86]") : <MagneticProximityText />;
      case "text-reveal":
        return compactWrap(<LoopingText effect="reveal" />, "w-[380px] scale-[0.72]");
      case "text-stagger":
        return compactWrap(<LoopingText effect="stagger" />, "w-[380px] scale-[0.72]");
      case "text-blur":
        return compactWrap(<LoopingText effect="blur" />, "w-[380px] scale-[0.72]");
      case "text-scramble":
        return compactWrap(<LoopingText effect="scramble" />, "w-[380px] scale-[0.72]");
      case "text-typewriter":
        return compactWrap(<LoopingText effect="typewriter" />, "w-[380px] scale-[0.72]");
      case "text-wave":
        return compactWrap(<LoopingText effect="wave" />, "w-[380px] scale-[0.72]");
      case "bookshelf":
        return compactWrap(<Bookshelf />, "w-[560px] scale-[0.46]");
      case "word-swap":
        return compactWrap(<WordSwap />, "w-[320px] scale-[0.7]");
      case "line-map":
        return compactWrap(<LineMap />, "w-[260px] scale-[0.5]");
      case "install-command":
        return compactWrap(<InstallCommand />, "w-[420px] scale-[0.66]");
      case "stars-button":
        return compactWrap(<StarsButton />, "w-[200px] scale-[0.85]");
      case "selection-frame":
        return compactWrap(<SelectionFrameDemo compact />, "w-[440px] scale-[0.62]");
      case "status-badges":
        return compact ? compactWrap(<StatusBadgesDemo compact />, "w-[440px] scale-[0.6]") : <StatusBadgesDemo />;
      case "logo-grid":
        return compact ? compactWrap(<LogoGridDemo compact variant="cells" />, "w-[640px] scale-[0.42]") : <LogoGridDemo />;
      case "notification-pill":
        return compact ? compactWrap(<NotificationPillDemo compact />, "w-[260px] scale-[0.9]") : <NotificationPillDemo />;
      case "activity-toasts":
        return compact ? compactWrap(<ActivityToastsDemo compact />, "w-[360px] scale-[0.68]") : <ActivityToastsDemo />;
      case "bending-toc":
        return compact ? compactWrap(<BendingTocDemo compact />, "w-[220px] scale-[0.72]") : <BendingTocDemo />;
      case "isometric-sales-chart":
        return compact ? compactWrap(<IsometricSalesChartDemo compact />, "w-[390px] scale-[0.58]") : <IsometricSalesChartDemo />;
      case "avatar-status-picker":
        return compact ? compactWrap(<AvatarStatusPickerDemo compact />, "w-[280px] scale-[0.82]") : <AvatarStatusPickerDemo />;
      case "ai-effort-slider":
        return compact ? compactWrap(<AiEffortSliderDemo compact />, "w-[420px] scale-[0.64]") : <AiEffortSliderDemo />;
      case "merge-pr-button":
        return compact ? compactWrap(<MergePrButtonDemo compact />, "w-[260px] scale-[0.9]") : <MergePrButtonDemo />;
      case "review-pr-button":
        return compact ? compactWrap(<ReviewPrButtonDemo compact />, "w-[260px] scale-[0.9]") : <ReviewPrButtonDemo />;
      case "voice-record-button":
        return compact ? compactWrap(<VoiceRecordButtonDemo compact />, "w-[340px] scale-[0.8]") : <VoiceRecordButtonDemo />;
      case "music-player":
        return compact ? compactWrap(<MusicPlayerDemo compact />, "w-[380px] scale-[0.62]") : <MusicPlayerDemo />;
      case "wallet":
        return compact ? compactWrap(<WalletDemo compact />, "w-[360px] scale-[0.6]") : <WalletDemo />;
      case "progress-bars":
        return compact ? compactWrap(<ProgressBarsDemo compact />, "w-[380px] scale-[0.56]") : <ProgressBarsDemo />;
      case "editor-toolbar":
        return compactWrap(<EditorToolbar />, "w-[420px] scale-[0.62]");
      case "toast-stack":
        return compactWrap(<ToastStack />, "w-[300px] scale-[0.6]");
      case "coverage-scanner":
        return compactWrap(<CoverageScanner />, "w-[440px] scale-[0.56]");
      case "profile-card":
        return compactWrap(<ProfileCardsDemo />, "w-[640px] scale-[0.4]");
      case "balance-card":
        return compactWrap(<BalanceCard />, "w-[340px] scale-[0.6]");
      case "swap-widget":
        return compactWrap(<SwapWidget />, "w-[380px] scale-[0.5]");
      case "delivery-tracker":
        return compactWrap(<DeliveryTracker />, "w-[440px] scale-[0.56]");
      case "signature-pad":
        return compactWrap(<SignaturePad />, "w-[440px] scale-[0.56]");
      case "testimonial":
        return compactWrap(<TestimonialSpotlight />, "w-[560px] scale-[0.46]");
      case "animated-buttons":
        return compactWrap(<AnimatedButtonsDemo compact={compact} />, "w-[520px] scale-[0.56]");
      case "event-calendar":
        return compactWrap(<EventCalendarDemo compact={compact} />, "w-[720px] scale-[0.4]");
      case "live-orb":
        return compactWrap(<LiveOrbDemo compact={compact} />, "w-[440px] scale-[0.6]");
      case "ai-orb":
        return compactWrap(<AiOrbDemo compact={compact} />, "w-[260px] scale-[0.72]");
      case "code-diff":
        return compactWrap(<CodeDiffDemo />, "w-[460px] scale-[0.56]");

      /* ----------------------------- Mockups (15) ----------------------------- */
      case "macbook-frame":
        return compactWrap(<MacbookFrameDemo compact={compact} />, "w-[420px] scale-[0.62]");
      case "iphone-frame":
        return compactWrap(<IphoneFrameDemo compact={compact} />, "w-[220px] scale-[0.5]");
      case "ipad-frame":
        return compactWrap(<IpadFrameDemo compact={compact} />, "w-[360px] scale-[0.66]");
      case "browser-frame":
        return compactWrap(<BrowserFrameDemo compact={compact} />, "w-[520px] scale-[0.5]");
      case "terminal-frame":
        return compactWrap(<TerminalFrameDemo compact={compact} />, "w-[460px] scale-[0.56]");
      case "hairline-macbook":
        return compactWrap(<HairlineMacbookDemo compact={compact} />, "w-[260px] scale-[0.62]");
      case "hairline-phone":
        return compactWrap(<HairlinePhoneDemo compact={compact} />, "w-[200px] scale-[0.5]");
      case "hairline-music-pod":
        return compactWrap(<HairlineMusicPodDemo compact={compact} />, "w-[220px] scale-[0.56]");
      case "hairline-cube":
        return compactWrap(<HairlineCubeDemo compact={compact} />, "w-[220px] scale-[0.6]");
      case "hairline-globe":
        return compactWrap(<HairlineGlobeDemo compact={compact} />, "w-[260px] scale-[0.62]");
      case "hairline-bar-chart-3d":
        return compactWrap(<HairlineBarChart3DDemo compact={compact} />, "w-[360px] scale-[0.56]");
      case "tablet-mockup":
        return compactWrap(<TabletMockupDemo compact={compact} />, "w-[280px] scale-[0.56]");
      case "macbook-mockup":
        return compactWrap(<MacbookMockupDemo compact={compact} />, "w-[300px] scale-[0.52]");
      case "iphone-mockup":
        return compactWrap(<IphoneMockupDemo compact={compact} />, "w-[220px] scale-[0.46]");
      case "samsung-mockup":
        return compactWrap(<SamsungMockupDemo compact={compact} />, "w-[220px] scale-[0.46]");
      case "duo-mockup":
        return compactWrap(<DuoMockupDemo compact={compact} />, "w-[300px] scale-[0.5]");
      case "airpods-mockup":
        return compactWrap(<AirpodsMockupDemo compact={compact} />, "w-[240px] scale-[0.62]");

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
      case "inline-citations":
        return compactWrap(<InlineCitationsDemo compact={compact} />, "w-[520px] scale-[0.86]");
      case "genie-viewer":
        return compactWrap(<GenieViewerDemo compact={compact} />, "w-[420px] scale-[0.68]");
      case "genie-menu":
        return compactWrap(<GenieMenuDemo compact={compact} switcher={!compact} />, "w-[300px] scale-[0.76]");
      case "reviewer-select":
        return compactWrap(<ReviewerSelectDemo compact={compact} switcher={!compact} />, "w-[380px] scale-[0.86]");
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

      /* ---------------------------- Charts (7) ---------------------------- */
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
      case "contributions-skyline":
        return compactWrap(<ContributionsSkyline bare />, "w-[640px] scale-[0.62]");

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
        return compactWrap(<DrawerDemo />, "w-[300px] scale-[0.72]");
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
        return compactWrap(<CodeBlockDemo />, "w-[440px] scale-[0.8]");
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
      } ${bleed ? "h-full" : ""}`}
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
