"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ButtonDemo,
  InputDemo,
  SegmentedDemo,
  SliderDemo,
  StatusBadgeDemo,
  SwitchDemo,
} from "@/components/showcase/explore-demos";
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
  ImageCarouselDemo,
  LoopingText,
} from "@/components/showcase/media-primitives";
import {
  BalanceCard,
  DeliveryTracker,
  ProfileCardsDemo,
  SignaturePad,
  SwapWidget,
} from "@/components/showcase/motion-cards";
import {
  EditorToolbar,
  InstallCommand,
  StarsButton,
  ToastStack,
  TocMinimap,
  WordSwap,
} from "@/components/showcase/motion-text-dev";
import { AiOrbDemo } from "@/components/showcase/ai-extras";
import { GenieMenuDemo } from "@/components/showcase/genie-menu";
import { GenieViewerDemo } from "@/components/showcase/genie-viewer";
import { ReviewerSelectDemo } from "@/components/showcase/reviewer-select";
import { SelectionFrameDemo } from "@/components/showcase/selection-frame";
import { StatusBadgesDemo } from "@/components/showcase/status-badges";
import { LogoGridDemo } from "@/components/showcase/logo-grid";
import { NotificationPillDemo } from "@/components/showcase/notification-pill";
import { MusicPlayerDemo } from "@/components/showcase/music-player";
import { ProgressBarsDemo } from "@/components/showcase/progress-bars";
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
import { GooeyHoverDemo } from "@/components/ui/gooey-hover";
import { LiquidGlassDemo } from "@/components/ui/liquid-glass";
import { RollingCounterDemo } from "@/components/ui/rolling-counter";
import { SignatureDemo } from "@/components/ui/signature";
import ThemeToggleControl from "@/components/ui/theme-toggle";
import ButtonWithIconDemo from "@/components/ui/button-witn-icon";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import SectionHeader from "./section-header";

type Category = "all" | "motion" | "text" | "media" | "3d" | "mockups" | "cards" | "controls" | "inputs" | "feedback";

const filterTabs: readonly { id: Category; label: string }[] = [
  { id: "motion", label: "Motion" },
  { id: "text", label: "Text" },
  { id: "media", label: "Media" },
  { id: "3d", label: "3D" },
  { id: "mockups", label: "Mockups" },
  { id: "cards", label: "Cards" },
  { id: "all", label: "All" },
  { id: "controls", label: "Controls" },
  { id: "inputs", label: "Inputs" },
  { id: "feedback", label: "Feedback" },
];

