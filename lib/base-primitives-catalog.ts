import type {
  ComponentCategory,
  ComponentItem,
  PropDoc,
} from "./components-catalog";

interface PrimitiveSeed {
  slug: string;
  name: string;
  category?: ComponentCategory;
  subCategory: string;
  description: string;
  isNew?: boolean;
  props?: readonly PropDoc[];
  relatedSlugs: readonly [string, string, string];
}

function makeItem(seed: PrimitiveSeed): ComponentItem {
  const pascal = seed.name.replace(/[^a-zA-Z0-9]+/g, "");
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
    usageCode: `"use client";

import { ${pascal} } from "@/components/compose/${seed.slug}";

export function ${pascal}Example() {
  return <${pascal} />;
}`,
    sourceCode: `"use client";

export interface ${pascal}Props {
  className?: string;
  variant?: "bevel" | "flat";
}

export function ${pascal}({ className = "", variant = "bevel" }: ${pascal}Props) {
  const surface = variant === "bevel" ? "bevel-surface" : "border border-black/[0.08]";
  return (
    <div className={\`rounded-[10px] p-3 \${surface} \${className}\`}>
      ${seed.name}
    </div>
  );
}`,
    props:
      seed.props ?? [
        {
          name: "variant",
          type: '"bevel" | "flat"',
          defaultValue: '"bevel"',
          description: "Switches between concentric sculpted bevel and flat hairline surface.",
        },
        {
          name: "className",
          type: "string",
          description: "Optional utility classes merged onto the root container.",
        },
      ],
    relatedSlugs: seed.relatedSlugs,
  };
}

const PRIMITIVE_SEEDS: readonly PrimitiveSeed[] = [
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
    description: "Concentric 12px/8px surface container for headers, wells, and footers.",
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
    relatedSlugs: ["separator", "typography", "sidebar"],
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
    description: "Compact actionable list row pairing metadata with trailing bevel triggers.",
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
    relatedSlugs: ["sidebar", "scroll-area", "aspect-ratio"],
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
    description: "Attached multi-action beveled group sharing a unified recessed rail.",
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
    description: "Mutually exclusive beveled option cards with animated dot selection.",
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
    description: "Multiline beveled text editor with live character counter and reset.",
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
    description: "Multi-select formatting bar with active beveled thumb pills.",
    relatedSlugs: ["toggle", "segmented-control", "button-group"],
  },
  {
    slug: "theme-toggle",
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
    name: "Chart",
    category: "charts",
    subCategory: "Primitives",
    description: "Composable flat bar chart container powered by ComposeUI palette tokens.",
    relatedSlugs: ["daily-sessions", "hatched-revenue", "segmented-metrics"],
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
    description: "Right-click triggered action menu sculpted in concentric frames.",
    relatedSlugs: ["dropdown-menu", "menubar", "popover"],
  },
  {
    slug: "dialog",
    name: "Dialog",
    subCategory: "Overlay",
    description: "Focused modal container overlaid over inactive page surfaces.",
    relatedSlugs: ["alert-dialog", "sheet", "drawer"],
  },
  {
    slug: "drawer",
    name: "Drawer",
    subCategory: "Overlay",
    description: "Bottom slide-up drawer surface suited for mobile and quick edits.",
    relatedSlugs: ["sheet", "dialog", "popover"],
  },
  {
    slug: "dropdown-menu",
    name: "Dropdown Menu",
    subCategory: "Overlay",
    description: "Floating account and action menu triggered cleanly from a bevel button.",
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
    description: "Floating concentric container for compact inline editing.",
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
    relatedSlugs: ["drawer", "sidebar", "dialog"],
  },
  {
    slug: "sidebar",
    name: "Sidebar",
    subCategory: "Navigation",
    description: "Collapsible vertical workspace navigation rail with active item pills.",
    relatedSlugs: ["sheet", "resizable", "navigation-menu"],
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
    description: "Filterable and sortable invoice grid wrapped in concentric frames.",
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
    description: "Beveled tab bar switching cleanly between stacked content views.",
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
