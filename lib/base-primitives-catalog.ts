import type {
  ComponentCategory,
  ComponentItem,
  PropDoc,
} from "./components-catalog";
import { PRIMITIVE_USAGE } from "./primitive-usage";

interface PrimitiveSeed {
  slug: string;
  name: string;
  category?: ComponentCategory;
  subCategory: string;
  description: string;
  isNew?: boolean;
  props?: readonly PropDoc[];
  relatedSlugs: readonly [string, string, string];
  example?: { from: string; component: string; props?: string; defaultImport?: boolean };
  sourceCode?: string;
  usageCode?: string;
}

function makeItem(seed: PrimitiveSeed): ComponentItem {
  const pascal = seed.name
    .replace(/^(\d+[A-Za-z]*)\s+(.*)$/, "$2 $1")
    .replace(/[^a-zA-Z0-9]+/g, "")
    .replace(/^(\d)/, "C$1");
  const component = seed.example?.component ?? pascal;
  return {
    slug: seed.slug,
    name: seed.name,
    category: seed.category ?? "primitives",
    subCategory: seed.subCategory,
    description: seed.description,
    isNew: seed.isNew,
    updatedAt: "December 2026",
    cliSlug: seed.slug,
    defaultFill: "surface",
    usageCode: seed.usageCode ?? PRIMITIVE_USAGE[seed.slug] ?? `"use client";

import ${seed.example?.defaultImport ? component : `{ ${component} }`} from "${seed.example?.from ?? `@/components/compose/${seed.slug}`}";

export function ${pascal}Example() {
  return <${component}${seed.example?.props ? ` ${seed.example.props}` : ""} />;
}`,
    sourceCode: seed.sourceCode ?? "",
    props: seed.props ?? [],
    relatedSlugs: seed.relatedSlugs,
  };
}