export default function Explore() {
  const [category, setCategory] = useState<Category>("motion");

  const cards: {
    slug: string;
    title: string;
    category: Exclude<Category, "all">;
    description: string;
    preview: React.ReactNode;
    tall?: boolean;
    wide?: boolean;
    bleed?: boolean;
  }[] = [
    {
      slug: "motion-button",
      title: "Motion Button",
      category: "motion",
      description: "Magnetic, hold-to-confirm, morph and shine variants.",
      preview: <MotionButtonDemo initial="morph" />,
      tall: true,
    },
    {
      slug: "floating-input",
      title: "Floating Input",
      category: "motion",
      description: "Traced outline, scramble password, shake validation, ⌘K search.",
      preview: <FloatingInputDemo />,
      tall: true,
    },
    {
      slug: "range-selector",
      title: "Range Selector",
      category: "motion",
      description: "Apple-style timeframe pill and dual-thumb histogram slider.",
      preview: <RangeSelectorDemo />,
      tall: true,
    },
    {
      slug: "flip-calendar",
      title: "Flip Calendar",
      category: "motion",
      description: "Directional month slides and a stretchy range band.",
      preview: <FlipCalendarDemo />,
      tall: true,
    },
    {
      slug: "motion-dropdown",
      title: "Motion Dropdown",
      category: "motion",
      description: "Spring-open list, gliding highlight, animated chips.",
      preview: <MotionDropdownDemo initial="multi" />,
      tall: true,
    },
    {
      slug: "motion-switch",
      title: "Motion Switch",
      category: "motion",
      description: "iOS squish, day/night scene and X-to-check morph.",
      preview: <MotionSwitchDemo initial="daynight" />,
      tall: true,
    },
    {
      slug: "genie-menu",
      title: "Genie Floating Menu",
      category: "motion",
      description: "3-dot contextual action menu that unfurls and docks through a curved S-bezier genie funnel.",
      preview: <GenieMenuDemo />,
      tall: true,
    },
    {
      slug: "reviewer-select",
      title: "Reviewer Input Bar",
      category: "motion",
      description: "Multi-chip reviewer combobox with removable avatars, edge-masked directory, and genie dropdown mode.",
      preview: <ReviewerSelectDemo />,
      tall: true,
      wide: true,
    },
    {
      slug: "genie-viewer",
      title: "Genie Image Viewer",
      category: "motion",
      description: "macOS Dock S-curve genie warp funneling 5 bottom thumbnails into a 4:3 preview stage.",
      preview: <GenieViewerDemo />,
      tall: true,
      wide: true,
    },
    {
      slug: "selection-frame",
      title: "Selection Frame",
      category: "motion",
      description: "Figma-style selection box with handles, radius badge and a live size ruler.",
      preview: <SelectionFrameDemo />,
      tall: true,
      wide: true,
    },
    {
      slug: "notification-pill",
      title: "Notification Pill",
      category: "motion",
      description: "Bell pill with a gooey count bubble that squeezes out, dips in and rings.",
      preview: <NotificationPillDemo />,
      tall: true,
    },
    {
      slug: "music-player",
      title: "Music Player",
      category: "motion",
      description: "Last-played chip that pours into a player card with cover art, play/pause and a scrubbable bar.",
      preview: <MusicPlayerDemo />,
      tall: true,
    },
    {
      slug: "status-badges",
      title: "Status Badges",
      category: "feedback",
      description: "Soft-tinted status pills with looping icons and a live morphing badge.",
      preview: <StatusBadgesDemo />,
      tall: true,
      wide: true,
    },
    {
      slug: "progress-bars",
      title: "Progress Bars",
      category: "feedback",
      description: "Linear, striped, segmented, tooltip and ring progress with rolling values.",
      preview: <ProgressBarsDemo />,
      tall: true,
    },
    {
      slug: "logo-grid",
      title: "Logo Grid",
      category: "cards",
      description: "Partner logo cloud: glowing rounded tiles or hairline grid with + markers.",
      preview: <LogoGridDemo />,
      tall: true,
      wide: true,
    },
    {
      slug: "liquid-glass",
      title: "Liquid Glass",
      category: "media",
      description: "Optical glass surface with refraction, dispersion and specular bevels.",
      preview: <LiquidGlassDemo fill />,
      tall: true,
      wide: true,
      bleed: true,
    },
    {
      slug: "gooey-hover",
      title: "Gooey Hover",
      category: "motion",
      description: "SVG metaball tooltip that fuses trigger pills into preview cards.",
      preview: <GooeyHoverDemo bare />,
      tall: true,
    },
    {
      slug: "rolling-counter",
      title: "Rolling Counter",
      category: "controls",
      description: "Odometer stepper with sliding digits and press-and-hold repeat.",
      preview: <RollingCounterDemo bare />,
      tall: true,
    },
    {
      slug: "signature",
      title: "Signature",
      category: "text",
      description: "Calligraphy reveal: nib outline first, then a masked ink fill.",
      preview: <SignatureDemo bare />,
      tall: true,
    },
    {
      slug: "theme-toggle",
      title: "Theme Toggle",
      category: "controls",
      description: "View Transitions theme switch with seven reveal effects.",
      preview: <ThemeToggleControl align="left" />,
    },
    {
      slug: "file-dropzone",
      title: "File Dropzone",
      category: "media",
      description: "Drag-and-drop upload with typed file icons and live progress.",
      preview: <FileDropzoneDemo />,
      tall: true,
    },
    {
      slug: "book-3d",
      title: "3D Book",
      category: "3d",
      description: "CSS 3D book that tilts to the pointer and opens its cover.",
      preview: <Book3DDemo />,
      tall: true,
    },
    {
      slug: "ai-orb",
      title: "WebGL Orb",
      category: "3d",
      description: "Noisy gradient sphere rendered in a fragment shader.",
      preview: <AiOrbDemo />,
      tall: true,
    },
    {
      slug: "macbook-frame",
      title: "MacBook Frame",
      category: "mockups",
      description: "Flat MacBook Pro with notch and aluminium base. Takes any screen.",
      preview: <MacbookFrameDemo />,
      tall: true,
      wide: true,
    },
    {
      slug: "iphone-frame",
      title: "iPhone Frame",
      category: "mockups",
      description: "Flat iPhone with island, status bar and side keys.",
      preview: <IphoneFrameDemo />,
      tall: true,
    },
    {
      slug: "ipad-frame",
      title: "iPad Frame",
      category: "mockups",
      description: "Flat iPad Pro in portrait or landscape.",
      preview: <IpadFrameDemo />,
      tall: true,
    },
    {
      slug: "browser-frame",
      title: "Browser Frame",
      category: "mockups",
      description: "Browser window with address bar, solid or glass.",
      preview: <BrowserFrameDemo />,
      tall: true,
      wide: true,
    },
    {
      slug: "terminal-frame",
      title: "Terminal Frame",
      category: "mockups",
      description: "Terminal window that types out a CLI session.",
      preview: <TerminalFrameDemo />,
      tall: true,
      wide: true,
    },
    {
      slug: "macbook-mockup",
      title: "MacBook Mockup",
      category: "mockups",
      description: "Aluminium laptop whose lid springs open on a blank display.",
      preview: <MacbookMockupDemo />,
      tall: true,
    },
    {
      slug: "iphone-mockup",
      title: "iPhone Mockup",
      category: "mockups",
      description: "Titanium frame, dynamic island and camera plateau. Click to flip.",
      preview: <IphoneMockupDemo />,
      tall: true,
    },
    {
      slug: "samsung-mockup",
      title: "Samsung Phone Mockup",
      category: "mockups",
      description: "Flat frame, punch-hole display and floating camera rings.",
      preview: <SamsungMockupDemo />,
      tall: true,
    },
    {
      slug: "tablet-mockup",
      title: "Tablet Mockup",
      category: "mockups",
      description: "Thin-bezel tablet that spins to portrait on click.",
      preview: <TabletMockupDemo />,
      tall: true,
    },
    {
      slug: "airpods-mockup",
      title: "AirPods Mockup",
      category: "mockups",
      description: "Glossy case: lid hinges back, buds pop out, battery pills rise.",
      preview: <AirpodsMockupDemo />,
      tall: true,
    },
    {
      slug: "hairline-macbook",
      title: "Hairline MacBook",
      category: "mockups",
      description: "Line-art laptop with hairline and filled styles.",
      preview: <HairlineMacbookDemo />,
      tall: true,
    },
    {
      slug: "hairline-phone",
      title: "Hairline Phone",
      category: "mockups",
      description: "Line-art phone that wakes on hover and flips on click.",
      preview: <HairlinePhoneDemo />,
      tall: true,
    },
    {
      slug: "hairline-music-pod",
      title: "Hairline Music Pod",
      category: "mockups",
      description: "Spin the click wheel to scroll, press the center to play.",
      preview: <HairlineMusicPodDemo />,
      tall: true,
    },
    {
      slug: "hairline-cube",
      title: "Hairline Cube",
      category: "mockups",
      description: "Wireframe cuboid you can reshape, subdivide and spin.",
      preview: <HairlineCubeDemo />,
      tall: true,
    },
    {
      slug: "duo-mockup",
      title: "Dual-Screen Phone",
      category: "mockups",
      description: "Seamless book-style fold: closed, back, peek, book, flat, tent and laptop.",
      preview: <DuoMockupDemo />,
      tall: true,
      wide: true,
    },
    {
      slug: "image-carousel",
      title: "Image Carousel",
      category: "media",
      description: "Swipeable parallax slides, or a WebGL noise-displacement transition.",
      preview: <ImageCarouselDemo />,
      tall: true,
      wide: true,
    },
    {
      slug: "animated-table",
      title: "Animated Table",
      category: "media",
      description: "FLIP sorting, selection, filter and expandable rows.",
      preview: <AnimatedTableDemo />,
      tall: true,
      wide: true,
    },
    {
      slug: "text-reveal",
      title: "Text Reveal",
      category: "text",
      description: "Masked slide-up reveal.",
      preview: <LoopingText effect="reveal" />,
    },
    {
      slug: "text-stagger",
      title: "Letter Stagger",
      category: "text",
      description: "Letters spring in one by one.",
      preview: <LoopingText effect="stagger" />,
    },
    {
      slug: "text-blur",
      title: "Blur In",
      category: "text",
      description: "Words sharpen out of a blur.",
      preview: <LoopingText effect="blur" />,
    },
    {
      slug: "text-scramble",
      title: "Scramble",
      category: "text",
      description: "Glyphs decode into the line.",
      preview: <LoopingText effect="scramble" />,
    },
    {
      slug: "text-typewriter",
      title: "Typewriter",
      category: "text",
      description: "Typed out with a blinking caret.",
      preview: <LoopingText effect="typewriter" />,
    },
    {
      slug: "text-wave",
      title: "Wave",
      category: "text",
      description: "A ripple that runs along the letters.",
      preview: <LoopingText effect="wave" />,
    },
    {
      slug: "bookshelf",
      title: "Bookshelf",
      category: "3d",
      description: "Wooden shelf of cloth-bound books that lift on hover and turn to show their cover on click.",
      preview: <Bookshelf />,
      tall: true,
      wide: true,
    },
    {
      slug: "word-swap",
      title: "Word Swap",
      category: "text",
      description: "Rotating word with springy letter stagger and an elastic width.",
      preview: <WordSwap />,
      tall: true,
    },
    {
      slug: "toc-minimap",
      title: "TOC Minimap",
      category: "media",
      description: "Table of contents with fisheye tick marks that follow the pointer.",
      preview: <TocMinimap />,
      tall: true,
    },
    {
      slug: "balance-card",
      title: "Balance Card",
      category: "cards",
      description: "Rolling-digit balance with top up, transfer and currency flip.",
      preview: <BalanceCard />,
      tall: true,
    },
    {
      slug: "signature-pad",
      title: "Signature Pad",
      category: "cards",
      description: "Draw with pressure-ish strokes, or let it write itself.",
      preview: <SignaturePad />,
      tall: true,
    },
    {
      slug: "swap-widget",
      title: "Swap Widget",
      category: "cards",
      description: "Token swap with sliding tabs, flipping panels and rolling quotes.",
      preview: <SwapWidget />,
      tall: true,
    },
    {
      slug: "delivery-tracker",
      title: "Delivery Tracker",
      category: "cards",
      description: "Live order progress with a glowing rail, popping steps and ETA.",
      preview: <DeliveryTracker />,
      tall: true,
    },
    {
      slug: "profile-card",
      title: "Profile Card",
      category: "cards",
      description: "Light and dark profile cards with animated banners and counting stats.",
      preview: <ProfileCardsDemo />,
      tall: true,
      wide: true,
    },
    {
      slug: "install-command",
      title: "Install Command",
      category: "controls",
      description: "Package-manager tabs with a typed command and copy morph.",
      preview: <InstallCommand />,
      tall: true,
    },
    {
      slug: "stars-button",
      title: "Stars Button",
      category: "controls",
      description: "Star count with a springy tooltip, rolling digits and a burst.",
      preview: <StarsButton />,
      tall: true,
    },
    {
      slug: "editor-toolbar",
      title: "Editor Toolbar",
      category: "controls",
      description: "Grouped formatting toolbar with undo history and an AI rewrite.",
      preview: <EditorToolbar />,
      tall: true,
    },
    {
      slug: "toast-stack",
      title: "Toast Stack",
      category: "feedback",
      description: "Stacked answer toasts that spring forward as the front one leaves.",
      preview: <ToastStack />,
      tall: true,
    },
    {
      slug: "button-with-icon",
      title: "Button with Icon",
      category: "controls",
      description: "shadcn Button whose arrow chip slides across on hover.",
      preview: <ButtonWithIconDemo />,
    },
    {
      slug: "button",
      title: "Button",
      category: "controls",
      description: "Tactile primary & secondary beveled triggers.",
      preview: <ButtonDemo />,
    },
    {
      slug: "switch",
      title: "Switch",
      category: "controls",
      description: "Accessible binary toggle with sculpted thumb.",
      preview: <SwitchDemo />,
    },
    {
      slug: "segmented-control",
      title: "Segmented",
      category: "controls",
      description: "Recessed rail with smoothly sliding beveled thumb.",
      preview: <SegmentedDemo />,
    },
    {
      slug: "input",
      title: "Input",
      category: "inputs",
      description: "Recessed text field with inline keycap hint.",
      preview: <InputDemo />,
    },
    {
      slug: "slider",
      title: "Slider",
      category: "inputs",
      description: "Smooth range track with live mono readout.",
      preview: <SliderDemo />,
    },
    {
      slug: "badge",
      title: "Status Badge",
      category: "feedback",
      description: "Click to cycle live tactile pill states.",
      preview: <StatusBadgeDemo />,
    },
  ];

  const visibleCards =
    category === "all"
      ? cards
      : cards.filter((card) => card.category === category);

  const narrowCards = visibleCards.filter((card) => !card.wide);
  const wideCards = visibleCards.filter((card) => card.wide);

  const renderCard = (card: (typeof cards)[number]) => (
    <article
      key={card.slug}
      className="flat-card group relative min-w-0 rounded-[16px]"
    >
      <div className="flex h-full flex-col justify-between p-3.5">
        <div
          className={`flat-well flex items-center justify-center rounded-[10px] ${
            card.bleed ? "overflow-hidden" : `px-4 ${card.tall ? "min-h-28 py-5" : "h-28"}`
          }`}
        >
          {card.preview}
        </div>

        <div className="mt-3.5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-[13px] font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
                {card.title}
              </h3>
              <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                {card.category}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {card.description}
            </p>
          </div>

          <Link
            href={`/components/${card.slug}`}
            className="shrink-0 cursor-pointer text-[11px] font-medium text-zinc-600 underline decoration-zinc-400/80 decoration-dotted underline-offset-[4px] transition-colors duration-200 hover:text-zinc-950 hover:decoration-zinc-950 dark:text-zinc-400 dark:decoration-zinc-500/80 dark:hover:text-zinc-50 dark:hover:decoration-zinc-100"
          >
            Discover more
          </Link>
        </div>
      </div>
    </article>
  );

  return (
    <section
      id="components"
      className="w-full scroll-mt-24 px-4 py-12 sm:px-0"
    >
      <div className="mx-auto max-w-4xl px-0 sm:px-4">
        <SectionHeader
          index="01"
          eyebrow="Components"
          count="primitives + signature"
          title="Components you can feel"
          description="Everyday primitives with a tactile bevel, plus signature pieces like liquid glass and gooey hovers."
          href="/components?category=primitives"
          cta="Explore all components"
        />

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[13px] font-medium tracking-tight text-zinc-950 dark:text-zinc-50">
            Primitives
          </h3>
          <SegmentedTabs
            options={filterTabs}
            value={category}
            onChange={setCategory}
            ariaLabel="Filter components"
          />
        </div>

        {/* Bottom padding (not margin) on each masonry item: margins collapse at
            the end of a column, which left the wide cards below only ~4px away. */}
        <div className="columns-1 gap-4 sm:columns-2">
          {narrowCards.map((card) => (
            <div key={card.slug} className="break-inside-avoid pb-4">
              {renderCard(card)}
            </div>
          ))}
        </div>
        {wideCards.length > 0 && (
          <div className="space-y-4">{wideCards.map((card) => renderCard(card))}</div>
        )}

      </div>
    </section>
  );
}