const PRIMITIVE_SEEDS: readonly PrimitiveSeed[] = [
  {
    slug: "activity-rings",
    name: "Activity Rings",
    subCategory: "Charts",
    isNew: true,
    description: "Ticked goal rings with a selectable week and quick activity logging.",
    relatedSlugs: ["sales-goal-gauge", "github-heatmap", "segmented-tabs"],
    example: { from: "@/components/showcase/activity-rings", component: "ActivityRings" },
    props: [
      { name: "initialWeek", type: "ActivityWeek", description: "Seven days of starting values in deep work, writing, and reading order." },
    ],
  },
  {
    slug: "radar-comparison",
    name: "Radar Comparison",
    subCategory: "Charts",
    isNew: true,
    description: "An animated radar chart for comparing two profiles across six criteria.",
    relatedSlugs: ["chart", "segmented-tabs", "sales-goal-gauge"],
    example: { from: "@/components/showcase/radar-comparison", component: "RadarComparison" },
    props: [
      { name: "baseline", type: "RadarProfile", description: "Reference profile with six scores." },
      { name: "profiles", type: "readonly RadarProfile[]", description: "Profiles available for comparison." },
      { name: "axes", type: "readonly [string, string, string, string, string, string]", description: "Labels in clockwise order from the top." },
    ],
  },
  {
    slug: "calendar-schedule",
    name: "Calendar Schedule",
    subCategory: "Date & Time",
    isNew: true,
    description: "A timed agenda with week, work-week and day views plus an event editor.",
    relatedSlugs: ["event-calendar", "calendar", "date-picker"],
    example: { from: "@/components/showcase/calendar-schedule", component: "CalendarSchedule" },
    props: [
      { name: "initialDate", type: "string", description: "Starting date as YYYY-MM-DD." },
      { name: "initialEvents", type: "readonly ScheduleEvent[]", description: "Events with UTC dates, start minutes, and durations." },
      { name: "onEventsChange", type: "(events: readonly ScheduleEvent[]) => void", description: "Receives the updated events after a save or delete." },
    ],
  },
  {
    slug: "model-picker",
    name: "Model Picker",
    subCategory: "AI",
    isNew: true,
    description: "A keyboard-navigable model menu with a nested reasoning-effort picker.",
    relatedSlugs: ["dropdown-menu", "prompt-bar", "command"],
    example: { from: "@/components/showcase/model-picker", component: "ModelPicker" },
    props: [
      { name: "onChange", type: "(selection: { model: string; effort: string }) => void", description: "Receives the selected model and reasoning effort." },
    ],
  },
  {
    slug: "spotlight-command",
    name: "Spotlight Command",
    subCategory: "Overlays",
    isNew: true,
    description: "Grouped project commands with search, shortcuts, and keyboard selection.",
    relatedSlugs: ["command", "dialog", "kbd"],
    example: { from: "@/components/showcase/spotlight-command", component: "SpotlightCommand" },
    props: [
      { name: "onAction", type: "(command: string) => void", description: "Called when a command is activated." },
    ],
  },
  {
    slug: "notification-center",
    name: "Notification Center",
    subCategory: "Overlays",
    isNew: true,
    description: "A notification popover with unread filtering, read markers, and bulk actions.",
    relatedSlugs: ["popover", "notification-pill", "toast-stack"],
    example: { from: "@/components/showcase/notification-center", component: "NotificationCenter" },
    props: [
      { name: "initialNotices", type: "readonly Notice[]", description: "Starting list of read and unread notifications." },
    ],
  },
  /* ---------------------------- Crafted (4) ------------------------------ */
  {
    slug: "credit-card",
    example: { from: "@/components/showcase/credit-card", component: "CreditCard" },
    name: "Credit Card",
    category: "composed",
    subCategory: "Cards",
    isNew: true,
    description: "Flippable 3D physical credit card with authentic bank and network logos, metallic EMV chip, live 3D tilt sheen, and full inspector customization.",
    relatedSlugs: ["liquid-pay-button", "balance-card", "liquid-glass"],
    props: [
      {
        name: "config",
        type: "Partial<CreditCardConfig>",
        description: "Customize bank, network, metallic finish, holder, expiry, CVV, masking, and flip state.",
      },
    ],
  },
  {
    slug: "thermal-heatmap",
    example: { from: "@/components/showcase/crafted-widgets", component: "ThermalHeatmap" },
    name: "Thermal Heatmap",
    category: "composed",
    subCategory: "Surface",
    isNew: true,
    description: "Interactive metaball contour density field that reacts to pointer heat with aurora, infrared, and cobalt palettes.",
    relatedSlugs: ["liquid-glass", "gooey-hover", "image-compare"],
    props: [],
  },
  {
    slug: "image-compare",
    example: { from: "@/components/showcase/crafted-widgets", component: "ImageCompare" },
    name: "Image Compare",
    category: "composed",
    subCategory: "Media",
    isNew: true,
    description: "Sculpted before/after image comparison previewer with keyboard scrubbing and tactile detents.",
    relatedSlugs: ["liquid-glass", "genie-viewer", "tick-slider"],
    props: [
      {
        name: "src",
        type: "string",
        defaultValue: '"/lakeside.png"',
        description: "Image URL to compare.",
      },
      {
        name: "beforeLabel",
        type: "string",
        defaultValue: '"Raw"',
        description: "Label for the left side.",
      },
      {
        name: "afterLabel",
        type: "string",
        defaultValue: '"Graded"',
        description: "Label for the right side.",
      },
    ],
  },
  {
    slug: "emoji-reactor",
    example: { from: "@/components/showcase/crafted-widgets", component: "EmojiReactor" },
    name: "Emoji Reactor",
    category: "composed",
    subCategory: "Motion",
    isNew: true,
    description: "Tactile message reaction bar with a floating picker and flying emoji particles that arc and pop into the reaction pills.",
    relatedSlugs: ["stars-button", "notification-pill", "gooey-hover"],
    props: [
      {
        name: "message",
        type: "string",
        defaultValue: '"Shipped the new onboarding flow"',
        description: "Message bubble text above the reactions.",
      },
    ],
  },
  /* ------------------------------ Text (12) ------------------------------ */
  {
    slug: "tick-slider",
    example: { from: "@/components/showcase/tick-slider", component: "TickSlider" },
    name: "Tick Slider",
    subCategory: "Inputs",
    isNew: true,
    description: "Segmented vertical tick-bar slider with keyboard support and value-pitched detent ticks.",
    relatedSlugs: ["slider", "range-selector", "line-map"],
    props: [
      {
        name: "defaultValue",
        type: "number",
        defaultValue: "50",
        description: "Initial slider value.",
      },
      {
        name: "min",
        type: "number",
        defaultValue: "0",
        description: "Minimum value.",
      },
      {
        name: "max",
        type: "number",
        defaultValue: "100",
        description: "Maximum value.",
      },
      {
        name: "step",
        type: "number",
        defaultValue: "1",
        description: "Step increment.",
      },
    ],
  },
  {
    slug: "scroll-text-reveal",
    example: { from: "@/components/showcase/text-scroll-animations", component: "ScrollTextReveal" },
    name: "Scroll Word Reveal",
    subCategory: "Text",
    isNew: true,
    description: "Scroll-driven paragraph illumination where each word sharpens from muted blur into full ink.",
    relatedSlugs: ["scroll-highlight-paragraph", "paragraph-mask-reveal", "text-blur"],
    props: [
      {
        name: "text",
        type: "string",
        description: "Paragraph text revealed word by word as you scroll.",
      },
    ],
  },
  {
    slug: "paragraph-mask-reveal",
    example: { from: "@/components/showcase/text-scroll-animations", component: "ParagraphMaskReveal" },
    name: "Paragraph Line Mask",
    subCategory: "Text",
    isNew: true,
    description: "Multi-line editorial paragraph rising cleanly from baseline masks with staggered cadence.",
    relatedSlugs: ["text-reveal", "scroll-text-reveal", "typography"],
    props: [
      {
        name: "lines",
        type: "readonly string[]",
        description: "Lines of the paragraph revealed in sequence.",
      },
    ],
  },
  {
    slug: "scroll-highlight-paragraph",
    example: { from: "@/components/showcase/text-scroll-animations", component: "ScrollHighlightParagraph" },
    name: "Scroll Highlight",
    subCategory: "Text",
    isNew: true,
    description: "Editorial paragraph with scroll-scrubbed highlighter sweeps across key phrases.",
    relatedSlugs: ["scroll-text-reveal", "paragraph-mask-reveal", "text-reveal"],
    props: [],
  },
  {
    slug: "split-headline-flip",
    example: { from: "@/components/showcase/text-scroll-animations", component: "SplitHeadlineFlip" },
    name: "3D Split Flip",
    subCategory: "Text",
    isNew: true,
    description: "Perspective 3D character flip headline with overshoot spring cadence and click-to-cycle.",
    relatedSlugs: ["word-swap", "text-stagger", "text-reveal"],
    props: [
      {
        name: "phrases",
        type: "readonly string[]",
        description: "Headlines cycled on an interval or click.",
      },
    ],
  },
  {
    slug: "scroll-velocity-marquee",
    example: { from: "@/components/showcase/text-scroll-animations", component: "ScrollVelocityMarquee" },
    name: "Scroll Velocity Text",
    subCategory: "Text",
    isNew: true,
    description: "Kinetic display ribbon whose speed and slant respond dynamically to scroll velocity.",
    relatedSlugs: ["text-wave", "magnetic-proximity-text", "scroll-text-reveal"],
    props: [
      {
        name: "text",
        type: "string",
        description: "Repeating display phrase driven by scroll momentum.",
      },
    ],
  },
  {
    slug: "magnetic-proximity-text",
    example: { from: "@/components/showcase/text-scroll-animations", component: "MagneticProximityText" },
    name: "Proximity Weight & Lift",
    subCategory: "Text",
    isNew: true,
    description: "Variable-font headline where letters swell in weight and lift with Gaussian pointer falloff.",
    relatedSlugs: ["text-wave", "text-stagger", "split-headline-flip"],
    props: [
      {
        name: "text",
        type: "string",
        description: "Display line that reacts to pointer proximity.",
      },
    ],
  },
  {
    slug: "text-reveal",
    example: { from: "@/components/showcase/media-primitives", component: "LoopingText", props: "effect=\"reveal\"" },
    name: "Text Reveal",
    subCategory: "Text",
    isNew: true,
    description: "Each line slides up from behind a mask with a slight rotation, staggered per line.",
    relatedSlugs: ["text-animations", "word-swap", "typography"],
    props: [
      {
        name: "text",
        type: 'string',
        description: "The line to animate. Keep it to one line.",
      },
      {
        name: "loopMs",
        type: 'number',
        defaultValue: '3600',
        description: "Replays the effect on this interval.",
      },
    ],
  },
  {
    slug: "text-stagger",
    example: { from: "@/components/showcase/media-primitives", component: "LoopingText", props: "effect=\"stagger\"" },
    name: "Letter Stagger",
    subCategory: "Text",
    isNew: true,
    description: "Every letter springs up from below with blur, scale and a small rotation, one after another.",
    relatedSlugs: ["text-animations", "word-swap", "typography"],
    props: [
      {
        name: "text",
        type: 'string',
        description: "The line to animate. Keep it to one line.",
      },
      {
        name: "loopMs",
        type: 'number',
        defaultValue: '3600',
        description: "Replays the effect on this interval.",
      },
    ],
  },
  {
    slug: "text-blur",
    example: { from: "@/components/showcase/media-primitives", component: "LoopingText", props: "effect=\"blur\"" },
    name: "Blur In",
    subCategory: "Text",
    isNew: true,
    description: "Words fade in from a heavy blur and settle upward, staggered across the line.",
    relatedSlugs: ["text-animations", "word-swap", "typography"],
    props: [
      {
        name: "text",
        type: 'string',
        description: "The line to animate. Keep it to one line.",
      },
      {
        name: "loopMs",
        type: 'number',
        defaultValue: '3600',
        description: "Replays the effect on this interval.",
      },
    ],
  },
  {
    slug: "text-scramble",
    example: { from: "@/components/showcase/media-primitives", component: "LoopingText", props: "effect=\"scramble\"" },
    name: "Scramble",
    subCategory: "Text",
    isNew: true,
    description: "Random glyphs cycle and lock into the final text from left to right.",
    relatedSlugs: ["text-animations", "word-swap", "typography"],
    props: [
      {
        name: "text",
        type: 'string',
        description: "The line to animate. Keep it to one line.",
      },
      {
        name: "loopMs",
        type: 'number',
        defaultValue: '3600',
        description: "Replays the effect on this interval.",
      },
    ],
  },
  {
    slug: "text-typewriter",
    example: { from: "@/components/showcase/media-primitives", component: "LoopingText", props: "effect=\"typewriter\"" },
    name: "Typewriter",
    subCategory: "Text",
    isNew: true,
    description: "Characters type out at a steady rhythm behind a blinking caret.",
    relatedSlugs: ["text-animations", "word-swap", "typography"],
    props: [
      {
        name: "text",
        type: 'string',
        description: "The line to animate. Keep it to one line.",
      },
      {
        name: "loopMs",
        type: 'number',
        defaultValue: '3600',
        description: "Replays the effect on this interval.",
      },
    ],
  },
  {
    slug: "text-wave",
    example: { from: "@/components/showcase/media-primitives", component: "LoopingText", props: "effect=\"wave\"" },
    name: "Wave",
    subCategory: "Text",
    isNew: true,
    description: "A continuous ripple travels along the letters, lifting each in turn.",
    relatedSlugs: ["text-animations", "word-swap", "typography"],
    props: [
      {
        name: "text",
        type: 'string',
        description: "The line to animate. Keep it to one line.",
      },
      {
        name: "loopMs",
        type: 'number',
        defaultValue: '3600',
        description: "Replays the effect on this interval.",
      },
    ],
  },
  {
    slug: "bookshelf",
    example: { from: "@/components/showcase/books", component: "Bookshelf" },
    name: "Bookshelf",
    subCategory: "Media",
    isNew: true,
    description: "Wooden shelf of cloth-bound books with varied heights, banded spines, a leaning volume, a stack, a bookend and a swaying plant. Hover lifts a book; click pulls it out and springs open its details.",
    relatedSlugs: ["book-3d", "card", "carousel"],
    props: [
      {
        name: "books",
        type: 'ShelfBook[]',
        description: "Title, author, colour, spine width and height per book.",
      },
      {
        name: "onSelect",
        type: '(book: ShelfBook) => void',
        description: "Called when a book is pulled out.",
      },
    ],
  },
  /* ---------------------------- Motion set 3 ----------------------------- */
  {
    slug: "word-swap",
    example: { from: "@/components/showcase/motion-text-dev", component: "WordSwap" },
    name: "Word Swap",
    subCategory: "Text",
    isNew: true,
    description: "Rotating headline word: letters spring in with blur and stagger while the slot width stretches elastically to the next word.",
    relatedSlugs: ["text-animations", "typography", "streaming-text"],
    props: [
      {
        name: "prefix",
        type: 'string',
        defaultValue: '"I am a"',
        description: "Static text before the rotating word.",
      },
      {
        name: "words",
        type: 'string[]',
        description: "Words to cycle through.",
      },
      {
        name: "intervalMs",
        type: 'number',
        defaultValue: '2200',
        description: "Time each word stays on screen.",
      },
    ],
  },
  {
    slug: "line-map",
    example: { from: "@/components/showcase/motion-text-dev", component: "LineMap" },
    name: "Line Map",
    subCategory: "Media",
    isNew: true,
    description: "Line map: a tick-mark rail that magnifies around the pointer like a dock, and an active item that slides out.",
    relatedSlugs: ["navigation-menu", "scroll-area", "menubar"],
    props: [
      {
        name: "items",
        type: 'string[]',
        description: "Section labels.",
      },
      {
        name: "initial",
        type: 'number',
        defaultValue: '4',
        description: "Index of the active section.",
      },
    ],
  },
  {
    slug: "install-command",
    example: { from: "@/components/showcase/motion-text-dev", component: "InstallCommand" },
    name: "Install Command",
    subCategory: "Controls",
    isNew: true,
    description: "Package-manager tabs (pnpm, yarn, npm, bun) with a directional underline, a re-typed command and a copy icon that morphs to a check.",
    relatedSlugs: ["code-block", "tabs", "kbd"],
    props: [
      {
        name: "commands",
        type: 'Record<string, string>',
        description: "Command per package manager.",
      },
    ],
  },
  {
    slug: "selection-frame",
    example: { from: "@/components/showcase/selection-frame", component: "SelectionFrameDemo" },
    name: "Selection Frame",
    subCategory: "Motion",
    isNew: true,
    description: "Design-tool selection overlay for any element: hairline box, corner crosshairs and anchor handles stagger in on hover, with a radius callout and a live W × H ruler.",
    relatedSlugs: ["hover-card", "card", "tooltip"],
    props: [
      { name: "radiusLabel", type: "string", defaultValue: "undefined", description: "Corner-radius badge text, e.g. \"R 10\"." },
      { name: "showDimensions", type: "boolean", defaultValue: "false", description: "Show the live width × height ruler under the element." },
      { name: "accent", type: '"neutral" | "figma"', defaultValue: '"neutral"', description: "Monochrome or Figma-blue selection colour." },
      { name: "alwaysVisible", type: "boolean", defaultValue: "false", description: "Pin the frame instead of revealing it on hover." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Smaller ticks and handles for small targets." },
    ],
  },
  {
    slug: "status-badges",
    example: { from: "@/components/showcase/status-badges", component: "StatusBadgesDemo" },
    name: "Status Badges",
    subCategory: "Feedback",
    isNew: true,
    description: "Soft-tinted status pills (pending, failed, success, in progress, in review, expired, submitted) with looping icon motion, plus a live badge that morphs between states.",
    relatedSlugs: ["badge", "progress-bars", "toast"],
    props: [
      { name: "status", type: '"pending" | "failed" | "success" | "in-progress" | "in-review" | "expired" | "submitted"', description: "Which state to show." },
      { name: "label", type: "string", defaultValue: "undefined", description: "Override the default label." },
      { name: "size", type: '"sm" | "md"', defaultValue: '"md"', description: "Pill height and type size." },
      { name: "index", type: "number", defaultValue: "0", description: "Stagger index for the entrance." },
    ],
  },
  {
    slug: "logo-grid",
    example: { from: "@/components/showcase/logo-grid", component: "LogoGrid" },
    name: "Logo Grid",
    subCategory: "Marketing",
    isNew: true,
    description: "Partner logo cloud in two styles: rounded tiles whose gaps glow under the cursor, or full-bleed hairlines with + markers and checker shading. Extra logos rotate through the cells with a blur swap.",
    relatedSlugs: ["logo-cloud", "card", "marquee"],
    props: [
      { name: "logos", type: "{ id: string; label: string; logo: ReactNode }[]", defaultValue: "DEFAULT_LOGOS", description: "Monochrome marks drawn with currentColor." },
      { name: "variant", type: '"cells" | "hairline"', defaultValue: '"cells"', description: "Tile grid or hairline grid." },
      { name: "title", type: "ReactNode", defaultValue: "undefined", description: "Headline above the grid." },
      { name: "columns", type: "2 | 3 | 4", defaultValue: "4", description: "Columns per row." },
      { name: "cycle", type: "boolean", defaultValue: "true", description: "Rotate extra logos through the cells." },
    ],
  },
  {
    slug: "notification-pill",
    example: { from: "@/components/showcase/notification-pill", component: "NotificationPill", props: "count={3}" },
    name: "Notification Pill",
    subCategory: "Motion",
    isNew: true,
    description: "Bell pill with a liquid count bubble: an SVG goo filter lets the bubble squeeze out of the pill, dip back in on each new notification and get swallowed when cleared, while the bell rings.",
    relatedSlugs: ["gooey-hover", "badge", "toast"],
    props: [
      { name: "count", type: "number", description: "Unread count; 0 hides the bubble." },
      { name: "max", type: "number", defaultValue: "99", description: "Counts above this show as max+." },
      { name: "size", type: '"sm" | "md"', defaultValue: '"md"', description: "Pill size." },
      { name: "tone", type: '"contrast" | "soft"', defaultValue: '"contrast"', description: "Inverted or soft surface." },
      { name: "dot", type: '"match" | "red"', defaultValue: '"match"', description: "Bubble colour." },
      { name: "onClick", type: "() => void", description: "Called when the pill is pressed." },
    ],
  },
  {
    slug: "activity-toasts",
    example: { from: "@/components/showcase/activity-toasts", component: "ActivityToastsDemo" },
    name: "Activity Toasts",
    subCategory: "Feedback",
    isNew: true,
    description: "Sonner-style toast stack where each card carries a live animated status glyph (test grid, merge graph, deploy pipeline, build bars, context meter). Hovering fans the stack out, actions update toasts in place with a blur swap, and swiping right dismisses.",
    relatedSlugs: ["toast-stack", "notification-pill", "status-badges"],
    props: [
      { name: "toasts", type: "readonly ActivityToastData[]", description: "Ordered oldest first; the last toast sits at the front of the stack." },
      { name: "onDismiss", type: "(id: string) => void", description: "Called when a toast is swiped away or closed." },
      { name: "visible", type: "number", defaultValue: "3", description: "How many cards peek in the collapsed stack." },
      { name: "expanded", type: "boolean", defaultValue: "false", description: "Keep the stack fanned out." },
      { name: "width", type: "number", defaultValue: "380", description: "Toast card width in pixels." },
    ],
  },
  {
    slug: "bending-toc",
    example: { from: "@/components/showcase/bending-toc", component: "BendingTocDemo" },
    name: "Bending TOC",
    subCategory: "Navigation",
    isNew: true,
    description: "An 'On this page' table of contents whose hairline rail bends outward around the active item. The blue highlight springs along the rail and stretches with velocity, while hovering raises a softer grey bend.",
    relatedSlugs: ["tabs", "breadcrumb", "scroll-area"],
    props: [
      { name: "items", type: "readonly TocItem[]", description: "Sections to list ({ id, label, href? })." },
      { name: "activeId", type: "string", description: "Controlled active section id." },
      { name: "defaultActiveId", type: "string", description: "Initial active section id when uncontrolled." },
      { name: "onActiveChange", type: "(id: string) => void", description: "Called when a section is selected." },
      { name: "spy", type: "boolean", defaultValue: "false", description: "Track the heading currently crossing the upper viewport." },
      { name: "bend", type: "number", defaultValue: "8", description: "Outward bend depth of the rail in pixels." },
      { name: "accent", type: "string", defaultValue: '"#2563eb"', description: "Active rail highlight color." },
    ],
  },
  {
    slug: "isometric-sales-chart",
    example: { from: "@/components/showcase/isometric-sales-chart", component: "IsometricSalesChart" },
    name: "Isometric Sales Chart",
    subCategory: "Charts",
    isNew: true,
    description: "Dashed 3D wireframe prisms mark each period's target; hovering or focusing a column springs a solid royal-blue 3D prism up from the floor inside the wireframe while the hero currency figure blur-rolls to match.",
    relatedSlugs: ["hairline-bar-chart-3d", "rolling-counter", "segmented-control"],
    props: [
      { name: "title", type: "string", defaultValue: '"Average sales"', description: "Card heading." },
      { name: "series", type: "readonly SalesRangeSeries[]", defaultValue: "DEFAULT_SALES_SERIES", description: "Timeframe tabs and their target/sales bars." },
      { name: "defaultRange", type: "string", defaultValue: '"month"', description: "Initial timeframe tab id." },
      { name: "currency", type: "string", defaultValue: '"$"', description: "Currency symbol prefix." },
    ],
  },
  {
    slug: "avatar-status-picker",
    example: { from: "@/components/showcase/avatar-status-picker", component: "AvatarStatusPicker" },
    name: "Avatar Status Picker",
    subCategory: "Motion",
    isNew: true,
    description: "Circular avatar with a shoulder status dot that springs open into a floating pill tray of presence options (Online, Focus, Do Not Disturb). Hovering reveals a label pill above with a per-character blur wave.",
    relatedSlugs: ["avatar", "status-badges", "notification-pill"],
    props: [
      { name: "src", type: "string", description: "Avatar image URL. Omit to show the illustrated placeholder." },
      { name: "alt", type: "string", defaultValue: '"User avatar"', description: "Accessible image alt text." },
      { name: "size", type: "number", defaultValue: "84", description: "Avatar diameter in pixels." },
      { name: "value", type: "string", description: "Controlled active status id." },
      { name: "defaultValue", type: "string", defaultValue: '"online"', description: "Initial status id when uncontrolled." },
      { name: "onChange", type: "(statusId: string) => void", description: "Called when a status is selected." },
      { name: "options", type: "readonly PresenceStatusOption[]", defaultValue: "DEFAULT_STATUS_OPTIONS", description: "Custom status options." },
    ],
  },
  {
    slug: "ai-effort-slider",
    example: { from: "@/components/showcase/ai-effort-slider", component: "AiEffortSlider" },
    name: "AI Effort Slider",
    subCategory: "AI",
    isNew: true,
    description: "Concentric-bevel AI reasoning effort slider with a squarish machined thumb, real ComposeUI motion icons per tier, and an ordered Bayer-dither pixel trail that scales from slow to fast with effort.",
    relatedSlugs: ["slider", "tick-slider", "thinking"],
    props: [
      { name: "levels", type: "readonly EffortLevel[]", defaultValue: "DEFAULT_EFFORT_LEVELS", description: "Effort stops with color, trail gradient, token budget, and latency." },
      { name: "value", type: "string", description: "Controlled active effort level id." },
      { name: "defaultValue", type: "string", defaultValue: '"medium"', description: "Initial effort level id." },
      { name: "onChange", type: "(levelId: string) => void", description: "Called when the selected effort tier changes." },
    ],
  },
  {
    slug: "merge-pr-button",
    example: { from: "@/components/showcase/merge-pr-button", component: "MergePrButton" },
    name: "Merge PR Button",
    subCategory: "Actions",
    isNew: true,
    description: "Concentric-bevel split action button for merging pull requests. Switch between Squash, Merge Commit, and Rebase strategies, then merge with a kinetic sheen into a purple Merged state.",
    relatedSlugs: ["review-pr-button", "animated-buttons", "activity-toasts"],
    props: [
      { name: "prNumber", type: "number", defaultValue: "482", description: "Pull request number shown during and after merge." },
      { name: "defaultMethod", type: '"squash" | "merge" | "rebase"', defaultValue: '"squash"', description: "Initial merge strategy." },
      { name: "onMerge", type: "(method: MergeMethod) => void", description: "Called once the merge animation completes." },
    ],
  },
  {
    slug: "review-pr-button",
    example: { from: "@/components/showcase/review-pr-button", component: "ReviewPrButton" },
    name: "Review PR Button",
    subCategory: "Actions",
    isNew: true,
    description: "Pull request review trigger with a changed-files badge that opens a concentric-bevel review composer (Approve, Comment, Request changes) and morphs into a color-coded verdict pill.",
    relatedSlugs: ["merge-pr-button", "approval-card", "reviewer-select"],
    props: [
      { name: "filesChanged", type: "number", defaultValue: "8", description: "Changed file count displayed on the trigger pill." },
      { name: "onSubmit", type: "(verdict: ReviewVerdict, note: string) => void", description: "Called when a review verdict is submitted." },
    ],
  },
  {
    slug: "voice-record-button",
    example: { from: "@/components/showcase/voice-record-button", component: "VoiceRecordButton" },
    name: "Voice Record Button",
    subCategory: "Motion",
    isNew: true,
    description: "Tactile pill button that morphs into a live voice recorder with an animated 22-bar audio waveform track, rolling MM:SS timer, pause/stop controls, and recorded playback scrubbing.",
    relatedSlugs: ["music-player", "prompt-bar", "animated-buttons"],
    props: [
      { name: "label", type: "string", defaultValue: '"Record voice"', description: "Idle pill label." },
      { name: "onStateChange", type: "(state: VoiceRecordState, durationSec: number) => void", description: "Called when recording state changes." },
    ],
  },
  {
    slug: "music-player",
    example: { from: "@/components/showcase/music-player", component: "MusicPlayer" },
    name: "Music Player",
    subCategory: "Motion",
    isNew: true,
    description: "A \"last played\" chip that pours into a player card through an SVG goo filter: cover art with the track over a fade, a play/pause button that morphs, elapsed time, a scrubbable progress bar and duration. Playback is simulated, so it runs on dummy data.",
    relatedSlugs: ["gooey-hover", "notification-pill", "progress-bars"],
    props: [
      { name: "tracks", type: "MusicTrack[]", defaultValue: "DEMO_TRACKS", description: "{ title, artists, durationMs, cover?, palette? }. Without a cover, a gradient is drawn from palette." },
      { name: "trigger", type: '"hover" | "pinned"', defaultValue: '"hover"', description: "Open the card from the chip on hover, or keep it open." },
      { name: "accent", type: "string", defaultValue: '"#1DB954"', description: "Play button, progress fill and chip mark colour." },
      { name: "autoAdvance", type: "boolean", defaultValue: "true", description: "Move to the next track when one ends." },
      { name: "icon", type: "ReactNode", defaultValue: "waves disc", description: "Mark shown in the chip." },
    ],
  },
  {
    slug: "wallet",
    name: "Wallet",
    subCategory: "Motion",
    isNew: true,
    description: "Stitched leather wallet with cards tucked in its pocket. Hover lifts them straight up; clicking one pulls it free with a real spring while the WebGL2-shaded padded cover puffs a little, and the balance rolls to that card. The eye toggle masks every amount and tucks the cards deeper into the pocket. Cards are real toggles, so arrows, Space and Esc work.",
    relatedSlugs: ["credit-card", "music-player", "rolling-counter"],
    usageCode: `"use client";

import { Wallet } from "@/components/compose/wallet";

export function WalletExample() {
  return (
    <div className="flex justify-center pt-40">
      <Wallet
        finish="onyx"
        cards={[
          { id: "everyday", label: "Everyday", network: "visa", last4: "4021", balance: 1240.5 },
          { id: "travel", label: "Travel", network: "mastercard", last4: "7754", balance: 760.39 },
          { id: "savings", label: "Savings", network: "amex", last4: "1009", balance: 200 },
        ]}
        onSelect={(id) => console.log("card out:", id)}
      />
    </div>
  );
}`,
    props: [
      { name: "cards", type: "WalletCard[]", defaultValue: "DEMO_WALLET_CARDS", description: "{ id, label, network, last4, balance, expiry?, tone?, ink? }. tone is any CSS background." },
      { name: "finish", type: '"onyx" | "cognac" | "sand"', defaultValue: '"onyx"', description: "Leather colour and stitching." },
      { name: "peek", type: '"hover" | "always" | "none"', defaultValue: '"hover"', description: "When the cards lift out of the pocket." },
      { name: "layout", type: '"center" | "start"', defaultValue: '"center"', description: "Centered total with the eye below, or left-aligned with the eye beside the label." },
      { name: "label", type: "string", defaultValue: '"Total Balance"', description: "Shown above the total when no card is out." },
      { name: "holder", type: "string", description: "Optional cardholder name printed on the cards." },
      { name: "locale", type: "string", defaultValue: '"en-US"', description: "Locale used to format balances." },
      { name: "currency", type: "string", defaultValue: '"USD"', description: "Intl currency code for the amounts." },
      { name: "defaultHidden", type: "boolean", defaultValue: "false", description: "Start with the balance masked." },
      { name: "onSelect", type: "(id: string | null) => void", description: "Called when a card is pulled out or tucked back." },
      { name: "onHiddenChange", type: "(hidden: boolean) => void", description: "Called when the eye button masks or reveals the amounts." },
    ],
  },
  {
    slug: "progress-bars",
    example: { from: "@/components/showcase/progress-bars", component: "ProgressBarsDemo" },
    name: "Progress Bars",
    subCategory: "Feedback",
    isNew: true,
    description: "Progress set: shining linear bar, moving stripes, segmented blocks, a value tooltip that rides the fill, an indeterminate sweep and circular rings that check off at 100%.",
    relatedSlugs: ["progress", "status-badges", "spinner"],
    props: [
      { name: "value", type: "number", description: "0 to 100." },
      { name: "variant", type: '"linear" | "striped" | "indeterminate"', defaultValue: '"linear"', description: "ProgressBar style." },
      { name: "size", type: '"sm" | "md" | "lg"', defaultValue: '"md"', description: "Track height." },
      { name: "label", type: "string", defaultValue: "undefined", description: "Label above the bar." },
      { name: "showValue", type: "boolean", defaultValue: "true", description: "Rolling percentage, swapping to Done at 100%." },
    ],
  },
  {
    slug: "stars-button",
    example: { from: "@/components/showcase/motion-text-dev", component: "StarsButton" },
    name: "Stars Button",
    subCategory: "Controls",
    isNew: true,
    description: "Repository star button: hover pops a spring tooltip whose count rolls up digit by digit; clicking bursts sparks and bumps the total.",
    relatedSlugs: ["button", "tooltip", "rolling-counter"],
    props: [
      {
        name: "base",
        type: 'number',
        defaultValue: '2050',
        description: "Star count before the visitor stars.",
      },
    ],
  },
  {
    slug: "editor-toolbar",
    example: { from: "@/components/showcase/motion-text-dev", component: "EditorToolbar" },
    name: "Editor Toolbar",
    category: "composed",
    subCategory: "Controls",
    isNew: true,
    description: "Grouped formatting toolbar with undo and redo history, toggle pops, a sliding alignment thumb and an AI rewrite that shimmers the text.",
    relatedSlugs: ["toggle-group", "button-group", "menubar"],
    props: [
      {
        name: "onChange",
        type: '(state: DocState) => void',
        description: "Called with the formatting state after each change.",
      },
    ],
  },
  {
    slug: "toast-stack",
    example: { from: "@/components/showcase/motion-text-dev", component: "ToastStack" },
    name: "Toast Stack",
    subCategory: "Feedback",
    isNew: true,
    description: "Stacked answer toasts: the front card flies off and the rest spring forward, with words fading in and key terms highlighted.",
    relatedSlugs: ["toast", "alert", "streaming-text"],
    props: [
      {
        name: "autoplayMs",
        type: 'number',
        defaultValue: '3800',
        description: "Delay before the front toast is dismissed; pauses on hover.",
      },
    ],
  },
  {
    slug: "profile-card",
    example: { from: "@/components/showcase/motion-cards", component: "ProfileCard" },
    name: "Profile Card",
    subCategory: "Cards",
    isNew: true,
    description: "Profile card in light and dark tones with a drifting banner, popping avatar, counting stats and a button that flips to a sent state.",
    relatedSlugs: ["card", "avatar", "badge"],
    props: [
      {
        name: "tone",
        type: '"light" | "dark"',
        defaultValue: '"light"',
        description: "Card colourway; scopes its own theme.",
      },
    ],
  },
  {
    slug: "balance-card",
    example: { from: "@/components/showcase/motion-cards", component: "BalanceCard" },
    name: "Balance Card",
    subCategory: "Cards",
    isNew: true,
    description: "Account balance with odometer digits, a floating delta chip on top up or transfer, and a currency flip.",
    relatedSlugs: ["card", "rolling-counter", "button-group"],
    props: [
      {
        name: "balance",
        type: 'number',
        defaultValue: '64434',
        description: "Starting balance.",
      },
    ],
  },
  {
    slug: "swap-widget",
    example: { from: "@/components/showcase/motion-cards", component: "SwapWidget" },
    name: "Swap Widget",
    subCategory: "Cards",
    isNew: true,
    description: "Token swap form with a sliding tab thumb, panels that trade places when you flip, a rolling quote and a confirm button that morphs.",
    relatedSlugs: ["input", "select", "segmented-control"],
    props: [
      {
        name: "pair",
        type: '[Token, Token]',
        defaultValue: '["ETH", "USDC"]',
        description: "Sell and buy tokens.",
      },
    ],
  },
  {
    slug: "delivery-tracker",
    example: { from: "@/components/showcase/motion-cards", component: "DeliveryTracker" },
    name: "Delivery Tracker",
    subCategory: "Cards",
    isNew: true,
    description: "Order tracker with a glowing progress rail, steps that pop as they are reached, a title that swaps per stage and a counting ETA.",
    relatedSlugs: ["progress", "card", "avatar"],
    props: [
      {
        name: "stepMs",
        type: 'number',
        defaultValue: '2400',
        description: "Time per stage in the demo loop.",
      },
    ],
  },
  {
    slug: "signature-pad",
    example: { from: "@/components/showcase/motion-cards", component: "SignaturePad" },
    name: "Signature Pad",
    subCategory: "Cards",
    isNew: true,
    description: "Canvas signature field with speed-weighted strokes, an auto-write demo that draws itself, and a Continue button that wakes up once signed.",
    relatedSlugs: ["input", "field", "button"],
    props: [
      {
        name: "onSign",
        type: '(dataUrl: string) => void',
        description: "Called with the signature when Continue is pressed.",
      },
    ],
  },
  {
    slug: "testimonial",
    example: { from: "@/components/showcase/motion-text-dev", component: "TestimonialSpotlight" },
    name: "Testimonial Spotlight",
    subCategory: "Marketing",
    isNew: true,
    description: "Autoplaying testimonial: the quote blurs word by word into the next voice while the active avatar expands into a name pill with a progress ring.",
    relatedSlugs: ["avatar", "carousel", "typography"],
    props: [
      {
        name: "autoplayMs",
        type: 'number',
        defaultValue: '5200',
        description: "Time per testimonial; pauses on hover.",
      },
    ],
  },
  {
    slug: "coverage-scanner",
    example: { from: "@/components/showcase/motion-text-dev", component: "CoverageScanner" },
    name: "Coverage Scanner",
    category: "ai-native",
    subCategory: "Traces",
    isNew: true,
    description: "A scan line sweeps across blurred result pills, sharpening each as it passes, popping checks and counting coverage in a ring badge.",
    relatedSlugs: ["loading-state", "thinking", "progress"],
    props: [
      {
        name: "durationMs",
        type: 'number',
        defaultValue: '4200',
        description: "Length of one sweep.",
      },
    ],
  },
  /* ----------------------------- Media (5) ------------------------------- */
  {
    slug: "file-dropzone",
    example: { from: "@/components/showcase/media-primitives", component: "FileDropzoneDemo" },
    name: "File Dropzone",
    subCategory: "Media",
    isNew: true,
    description: "Drag-and-drop upload zone with marching-ants border, fanned file icons, typed file SVGs (image, PDF, DOCX, XLSX, PPT, ZIP, video, audio, code) and spring-in progress rows.",
    relatedSlugs: ["input", "progress", "attachment"],
    props: [
      {
        name: "accept",
        type: 'string',
        description: "Native accept filter passed to the hidden file input.",
      },
      {
        name: "maxFiles",
        type: 'number',
        defaultValue: '5',
        description: "How many rows stay visible before the oldest drops off.",
      },
    ],
  },
  {
    slug: "text-animations",
    example: { from: "@/components/showcase/media-primitives", component: "TextAnimationsDemo" },
    name: "Text Animations",
    subCategory: "Text",
    isNew: true,
    description: "Six text effects with replay: masked line reveal, spring letter stagger, blur-in words, glyph scramble, typewriter caret and a looping wave.",
    relatedSlugs: ["typography", "streaming-text", "skeleton"],
    props: [
      {
        name: "effect",
        type: '"reveal" | "stagger" | "blur" | "scramble" | "typewriter" | "wave"',
        defaultValue: '"reveal"',
        description: "Which animation plays when the text mounts.",
      },
      {
        name: "text",
        type: 'string[]',
        description: "Lines to animate; each entry renders on its own line.",
      },
    ],
  },
  {
    slug: "image-carousel",
    example: { from: "@/components/showcase/media-primitives", component: "ImageCarouselDemo" },
    name: "Image Carousel",
    subCategory: "Media",
    isNew: true,
    description: "Two renderers for one carousel: a swipeable parallax track with progress dots, or a WebGL shader that dissolves slides through a noisy displacement wipe.",
    relatedSlugs: ["carousel", "aspect-ratio", "pagination"],
    props: [
      {
        name: "variant",
        type: '"plain" | "webgl"',
        defaultValue: '"plain"',
        description: "CSS parallax track or WebGL displacement transition.",
      },
      {
        name: "autoplayMs",
        type: 'number',
        defaultValue: '4200',
        description: "Delay between slides; pauses on hover and drag.",
      },
    ],
  },
  {
    slug: "animated-table",
    example: { from: "@/components/showcase/media-primitives", component: "AnimatedTableDemo" },
    name: "Animated Table",
    subCategory: "Media",
    isNew: true,
    description: "Data table with FLIP row sorting, spring checkboxes, live filter, staggered row entrance, animated usage bars and expandable detail rows.",
    relatedSlugs: ["table", "data-table", "checkbox"],
    props: [
      {
        name: "rows",
        type: 'Member[]',
        description: "Rows to render; sorted and filtered client side.",
      },
      {
        name: "compact",
        type: 'boolean',
        defaultValue: 'false',
        description: "Hides the spend column and limits the row count.",
      },
    ],
  },
  {
    slug: "book-3d",
    example: { from: "@/components/showcase/books", component: "Book3D" },
    name: "3D Book",
    subCategory: "Media",
    isNew: true,
    description: "CSS 3D cloth-bound book: plain matte cover with a hinge groove, a real spine, ruled page edges and an endpaper. Tilts toward the pointer and swings open on click.",
    relatedSlugs: ["card", "hover-card", "aspect-ratio"],
    props: [
      {
        name: "cover",
        type: '"blue" | "sage" | "navy" | "clay" | "bone"',
        defaultValue: '"blue"',
        description: "Plain cloth colourway.",
      },
      {
        name: "title",
        type: 'string',
        description: "Title set on the cover.",
      },
      {
        name: "width",
        type: 'number',
        defaultValue: '168',
        description: "Cover width in px; height follows a 1:1.42 ratio.",
      },
    ],
  },
  {
    slug: "button-with-icon",
    name: "Button with Icon",
    subCategory: "Controls",
    isNew: true,
    description: "ComposeUI Button with an arrow that switches sides and rotates 45° on hover or keyboard focus.",
    relatedSlugs: ["button", "motion-button", "button-group"],
    sourceCode: `import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";

const ButtonWithIconDemo = () => {
  return (
    <Button type="button" className="group relative isolate h-12 w-fit cursor-pointer overflow-hidden rounded-full border border-transparent px-12 py-0 text-sm hover:border-zinc-400/40 hover:bg-primary motion-safe:active:scale-[0.97]">
      <span
        aria-hidden="true"
        className="absolute top-1/2 right-6 -z-10 aspect-square w-[260%] -translate-y-1/2 translate-x-1/2 scale-0 rounded-full bg-background motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-focus-visible:scale-100"
      />
      <span className="-translate-x-1.5 group-hover:translate-x-1.5 group-hover:text-foreground group-focus-visible:translate-x-1.5 group-focus-visible:text-foreground motion-safe:transition-[translate,color] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]">
        Let&apos;s Collaborate
      </span>
      <span
        aria-hidden="true"
        className="absolute right-1 grid size-10 place-items-center rounded-full bg-background text-foreground group-hover:scale-75 group-hover:opacity-0 group-focus-visible:scale-75 group-focus-visible:opacity-0 motion-safe:transition-[opacity,scale] motion-safe:duration-300"
      >
        <ArrowUpRight size={16} />
      </span>
      <span
        aria-hidden="true"
        className="absolute left-1 grid size-10 scale-75 rotate-45 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 motion-safe:transition-[opacity,scale] motion-safe:duration-300"
      >
        <ArrowUpRight size={16} />
      </span>
    </Button>
  );
};

export default ButtonWithIconDemo;`,
    usageCode: `import ButtonWithIconDemo from "@/components/ui/button-witn-icon";

export default function Example() {
  return <ButtonWithIconDemo />;
}`,
    props: [
      {
        name: "className",
        type: 'string',
        description: "Merged onto the Button via cn().",
      },
    ],
  },
  /* ----------------------------- Mockups (15) ----------------------------- */
  {
    slug: "hairline-macbook",
    name: "Hairline MacBook",
    subCategory: "Mockups",
    isNew: true,
    description: "Line-art laptop built from real CSS 3D planes: the lid swings open on a spring, keys fade in row by row and the screen boots a tiny dashboard. Hairline or filled.",
    relatedSlugs: ["macbook-mockup", "hairline-phone", "hairline-cube"],
    usageCode: `import { HairlineMacbook } from "@/components/showcase/device-mockups";

export default function Example() {
  return <HairlineMacbook variant="hairline" width={260} />;
}`,
    props: [
      { name: "variant", type: '"hairline" | "filled"', defaultValue: '"hairline"', description: "1px line-art outline, or a filled beveled surface." },
      { name: "width", type: "number", defaultValue: "240", description: "Laptop width in px; depth and thickness follow." },
      { name: "defaultOpen", type: "boolean", defaultValue: "true", description: "Start with the lid open. Click toggles it." },
    ],
  },
  {
    slug: "hairline-phone",
    name: "Hairline Phone",
    subCategory: "Mockups",
    isNew: true,
    description: "Line-art phone with a sliced 3D edge, island and side keys. Hover wakes the lock screen and springs in notifications; click flips it to the camera side.",
    relatedSlugs: ["iphone-mockup", "hairline-music-pod", "hairline-macbook"],
    usageCode: `import { HairlinePhone } from "@/components/showcase/device-mockups";

export default function Example() {
  return <HairlinePhone variant="filled" width={120} />;
}`,
    props: [
      { name: "variant", type: '"hairline" | "filled"', defaultValue: '"hairline"', description: "1px line-art outline, or a filled beveled surface." },
      { name: "width", type: "number", defaultValue: "112", description: "Phone width in px; height follows a 1:2.05 ratio." },
    ],
  },
  {
    slug: "hairline-music-pod",
    name: "Hairline Music Pod",
    subCategory: "Mockups",
    isNew: true,
    description: "Pocket music player with a working click wheel: spin it to scroll the song list, press the center to play, and watch the equalizer and progress bar run.",
    relatedSlugs: ["hairline-phone", "airpods-mockup", "hairline-cube"],
    usageCode: `import { HairlineMusicPod } from "@/components/showcase/device-mockups";

export default function Example() {
  return <HairlineMusicPod variant="hairline" />;
}`,
    props: [
      { name: "variant", type: '"hairline" | "filled"', defaultValue: '"hairline"', description: "1px line-art outline, or a filled beveled surface." },
      { name: "width", type: "number", defaultValue: "124", description: "Player width in px." },
    ],
  },
  {
    slug: "hairline-cube",
    name: "Hairline Cube",
    subCategory: "Mockups",
    isNew: true,
    description: "Customisable wireframe cuboid: set width, height and depth, grid subdivisions and how hidden edges draw (dashed, x-ray or hidden). Springs between shapes and spins on drag.",
    relatedSlugs: ["hairline-macbook", "book-3d", "ai-orb"],
    usageCode: `import { HairlineCube } from "@/components/showcase/device-mockups";

export default function Example() {
  return <HairlineCube width={150} height={44} depth={120} divisions={3} edges="dashed" />;
}`,
    props: [
      { name: "width", type: "number", defaultValue: "110", description: "Size along x in px." },
      { name: "height", type: "number", defaultValue: "110", description: "Size along y in px." },
      { name: "depth", type: "number", defaultValue: "110", description: "Size along z in px." },
      { name: "divisions", type: "number", defaultValue: "1", description: "Grid subdivisions drawn on every face." },
      { name: "edges", type: '"dashed" | "xray" | "none"', defaultValue: '"dashed"', description: "How the faces turned away from you are drawn." },
      { name: "variant", type: '"hairline" | "filled"', defaultValue: '"hairline"', description: "Wireframe, or shaded solid faces." },
      { name: "autoRotate", type: "boolean", defaultValue: "true", description: "Slow idle spin (off under reduced motion)." },
    ],
  },
  {
    slug: "hairline-globe",
    name: "Hairline Globe",
    subCategory: "Mockups",
    isNew: true,
    description: "Spinning dotted earth on one canvas: 1px graticule, radial needle pins, great-circle arcs with travelling packets and value pills, pulse or flag/image markers. Drag with inertia, click a marker to swing it forward.",
    relatedSlugs: ["hairline-cube", "hairline-bar-chart-3d", "ai-orb"],
    usageCode: `import { HairlineGlobe, EDGE_REGIONS, EDGE_ROUTES } from "@/components/showcase/hairline-globe";

export default function Example() {
  return (
    <HairlineGlobe
      size={360}
      markers={EDGE_REGIONS}
      arcs={EDGE_ROUTES}
      rotationSpeed={9}
      arcAltitude={0.32}
    />
  );
}`,
    props: [
      { name: "markers", type: "GlobeMarker[]", defaultValue: "[]", description: "{ id, lat, lng, label?, kind?: \"needle\" | \"pulse\" | \"flag\" | \"avatar\" | \"dot\", image?, height? }. flagUrl(code) from globe-flags gives bundled SVG flags." },
      { name: "arcs", type: "GlobeArc[]", defaultValue: "[]", description: "{ from, to, label? } between marker ids; label renders as a value pill at the arc top." },
      { name: "size", type: "number", defaultValue: "360", description: "Box size in px; the sphere takes ~74% so needles and pills fit." },
      { name: "markerKind", type: '"needle" | "pulse" | "flag" | "dot"', defaultValue: '"needle"', description: "Default marker style when a marker sets none." },
      { name: "density", type: "number", defaultValue: "14000", description: "Sphere samples tested against the land mask (~30% become dots)." },
      { name: "dotSize", type: "number", defaultValue: "1.6", description: "Dot size in px at the center of the disc." },
      { name: "autoRotate", type: "boolean", defaultValue: "true", description: "Idle spin; off under reduced motion." },
      { name: "rotationSpeed", type: "number", defaultValue: "9", description: "Degrees per second, negative spins west." },
      { name: "tilt", type: "number", defaultValue: "16", description: "Axial tilt toward the viewer in degrees." },
      { name: "arcAltitude", type: "number", defaultValue: "0.32", description: "Arc peak height as a fraction of the radius." },
      { name: "variant", type: '"hairline" | "filled"', defaultValue: '"hairline"', description: "Dotted line-art, or a shaded sphere with solid landmasses." },
      { name: "sweep", type: "boolean", defaultValue: "false", description: "Soft band of light down the middle. Markers light up and show their label as they pass through it." },
      { name: "arcDrawIn", type: "boolean", defaultValue: "true", description: "Arcs draw in one after another when they first connect; pills appear once each lands." },
      { name: "showLabels / showPills / showGraticule / showStars / xray", type: "boolean", description: "Toggle chips, value pills, the 30° grid, a star field and faint far-side land." },
      { name: "focus", type: "string | null", defaultValue: "null", description: "Marker id to rotate to the front." },
      { name: "onMarkerClick", type: "(marker) => void", description: "Makes markers clickable." },
    ],
  },
  {
    slug: "tablet-mockup",
    name: "Tablet Mockup",
    subCategory: "Mockups",
    isNew: true,
    description: "Realistic 3D tablet with a brushed-aluminium edge, thin bezel, blank display and camera module. Tilts with the pointer; click spins it to portrait.",
    relatedSlugs: ["macbook-mockup", "iphone-mockup", "duo-mockup"],
    usageCode: `import { TabletMockup } from "@/components/showcase/mockups-3d";

export default function Example() {
  return <TabletMockup finish="space" width={300} />;
}`,
    props: [
      { name: "finish", type: '"space" | "silver"', defaultValue: '"space"', description: "Aluminium colourway." },
      { name: "width", type: "number", defaultValue: "300", description: "Landscape width in px." },
    ],
  },
  {
    slug: "macbook-mockup",
    name: "MacBook Mockup",
    subCategory: "Mockups",
    isNew: true,
    description: "Realistic 3D laptop: aluminium deck with speaker grilles and backlit keys, a blank notched display and a lid that opens on a spring.",
    relatedSlugs: ["hairline-macbook", "tablet-mockup", "iphone-mockup"],
    usageCode: `import { MacbookMockup } from "@/components/showcase/mockups-3d";

export default function Example() {
  return <MacbookMockup finish="silver" width={320} />;
}`,
    props: [
      { name: "finish", type: '"space" | "silver" | "midnight"', defaultValue: '"space"', description: "Aluminium colourway." },
      { name: "width", type: "number", defaultValue: "300", description: "Laptop width in px." },
      { name: "defaultOpen", type: "boolean", defaultValue: "true", description: "Start with the lid open. Click toggles it." },
    ],
  },
  {
    slug: "iphone-mockup",
    name: "iPhone Mockup",
    subCategory: "Mockups",
    isNew: true,
    description: "Realistic 3D phone with a titanium frame, dynamic island, blank display and a full-width triple-lens camera plateau. Pointer tilt with glass glare; click flips it to the back.",
    relatedSlugs: ["samsung-mockup", "hairline-phone", "duo-mockup"],
    usageCode: `import { IphoneMockup } from "@/components/showcase/mockups-3d";

export default function Example() {
  return <IphoneMockup finish="natural" />;
}`,
    props: [
      { name: "finish", type: '"blue" | "natural" | "black" | "white" | "desert"', defaultValue: '"blue"', description: "Titanium frame and back glass colourway." },
      { name: "width", type: "number", defaultValue: "124", description: "Phone width in px." },
    ],
  },
  {
    slug: "samsung-mockup",
    name: "Samsung Phone Mockup",
    subCategory: "Mockups",
    isNew: true,
    description: "Realistic 3D Android flagship: flat frame, tighter corners, centered punch-hole and three floating camera rings. Tilt to catch the light, click to flip.",
    relatedSlugs: ["iphone-mockup", "duo-mockup", "hairline-phone"],
    usageCode: `import { SamsungMockup } from "@/components/showcase/mockups-3d";

export default function Example() {
  return <SamsungMockup finish="violet" />;
}`,
    props: [
      { name: "finish", type: '"titanium" | "black" | "violet" | "silver"', defaultValue: '"titanium"', description: "Frame and back colourway." },
      { name: "width", type: "number", defaultValue: "120", description: "Phone width in px." },
    ],
  },
  {
    slug: "duo-mockup",
    name: "Dual-Screen Phone",
    subCategory: "Mockups",
    isNew: true,
    description: "Book-style foldable with one seamless inner display, a cover screen and a camera bar. Fold actions: closed, back, peek, book, flat, tent and laptop.",
    relatedSlugs: ["iphone-mockup", "tablet-mockup", "samsung-mockup"],
    usageCode: `import { DuoMockup } from "@/components/showcase/mockups-3d";

export default function Example() {
  return <DuoMockup defaultPosture="book" />;
}`,
    props: [
      { name: "posture", type: '"closed" | "back" | "peek" | "book" | "flat" | "tent" | "compose"', description: "Controlled fold posture. Leave unset to show the posture switcher." },
      { name: "defaultPosture", type: "DuoPosture", defaultValue: '"book"', description: "Starting posture when uncontrolled. Clicking the device cycles postures." },
      { name: "width", type: "number", defaultValue: "120", description: "Width of one screen in px." },
    ],
  },
  {
    slug: "airpods-mockup",
    name: "AirPods Mockup",
    subCategory: "Mockups",
    isNew: true,
    description: "Glossy Pro-style earbuds case: the lid swings open to the cradle, both buds rise out with ear tips and L/R stems, the status light glows and battery pills rise in.",
    relatedSlugs: ["hairline-music-pod", "iphone-mockup", "book-3d"],
    usageCode: `import { AirpodsMockup } from "@/components/showcase/mockups-3d";

export default function Example() {
  return <AirpodsMockup width={160} />;
}`,
    props: [
      { name: "width", type: "number", defaultValue: "170", description: "Case width in px." },
      { name: "defaultOpen", type: "boolean", defaultValue: "false", description: "Start with the lid open. Click toggles it." },
    ],
  },
  {
    slug: "macbook-frame",
    name: "MacBook Frame",
    subCategory: "Mockups",
    isNew: true,
    description: "Flat, front-on MacBook Pro in pure CSS: notched display, thin black bezel and an aluminium base with thumb groove. Drop in a screenshot or any React children.",
    relatedSlugs: ["browser-frame", "ipad-frame", "macbook-mockup"],
    usageCode: `import { MacbookFrame } from "@/components/showcase/flat-mockups";

export default function Example() {
  return <MacbookFrame width={640} finish="silver" src="/photos/sebastian-schuster-qT5bUfsDLlU.webp" />;
}`,
    props: [
      { name: "width", type: "number", defaultValue: "640", description: "Base width in px. Lid, bezel and notch scale with it." },
      { name: "finish", type: '"silver" | "space-black"', defaultValue: '"silver"', description: "Aluminium colourway." },
      { name: "src", type: "string", description: "Image shown on the screen (object-cover). Ignored when children are passed." },
      { name: "wallpaper", type: '"neon" | "aurora" | "dusk" | "mono"', defaultValue: '"neon"', description: "Gradient wallpaper used when there is no src or children." },
      { name: "notch", type: "boolean", defaultValue: "true", description: "Camera notch at the top of the display." },
      { name: "children", type: "ReactNode", description: "Anything to render on the screen (about 16:10)." },
    ],
  },
  {
    slug: "iphone-frame",
    name: "iPhone Frame",
    subCategory: "Mockups",
    isNew: true,
    description: "Flat iPhone with titanium rim, side keys, dynamic island, status bar and home indicator. Takes an image or children as the screen.",
    relatedSlugs: ["ipad-frame", "macbook-frame", "iphone-mockup"],
    usageCode: `import { IphoneFrame } from "@/components/showcase/flat-mockups";

export default function Example() {
  return <IphoneFrame width={300} finish="natural" src="/photos/sebastian-schuster-qT5bUfsDLlU.webp" statusBarStyle="dark" />;
}`,
    props: [
      { name: "width", type: "number", defaultValue: "300", description: "Phone width in px; height follows 1:2.05." },
      { name: "finish", type: '"black" | "natural" | "white" | "blue"', defaultValue: '"black"', description: "Titanium rim and key colour." },
      { name: "src", type: "string", description: "Screenshot for the screen. Ignored when children are passed." },
      { name: "statusBar", type: "boolean", defaultValue: "true", description: "Show time, signal and battery over the screen." },
      { name: "statusBarStyle", type: '"light" | "dark"', defaultValue: '"light"', description: "Status bar and home indicator colour." },
      { name: "homeIndicator", type: "boolean", defaultValue: "true", description: "Show the home indicator bar." },
      { name: "children", type: "ReactNode", description: "Anything to render on the screen." },
    ],
  },
  {
    slug: "ipad-frame",
    name: "iPad Frame",
    subCategory: "Mockups",
    isNew: true,
    description: "Flat iPad Pro with a uniform bezel and landscape-edge camera, in portrait or landscape. Takes an image or children as the screen.",
    relatedSlugs: ["iphone-frame", "macbook-frame", "tablet-mockup"],
    usageCode: `import { IpadFrame } from "@/components/showcase/flat-mockups";

export default function Example() {
  return <IpadFrame width={560} orientation="landscape" src="/photos/sebastian-schuster-qT5bUfsDLlU.webp" />;
}`,
    props: [
      { name: "width", type: "number", defaultValue: "420", description: "Frame width in px in the current orientation." },
      { name: "orientation", type: '"portrait" | "landscape"', defaultValue: '"portrait"', description: "Device orientation; the camera stays on the landscape edge." },
      { name: "finish", type: '"silver" | "space-black"', defaultValue: '"space-black"', description: "Rim colourway." },
      { name: "src", type: "string", description: "Screenshot for the screen. Ignored when children are passed." },
      { name: "children", type: "ReactNode", description: "Anything to render on the screen." },
    ],
  },
  {
    slug: "browser-frame",
    name: "Browser Frame",
    subCategory: "Mockups",
    isNew: true,
    description: "Desktop browser window with a rounded frame all round, a single toolbar with a wide address bar, and an inset page. Light, dark or follows the site theme, with an optional frosted glass mode.",
    relatedSlugs: ["terminal-frame", "macbook-frame", "liquid-glass"],
    usageCode: `import { BrowserFrame } from "@/components/showcase/flat-mockups";

export default function Example() {
  return (
    <BrowserFrame url="composeui.dev" appearance="dark">
      <img src="/photos/sebastian-schuster-qT5bUfsDLlU.webp" alt="" className="h-full w-full object-cover" />
    </BrowserFrame>
  );
}`,
    props: [
      { name: "width", type: "number", defaultValue: "720", description: "Window width in px." },
      { name: "height", type: "number", defaultValue: "width × 0.6", description: "Height of the page area in px." },
      { name: "url", type: "string", defaultValue: '"composeui.dev"', description: "Text in the address bar." },
      { name: "appearance", type: '"auto" | "light" | "dark"', defaultValue: '"auto"', description: "Window chrome theme; auto follows the site." },
      { name: "glass", type: "boolean", defaultValue: "false", description: "Frosted, translucent frame. Place it over a wallpaper or image to see it." },
      { name: "src", type: "string", description: "Screenshot for the page area. Ignored when children are passed." },
      { name: "children", type: "ReactNode", description: "The page content." },
    ],
  },
  {
    slug: "terminal-frame",
    name: "Terminal Frame",
    subCategory: "Mockups",
    isNew: true,
    description: "macOS-style terminal with the same rounded frame as the browser, an inset output panel and an optional glass mode. Compose prompt lines with <TerminalLine>; the demo types a CLI session on a loop.",
    relatedSlugs: ["browser-frame", "install-command", "code-diff"],
    usageCode: `import { TerminalFrame, TerminalLine } from "@/components/showcase/flat-mockups";

export default function Example() {
  return (
    <TerminalFrame title="zsh" appearance="dark">
      <TerminalLine prompt="app">npm run build</TerminalLine>
      <TerminalLine prompt={false} muted>✔ Compiled in 2.1s</TerminalLine>
    </TerminalFrame>
  );
}`,
    props: [
      { name: "width", type: "number", defaultValue: "640", description: "Window width in px." },
      { name: "height", type: "number", defaultValue: "width × 0.42", description: "Height of the output area in px." },
      { name: "title", type: "string", defaultValue: '"zsh — 80×24"', description: "Title bar text." },
      { name: "appearance", type: '"auto" | "light" | "dark"', defaultValue: '"auto"', description: "Window theme; auto follows the site." },
      { name: "glass", type: "boolean", defaultValue: "false", description: "Frosted, see-through window and output panel." },
      { name: "children", type: "ReactNode", description: "Output lines. TerminalLine takes prompt (string | false) and muted." },
    ],
  },
  /* ---------------------------- AI-native (2) ---------------------------- */
  {
    slug: "ai-orb",
    example: { from: "@/components/showcase/ai-extras", component: "AiOrb" },
    name: "AI Orb",
    category: "ai-native",
    subCategory: "Voice",
    isNew: true,
    description: "Noisy gradient orb rendered with a WebGL simplex-noise shader. Eases between idle, listening, thinking and speaking, follows the pointer and falls back to CSS.",
    relatedSlugs: ["loading-state", "thinking", "prompt-bar"],
    props: [
      {
        name: "state",
        type: '"idle" | "listening" | "thinking" | "speaking"',
        defaultValue: '"idle"',
        description: "Drives amplitude, swirl and pulse of the shader.",
      },
      {
        name: "palette",
        type: '"aurora" | "ember" | "mono"',
        defaultValue: '"aurora"',
        description: "Four-colour gradient fed to the shader.",
      },
      {
        name: "size",
        type: 'number',
        defaultValue: '180',
        description: "Diameter in px.",
      },
    ],
  },
  {
    slug: "code-diff",
    example: { from: "@/components/showcase/ai-extras", component: "CodeDiffDemo" },
    name: "Code Diff",
    category: "ai-native",
    subCategory: "Review",
    isNew: true,
    description: "Agent code-edit review block with unified and split views, staggered line entrance, add highlights, and accept or reject that collapses the losing lines.",
    relatedSlugs: ["tool-chips", "approval-card", "code-block"],
    props: [
      {
        name: "view",
        type: '"unified" | "split"',
        defaultValue: '"unified"',
        description: "Diff layout.",
      },
      {
        name: "onAccept",
        type: '() => void',
        description: "Called when the reviewer accepts the change.",
      },
      {
        name: "onReject",
        type: '() => void',
        description: "Called when the reviewer rejects the change.",
      },
    ],
  },
  /* ----------------------------- Motion (6) ------------------------------ */
  {
    slug: "motion-button",
    example: { from: "@/components/showcase/motion-primitives", component: "MotionButtonDemo" },
    name: "Motion Button",
    subCategory: "Motion",
    isNew: true,
    description: "Buttons with physics: magnetic pull, hold-to-confirm fill, morphing submit states and a hover glint with press ripple.",
    relatedSlugs: ["button", "button-group", "spinner"],
    props: [
      {
        name: "variant",
        type: '"magnetic" | "hold" | "morph" | "shine"',
        defaultValue: '"magnetic"',
        description: "Motion behaviour of the button.",
      },
      {
        name: "className",
        type: "string",
        description: "Optional utility classes merged onto the root element.",
      },
    ],
  },
  {
    slug: "floating-input",
    example: { from: "@/components/showcase/motion-primitives", component: "FloatingInputDemo" },
    name: "Floating Input",
    subCategory: "Motion",
    isNew: true,
    description: "Inputs that respond: floating label with a traced outline, scramble-reveal password, shake-or-check validation and a ⌘K search that expands.",
    relatedSlugs: ["input", "field", "input-group"],
    props: [
      {
        name: "variant",
        type: '"floating" | "password" | "validate" | "search"',
        defaultValue: '"floating"',
        description: "Input behaviour and layout.",
      },
      {
        name: "className",
        type: "string",
        description: "Optional utility classes merged onto the root element.",
      },
    ],
  },
  {
    slug: "motion-dropdown",
    example: { from: "@/components/showcase/motion-primitives", component: "MotionDropdownDemo" },
    name: "Motion Dropdown",
    subCategory: "Motion",
    isNew: true,
    description: "Spring-open listbox with staggered items, a highlight that glides under the pointer and drawn checkmarks. Single or multi-select chips.",
    relatedSlugs: ["select", "combobox", "dropdown-menu"],
    props: [
      {
        name: "variant",
        type: '"single" | "multi"',
        defaultValue: '"single"',
        description: "Selection mode.",
      },
      {
        name: "className",
        type: "string",
        description: "Optional utility classes merged onto the root element.",
      },
    ],
  },
  {
    slug: "flip-calendar",
    example: { from: "@/components/showcase/motion-primitives", component: "FlipCalendarDemo" },
    name: "Flip Calendar",
    subCategory: "Motion",
    isNew: true,
    description: "Directional month slides, pulsing today ring and a stretchy range band that previews as you hover.",
    relatedSlugs: ["calendar", "range-picker", "date-picker"],
    props: [
      {
        name: "variant",
        type: '"single" | "range"',
        defaultValue: '"range"',
        description: "Pick one date or a start and end.",
      },
      {
        name: "className",
        type: "string",
        description: "Optional utility classes merged onto the root element.",
      },
    ],
  },
  {
    slug: "range-selector",
    example: { from: "@/components/showcase/motion-primitives", component: "RangeSelectorDemo" },
    name: "Range Selector",
    subCategory: "Motion",
    isNew: true,
    description: "Apple-style range controls: a 1D–1Y timeframe pill with a redrawing, scrubbable sparkline, and a dual-thumb price slider over a live histogram.",
    relatedSlugs: ["slider", "segmented-control", "chart"],
    props: [
      {
        name: "variant",
        type: '"timeframe" | "dual"',
        defaultValue: '"timeframe"',
        description: "Timeframe pill or dual-thumb slider.",
      },
      {
        name: "className",
        type: "string",
        description: "Optional utility classes merged onto the root element.",
      },
    ],
  },
  {
    slug: "motion-switch",
    example: { from: "@/components/showcase/motion-primitives", component: "MotionSwitchDemo" },
    name: "Motion Switch",
    subCategory: "Motion",
    isNew: true,
    description: "Switches with character: iOS-style squish, a day/night scene with clouds and stars, and an X-to-check morph.",
    relatedSlugs: ["switch", "toggle", "theme-toggle"],
    props: [
      {
        name: "variant",
        type: '"squish" | "daynight" | "check"',
        defaultValue: '"squish"',
        description: "Switch style.",
      },
      {
        name: "className",
        type: "string",
        description: "Optional utility classes merged onto the root element.",
      },
    ],
  },
  /* ----------------------------- Layout (16) ------------------------------ */
  {
    slug: "accordion",
    name: "Accordion",
    subCategory: "Disclosure",
    description: "Vertically stacked interactive headings expanding recessed content panels.",
    relatedSlugs: ["collapsible", "tabs", "card"],
  },
  {
    slug: "aspect-ratio",
    name: "Aspect Ratio",
    subCategory: "Layout",
    description: "Maintains locked geometric proportions across responsive containers.",
    relatedSlugs: ["card", "resizable", "scroll-area"],
  },
  {
    slug: "avatar",
    name: "Avatar",
    subCategory: "Display",
    description: "Circular user identity frame with live status indicator and fallback.",
    relatedSlugs: ["badge", "bubble", "hover-card"],
  },
  {
    slug: "breadcrumb",
    name: "Breadcrumb",
    subCategory: "Navigation",
    description: "Interactive hierarchy trail revealing current route depth.",
    relatedSlugs: ["navigation-menu", "pagination", "tabs"],
  },
  {
    slug: "card",
    name: "Card",
    subCategory: "Container",
    description: "Ready-to-use container with header, content and footer slots.",
    relatedSlugs: ["item", "separator", "empty"],
  },
  {
    slug: "carousel",
    name: "Carousel",
    subCategory: "Display",
    description: "Interactive deck slider with tactile circular triggers and dot indicators.",
    relatedSlugs: ["tabs", "card", "pagination"],
  },
  {
    slug: "collapsible",
    name: "Collapsible",
    subCategory: "Disclosure",
    description: "Smooth animated container expanding or hiding secondary details.",
    relatedSlugs: ["accordion", "thinking", "card"],
  },
  {
    slug: "direction",
    name: "Direction",
    subCategory: "Layout",
    description: "Toggles directional LTR / RTL context across UI subtrees.",
    relatedSlugs: ["separator", "typography", "card"],
  },
  {
    slug: "empty",
    name: "Empty",
    subCategory: "Feedback",
    description: "Dashed blank-state surface prompting creation or recovery actions.",
    relatedSlugs: ["card", "skeleton", "button"],
  },
  {
    slug: "item",
    name: "Item",
    subCategory: "Container",
    description: "Compact actionable list row pairing metadata with trailing actions.",
    relatedSlugs: ["card", "table", "badge"],
  },
  {
    slug: "kbd",
    name: "Kbd",
    subCategory: "Display",
    description: "Keycap badge rendering sculpted shortcut combinations.",
    relatedSlugs: ["command", "input", "tooltip"],
  },
  {
    slug: "label",
    name: "Label",
    subCategory: "Forms",
    description: "Accessible form label paired seamlessly with recessed text inputs.",
    relatedSlugs: ["field", "input", "textarea"],
  },
  {
    slug: "resizable",
    name: "Resizable",
    subCategory: "Layout",
    description: "Adjustable multi-pane split container with preset ratio triggers.",
    relatedSlugs: ["scroll-area", "aspect-ratio", "card"],
  },
  {
    slug: "scroll-area",
    name: "Scroll Area",
    subCategory: "Layout",
    description: "Tactile wheel-blur scrollable container with progressive edge depth.",
    relatedSlugs: ["message-scroller", "resizable", "card"],
  },
  {
    slug: "separator",
    name: "Separator",
    subCategory: "Layout",
    description: "Subtle 1px horizontal and vertical hairline dividers.",
    relatedSlugs: ["card", "breadcrumb", "menubar"],
  },
  {
    slug: "typography",
    name: "Typography",
    subCategory: "Display",
    description: "Geist Sans and Geist Mono scale pairings for clear hierarchy.",
    relatedSlugs: ["label", "kbd", "code-block"],
  },

  /* ----------------------------- Inputs (16) ------------------------------ */
  {
    slug: "button-group",
    name: "Button Group",
    subCategory: "Controls",
    description: "Attached group of actions with a thumb that slides to the chosen one.",
    relatedSlugs: ["button", "segmented-control", "toggle-group"],
  },
  {
    slug: "calendar",
    name: "Calendar",
    subCategory: "Inputs",
    description: "Interactive day grid selector for scheduling and range workflows.",
    relatedSlugs: ["date-picker", "popover", "card"],
  },
  {
    slug: "checkbox",
    name: "Checkbox",
    subCategory: "Controls",
    description: "Tactile square control with animated SVG checkmark transition.",
    relatedSlugs: ["switch", "radio-group", "field"],
  },
  {
    slug: "combobox",
    name: "Combobox",
    subCategory: "Inputs",
    description: "Filterable autocomplete dropdown menu with live keyboard search.",
    relatedSlugs: ["select", "command", "input"],
  },
  {
    slug: "date-picker",
    name: "Date Picker",
    subCategory: "Inputs",
    description: "Popover calendar trigger updating formatted date strings live.",
    relatedSlugs: ["range-picker", "calendar", "popover"],
  },
  {
    slug: "animated-buttons",
    name: "Animated Buttons",
    subCategory: "Controls",
    isNew: true,
    description: "Primary, secondary, outline, ghost, destructive, icon-only and link buttons with a spring press, shine sweep, ink ripple, per-icon hover motion and loading/done states.",
    relatedSlugs: ["button", "motion-button", "button-with-icon"],
    usageCode: `import { AnimatedButton, AnimatedButtonStyles } from "@/components/showcase/animated-buttons";


export default function Example() {
  return (
    <>
      <AnimatedButtonStyles />
      <AnimatedButton trailingIcon={<span aria-hidden>→</span>}>Get started</AnimatedButton>
      <AnimatedButton variant="secondary" size="lg" trailingIcon={<span aria-hidden>↓</span>} iconMotion="drop">
        Download
      </AnimatedButton>
    </>
  );
}`,
    props: [
      { name: "variant", type: '"primary" | "secondary" | "outline" | "ghost" | "destructive" | "link"', defaultValue: '"primary"', description: "Surface style. Primary inverts with the theme." },
      { name: "size", type: '"sm" | "md" | "lg" | "icon"', defaultValue: '"md"', description: "Height, padding and icon size." },
      { name: "icon / trailingIcon", type: "ReactNode", description: "Icons before or after the label." },
      { name: "iconMotion", type: '"nudge" | "drop" | "wiggle" | "tilt" | "swap" | "none"', defaultValue: '"nudge"', description: "How the icon reacts on hover." },
      { name: "loading / done", type: "boolean", defaultValue: "false", description: "Swap the label for a spinner or a popping check without changing width." },
      { name: "ripple", type: "boolean", defaultValue: "true", description: "Ink ripple from the press point." },
    ],
  },
  {
    slug: "event-calendar",
    name: "Event Calendar",
    subCategory: "Date",
    isNew: true,
    description: "Month and week calendar with colored event chips, multi-day spans laid out in lanes, cancelled strikethrough, today highlight, a live now-line and animated month navigation.",
    relatedSlugs: ["calendar", "range-picker", "date-picker"],
    usageCode: `import { EventCalendar } from "@/components/showcase/event-calendar";

export default function Example() {
  return (
    <EventCalendar
      events={[
        { id: "1", title: "Sprint Planning", start: new Date(2026, 11, 8, 9), color: "violet" },
        { id: "2", title: "Workshop", start: new Date(2026, 11, 22, 9), end: new Date(2026, 11, 24, 17), color: "rose" },
        { id: "3", title: "Client Call", start: new Date(2026, 11, 5, 14), color: "rose", cancelled: true },
      ]}
    />
  );
}`,
    props: [
      { name: "events", type: "CalendarEvent[]", description: "{ id, title, start, end?, allDay?, color?, cancelled? }. Events whose end falls on a later day span across cells." },
      { name: "defaultView", type: '"month" | "week"', defaultValue: '"month"', description: "View shown first; switch from the header menu." },
      { name: "initialDate", type: "Date", description: "Month or week shown first. Defaults to today." },
      { name: "onNewEvent", type: "(day: Date) => void", description: "New event button (selected day) and double-click on a day." },
      { name: "onEventClick", type: "(event: CalendarEvent) => void", description: "Called when a chip is clicked." },
      { name: "compact", type: "boolean", defaultValue: "false", description: "Shorter cells for cards." },
    ],
  },
  {
    slug: "live-orb",
    name: "Live Orb",
    category: "ai-native",
    subCategory: "Voice",
    isNew: true,
    description: "Voice-assistant face: a sphere with two pill eyes that wander, follow the pointer, foreshorten near the rim, blink and squint while speaking. Auto, custom colour or WebGL fluid fill.",
    relatedSlugs: ["ai-orb", "loading-state", "prompt-bar"],
    usageCode: `import { LiveOrb } from "@/components/showcase/live-orb";

export default function Example() {
  return <LiveOrb variant="webgl" state="listening" size={160} />;
}`,
    props: [
      { name: "variant", type: '"auto" | "custom" | "webgl"', defaultValue: '"auto"', description: "Auto inverts with the theme, custom uses color, webgl renders a domain-warped shader." },
      { name: "state", type: '"idle" | "listening" | "thinking" | "speaking"', defaultValue: '"idle"', description: "Drives gaze, blinking, breathing, halo and voice pulse." },
      { name: "color", type: "string", defaultValue: '"#6d5efc"', description: "Fill for the custom variant; eye colour is picked for contrast." },
      { name: "colors", type: "[string, string, string, string]", description: "Shader palette for the webgl variant." },
      { name: "size", type: "number", defaultValue: "180", description: "Diameter in px." },
      { name: "followPointer", type: "boolean", defaultValue: "true", description: "Eyes track the pointer when it moves nearby." },
    ],
  },
  {
    slug: "range-picker",
    name: "Range Picker",
    subCategory: "Date",
    isNew: true,
    description: "Dual-endpoint calendar range selector with live hover span preview and quick presets.",
    relatedSlugs: ["date-picker", "calendar", "slider"],
    props: [
      {
        name: "defaultRange",
        type: "[number, number]",
        defaultValue: "[4, 11]",
        description: "Initial start and end day indices highlighted on mount.",
      },
      {
        name: "presets",
        type: "readonly { label: string; days: number }[]",
        defaultValue: "[3d, 7d, 14d]",
        description: "Quick duration preset pills displayed inside the popover.",
      },
      {
        name: "onRangeChange",
        type: "(range: [number, number] | null) => void",
        description: "Callback fired when a new start/end range is applied or cleared.",
      },
    ],
  },
  {
    slug: "field",
    name: "Field",
    subCategory: "Forms",
    description: "Complete form input wrapper with label and live validation copy.",
    relatedSlugs: ["label", "input", "input-group"],
  },
  {
    slug: "input-group",
    name: "Input Group",
    subCategory: "Inputs",
    description: "Recessed input paired with inline leading protocol prefix and suffix.",
    relatedSlugs: ["input", "field", "button-group"],
  },
  {
    slug: "input-otp",
    name: "Input OTP",
    subCategory: "Inputs",
    description: "Multi-digit one-time verification code slots with auto-advance focus.",
    relatedSlugs: ["field", "input", "kbd"],
  },
  {
    slug: "native-select",
    name: "Native Select",
    subCategory: "Inputs",
    description: "Accessible browser-native select wrapped in tactile ComposeUI styling.",
    relatedSlugs: ["select", "combobox", "field"],
  },
  {
    slug: "radio-group",
    name: "Radio Group",
    subCategory: "Controls",
    description: "Mutually exclusive option cards with an animated dot.",
    relatedSlugs: ["checkbox", "approval-card", "switch"],
  },
  {
    slug: "select",
    name: "Select",
    subCategory: "Inputs",
    description: "Custom floating menu selector with animated checkmark state.",
    relatedSlugs: ["native-select", "combobox", "dropdown-menu"],
  },
  {
    slug: "textarea",
    name: "Textarea",
    subCategory: "Inputs",
    description: "Multiline text field that grows with its text, with a live character counter.",
    relatedSlugs: ["input", "field", "prompt-bar"],
  },
  {
    slug: "toggle",
    name: "Toggle",
    subCategory: "Controls",
    description: "Two-state pressed button for toolbar modes and pin toggles.",
    relatedSlugs: ["toggle-group", "button", "switch"],
  },
  {
    slug: "toggle-group",
    name: "Toggle Group",
    subCategory: "Controls",
    description: "Multi-select formatting bar with pressed-state pills.",
    relatedSlugs: ["toggle", "segmented-control", "button-group"],
  },
  {
    slug: "theme-toggle",
    example: { from: "@/components/ui/theme-toggle", component: "ThemeToggleControl", defaultImport: true },
    name: "Theme Toggle",
    subCategory: "Controls",
    isNew: true,
    description: "View Transitions powered theme switcher with selectable geometric reveal effects.",
    relatedSlugs: ["switch", "toggle", "dropdown-menu"],
    props: [
      {
        name: "effect",
        type: '"triangle" | "triangle-blur" | "circle" | "circle-blur" | "circle-blur-top-left" | "polygon" | "polygon-gradient"',
        defaultValue: '"circle-blur"',
        description: "Geometric View Transition reveal preset persisted in localStorage.",
      },
      {
        name: "showEffectPicker",
        type: "boolean",
        defaultValue: "true",
        description: "Displays the compact Effect selector dropdown next to the toggle button.",
      },
      {
        name: "compact",
        type: "boolean",
        defaultValue: "false",
        description: "Condenses the effect trigger label for navigation bars.",
      },
    ],
  },
  {
    slug: "pagination",
    name: "Pagination",
    subCategory: "Navigation",
    description: "Page index switcher with directional previous and next triggers.",
    relatedSlugs: ["data-table", "table", "breadcrumb"],
  },
  {
    slug: "chart",
    usageCode: `"use client";

import { ChartContainer } from "@/components/ui/chart";
import { Bar, BarChart } from "recharts";

export function RequestsChart() {
  return (
    <ChartContainer config={{ requests: { label: "Requests", color: "#6366f1" } }}>
      <BarChart data={[{ requests: 12 }, { requests: 18 }, { requests: 15 }]}>
        <Bar dataKey="requests" fill="var(--color-requests)" />
      </BarChart>
    </ChartContainer>
  );
}`,
    name: "Chart",
    category: "charts",
    subCategory: "Primitives",
    description: "Composable flat bar chart container powered by ComposeUI palette tokens.",
    relatedSlugs: ["daily-sessions", "hatched-revenue", "segmented-metrics"],
  },
  {
    slug: "hairline-bar-chart-3d",
    name: "Hairline Bar Chart 3D",
    category: "charts",
    subCategory: "Bar Chart",
    isNew: true,
    description: "Grouped 3D bar chart drawn as true cuboids in SVG, so every edge stays a 1px line. Series differ by surface (plain, hatched, dotted, solid), back walls carry value guides, bars grow in and you can drag to orbit.",
    relatedSlugs: ["daily-sessions", "hairline-globe", "chart"],
    usageCode: `import { HairlineBarChart3D } from "@/components/showcase/hairline-bar-chart-3d";

const data = [
  { label: "Jan", values: [42, 28, 18] },
  { label: "Feb", values: [58, 34, 22] },
  { label: "Mar", values: [51, 46, 25] },
];

export default function Example() {
  return <HairlineBarChart3D data={data} series={["Web", "API", "Edge"]} yaw={-32} pitch={26} />;
}`,
    props: [
      { name: "data", type: "{ label: string; values: number[] }[]", description: "One entry per category; one value per series (first series sits in the back row)." },
      { name: "series", type: "string[]", defaultValue: '["Web", "API", "Edge"]', description: "Legend names, one per row of bars." },
      { name: "surfaces", type: '("plain" | "hatch" | "dots" | "solid")[]', defaultValue: '["plain", "hatch", "dots"]', description: "Surface per series; cycles when there are more series." },
      { name: "width / height", type: "number", defaultValue: "440 / 300", description: "SVG size in px; the scene auto-fits." },
      { name: "yaw / pitch", type: "number", defaultValue: "-32 / 26", description: "View angles in degrees. Dragging orbits from here." },
      { name: "barSize", type: "number", defaultValue: "0.58", description: "Bar footprint as a fraction of its cell." },
      { name: "depthScale", type: "number", defaultValue: "0.55", description: "Height of the tallest bar relative to the floor." },
      { name: "hiddenEdges", type: '"dashed" | "none"', defaultValue: '"dashed"', description: "Draw edges behind each bar as dashed hairlines." },
      { name: "showWalls / showValues / highlightMax", type: "boolean", description: "Back walls with guides, value tags on every bar, outline the max bar." },
      { name: "animate", type: "boolean", defaultValue: "true", description: "Staggered grow-in on mount (skipped under reduced motion)." },
      { name: "formatValue", type: "(n: number) => string", description: "Formats ticks, tags and the legend readout." },
    ],
  },

  /* ---------------------------- Overlays (18) ----------------------------- */
  {
    slug: "alert",
    name: "Alert",
    subCategory: "Feedback",
    description: "Flat callout banner communicating neutral, success, or error states.",
    relatedSlugs: ["alert-dialog", "toast", "badge"],
  },
  {
    slug: "alert-dialog",
    name: "Alert Dialog",
    subCategory: "Overlay",
    description: "Blocking confirmation modal requiring explicit user confirmation.",
    relatedSlugs: ["dialog", "alert", "approval-card"],
  },
  {
    slug: "command",
    name: "Command",
    subCategory: "Overlay",
    description: "Fast filterable command menu with shortcut badges and action rows.",
    relatedSlugs: ["combobox", "kbd", "dropdown-menu"],
  },
  {
    slug: "context-menu",
    name: "Context Menu",
    subCategory: "Overlay",
    description: "Right-click action menu with submenus, checkbox items and keyboard navigation.",
    relatedSlugs: ["dropdown-menu", "menubar", "popover"],
  },
  {
    slug: "dialog",
    name: "Dialog",
    subCategory: "Overlay",
    description: "Focused modal that traps focus, closes on Escape or an outside press, and returns focus to its trigger.",
    relatedSlugs: ["alert-dialog", "sheet", "drawer"],
    props: [
      { name: "modal", type: 'boolean | "trap-focus"', defaultValue: "true", description: "true makes the page inert; \"trap-focus\" keeps it scrollable and clickable." },
      { name: "open / defaultOpen", type: "boolean", description: "Controlled or initial open state." },
      { name: "onOpenChange", type: "(open: boolean) => void", description: "Runs when the dialog wants to open or close." },
      { name: "closeOnOutsidePress", type: "boolean", defaultValue: "true", description: "Whether a press outside the content closes it." },
      { name: "inline", type: "boolean", description: "On DialogContent: render in place, inside a frame, instead of above the page." },
    ],
  },
  {
    slug: "drawer",
    name: "Drawer",
    subCategory: "Overlay",
    description: "Spring-loaded bottom sheet with a scaled-back page, dimmed backdrop and drag-to-dismiss handle.",
    relatedSlugs: ["sheet", "dialog", "popover"],
  },
  {
    slug: "dropdown-menu",
    name: "Dropdown Menu",
    subCategory: "Overlay",
    description: "Floating account and action menu with keyboard navigation and typeahead.",
    relatedSlugs: ["context-menu", "select", "menubar"],
  },
  {
    slug: "hover-card",
    name: "Hover Card",
    subCategory: "Overlay",
    description: "Preview card surfacing rich context on pointer hover or focus.",
    relatedSlugs: ["popover", "tooltip", "avatar"],
  },
  {
    slug: "menubar",
    name: "Menubar",
    subCategory: "Navigation",
    description: "Desktop-style persistent top menu bar with expandable sub-options.",
    relatedSlugs: ["navigation-menu", "dropdown-menu", "tabs"],
  },
  {
    slug: "navigation-menu",
    name: "Navigation Menu",
    subCategory: "Navigation",
    description: "Horizontal navigation links with expandable multi-column descriptions.",
    relatedSlugs: ["menubar", "breadcrumb", "tabs"],
  },
  {
    slug: "popover",
    name: "Popover",
    subCategory: "Overlay",
    description: "Floating panel for compact inline editing.",
    relatedSlugs: ["hover-card", "tooltip", "date-picker"],
  },
  {
    slug: "progress",
    name: "Progress",
    subCategory: "Feedback",
    description: "Smooth animated completion bar tracking async tasks and builds.",
    relatedSlugs: ["spinner", "skeleton", "segmented-metrics"],
  },
  {
    slug: "sheet",
    name: "Sheet",
    subCategory: "Overlay",
    description: "Slide-out side panel extending the main dialog pattern cleanly.",
    relatedSlugs: ["drawer", "dialog", "popover"],
  },
  {
    slug: "skeleton",
    name: "Skeleton",
    subCategory: "Feedback",
    description: "Pulsing placeholder frame displayed while async content hydrates.",
    relatedSlugs: ["spinner", "loading-state", "empty"],
  },
  {
    slug: "spinner",
    name: "Spinner",
    subCategory: "Feedback",
    description: "Crisp SVG radial activity ring across small, medium, and large sizes.",
    relatedSlugs: ["loading-state", "progress", "skeleton"],
  },
  {
    slug: "toast",
    name: "Toast",
    subCategory: "Feedback",
    description: "Transient notification pill with inline Undo trigger.",
    relatedSlugs: ["alert", "badge", "popover"],
  },
  {
    slug: "tooltip",
    name: "Tooltip",
    subCategory: "Overlay",
    description: "Compact high-contrast helper label shown on hover or keyboard focus.",
    relatedSlugs: ["hover-card", "popover", "kbd"],
  },

  /* ---------------------------- Data & AI (11) ---------------------------- */
  {
    slug: "attachment",
    name: "Attachment",
    category: "ai-native",
    subCategory: "Composer",
    description: "Removable file chips displaying filename, size, and quick restore.",
    relatedSlugs: ["prompt-bar", "bubble", "badge"],
  },
  {
    slug: "bubble",
    name: "Bubble",
    category: "ai-native",
    subCategory: "Conversation",
    description: "Opposing user and assistant message bubbles tuned for chat threads.",
    relatedSlugs: ["message", "message-scroller", "streaming-text"],
  },
  {
    slug: "code-block",
    name: "Code Block",
    subCategory: "Display",
    isNew: true,
    description: "Syntax-framed code card with language dot, filename header, and copy trigger.",
    relatedSlugs: ["typography", "tool-chips", "card"],
  },
  {
    slug: "data-table",
    name: "Data Table",
    subCategory: "Data",
    description: "Filterable and sortable invoice grid.",
    relatedSlugs: ["table", "pagination", "combobox"],
  },
  {
    slug: "marker",
    name: "Marker",
    category: "ai-native",
    subCategory: "Traces",
    description: "Inline numbered citation markers revealing clickable source cards.",
    relatedSlugs: ["streaming-text", "message", "tooltip"],
  },
  {
    slug: "message",
    name: "Message",
    category: "ai-native",
    subCategory: "Conversation",
    description: "Structured assistant response block with inline helpful action.",
    relatedSlugs: ["bubble", "streaming-text", "message-scroller"],
  },
  {
    slug: "message-scroller",
    name: "Message Scroller",
    category: "ai-native",
    subCategory: "Conversation",
    description: "Scrollable message viewport supporting live stream append actions.",
    relatedSlugs: ["scroll-area", "message", "bubble"],
  },
  {
    slug: "questionnaire",
    name: "Questionnaire",
    category: "ai-native",
    subCategory: "Workflow",
    description: "Interactive single- or multi-step intake card with submission state.",
    relatedSlugs: ["approval-card", "radio-group", "field"],
  },
  {
    slug: "table",
    name: "Table",
    subCategory: "Data",
    description: "Responsive flat hairline table for structured metrics and inventories.",
    relatedSlugs: ["data-table", "item", "pagination"],
  },
  {
    slug: "tabs",
    name: "Tabs",
    subCategory: "Navigation",
    description: "Tab bar with a sliding indicator between content views.",
    relatedSlugs: ["segmented-control", "accordion", "navigation-menu"],
  },
  {
    slug: "trace",
    name: "Trace",
    category: "ai-native",
    subCategory: "Traces",
    isNew: true,
    description: "Nested execution span waterfall showing timing bars across agent phases.",
    relatedSlugs: ["thinking", "tool-chips", "progress"],
  },
];

export const BASE_PRIMITIVES_CATALOG: readonly ComponentItem[] =
  PRIMITIVE_SEEDS.map(makeItem);
