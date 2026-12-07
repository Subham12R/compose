# Plan: finish the ComposeUI primitives

This plan is for an agent working in this repo. ComposeUI already has 43 finished components in `components/compose/`. This plan covers the rest. Do the phases in order, and finish and verify each component before starting the next.

## What ComposeUI is (read first)

- ComposeUI is a multi-design component library: **premium components that feel alive and are ready to use**.
- The components are **our primitives**. Never write "ui-sdk", "Base UI", "shadcn", "bevel" or "concentric" in any user-facing copy: page text, catalog descriptions, SEO, docs or snippet comments. Import lines in source code are fine.
- Users install components with our own CLI, `npx compose-ui-cli add <slug>`, never with shadcn.

## Hard rules

1. **Do not edit or overwrite these 43 finished files** in `components/compose/`:
   accordion, alert-dialog, aspect-ratio, avatar, breadcrumb, button-group, calendar, card, carousel, checkbox, collapsible, combobox, command, context-menu, date-picker, dialog, direction, drawer, dropdown-menu, field, hover-card, input-group, input-otp, label, menubar, native-select, navigation-menu, pagination, popover, progress, radio-group, range-picker, resizable, scroll-area, select, separator, sheet, tabs, textarea, toast, toggle-group, toggle, tooltip.
   If one of them needs a change, stop and ask instead.
2. **Do not touch `components/showcase/wallet.tsx`** or the wallet entries in the catalog. Another workstream owns the wallet.
3. **Do not commit, push, switch branches or open PRs.** Leave the changes in the working tree for review.
4. **Do not delete demos.** Replace each demo's hand-written markup with the new component, keeping the demo's behavior and look.

## How a component is built

Copy the patterns from an existing finished file. Good references are `components/compose/dialog.tsx` (behavior parts), `card.tsx` (plain markup) and `pagination.tsx` (state-driven classes).

- **File:** `components/compose/<slug>.tsx`. The file name must equal the catalog slug, because `scripts/build-registry.mjs` ships `components/compose/<slug>.tsx` automatically.
- **Exports:** named exports, one per part, for example `Alert`, `AlertTitle` and `AlertDescription`.
- **Class names:** every part accepts `className` and merges it last with `cn()` from `@/lib/utils`. `styledPart()` in `lib/styled-part.tsx` is a shortcut for simple wrappers.
- **Behavior:** if `node_modules/@ui-sdk/react/docs/components/` has a doc for the part, build on it and read that doc first. Also read `node_modules/@ui-sdk/react/docs/llms.txt` once. Otherwise write plain semantic HTML with correct ARIA, and skip `"use client"` unless the part needs state or effects.
- **Look:** use the existing surface classes from `app/globals.css`: `bevel-btn`, `bevel-btn-primary`, `bevel-well`, `bevel-surface`, `bevel-pill`, `bevel-frame-outer` / `bevel-frame-inner`, `bevel-menu-panel`, `bevel-tab-thumb`, `micro-pop`, `ai-fade-up`. The class names are internal; do not mention them in copy.
- **Alive:** add one small, purposeful motion per component, such as a pop on select, a shimmer, an eased height or a fade-up. Respect `motion-reduce:`.
- **Dark mode:** every color needs a `dark:` pair.

### Gotchas

- **Surface classes in variants:** `bevel-*` classes are plain CSS classes, so `data-selected:bevel-btn-primary` does nothing. Pass a function instead: `className={(state) => cn(state.selected ? "bevel-btn-primary" : "bevel-btn", className)}`.
- **State attributes:** parts expose `data-slot` plus state attributes such as `data-open`, `data-selected`, `data-highlighted`, `data-disabled`, `data-starting-style` and `data-ending-style`. Style with `data-open:` variants for ordinary utilities.
- **Table cells:** a table part renders `<td>`/`<th>`, so never put `flex` on the cell itself. Wrap the content in an inner element.
- **Inputs:** the SDK input carries padding from `web.css`. Override it with `px-0` when the input sits inside a styled row.

## Phase 1: static primitives (7)

Each of these has a catalog entry and a demo, but no component file. Build the file, then rewrite the demo to use it.

| Slug | Demo to rewrite | Parts to export |
|---|---|---|
| `alert` | `AlertDemo` in `components/showcase/primitives-overlays.tsx` | Alert (`variant`: default/success/warning/danger, `role="alert"` or `status`), AlertIcon, AlertTitle, AlertDescription, AlertAction |
| `skeleton` | `SkeletonDemo`, overlays file | Skeleton (shimmer, `aria-hidden`), SkeletonText (`lines` prop) |
| `spinner` | `SpinnerDemo`, overlays file | Spinner (`size`, `role="status"`, an `aria-label` defaulting to "Loading") |
| `empty` | `EmptyDemo` in `primitives-layout.tsx` | Empty, EmptyIcon, EmptyTitle, EmptyDescription, EmptyActions |
| `item` | `ItemDemo`, layout file | Item (`interactive` prop for a hover state), ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions |
| `kbd` | `KbdDemo`, layout file | Kbd, KbdGroup (a pressed animation when a matching key is held is a nice touch) |
| `typography` | `TypographyDemo`, layout file | H1, H2, H3, P, Lead, Muted, InlineCode, Blockquote, List |

## Phase 2: data and AI primitives (10)

These demos are in `components/showcase/primitives-data-ai.tsx` (except where noted). Read each demo before designing its API; the component should make that demo short.

| Slug | Notes |
|---|---|
| `table` | Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption. Semantic `<table>`. |
| `data-table` | Builds on `table`. Sorting by column header (`aria-sort`), row selection with the compose Checkbox, an empty state with the `empty` component. |
| `code-block` | CodeBlock with a copy button (Clipboard API, a check icon for 1.5s), optional filename header and line numbers. No new syntax-highlighting dependency. |
| `message` | Message, MessageAvatar (use compose Avatar), MessageContent, MessageActions; `from="user" | "assistant"`. |
| `bubble` | Bubble with a tail and `side` prop. |
| `message-scroller` | Auto-scrolls to the newest message, pauses when the user scrolls up, and shows a "jump to latest" button. Use compose ScrollArea. |
| `attachment` | Attachment chip with file icon, name, size and a remove button with an `aria-label`. |
| `marker` | Inline citation marker with a compose Tooltip or HoverCard for the source. |
| `questionnaire` | Step-through question card using compose RadioGroup and Pagination-style progress. |
| `trace` | Collapsible step list of an agent run (status dot, duration) using compose Collapsible. |

Leave `ChartPrimitiveDemo` and `ThemeToggleDemo` in `primitives-inputs.tsx` as they are; they are out of scope.

## Phase 3: new components from unused behavior parts (optional)

Only start this after phases 1 and 2 pass verification. The SDK has these parts that ComposeUI does not offer yet: slider, switch, number-input, password-input, file-input, meter, rating, segmented-control, toolbar, tree, timeline, time-input, token-input, autocomplete, color-picker.

For each one you add: create the component, add a catalog entry in `lib/base-primitives-catalog.ts` next to the similar entries (same shape as its neighbors), add a demo function in the matching `components/showcase/primitives-*.tsx` file and register it wherever its neighbors' demos are registered (search for a neighbor's demo name, such as `ToggleDemo`, to find every place). Start with switch, slider and segmented-control.

## For every component: wire it up

1. **Usage snippet:** add an entry to `PRIMITIVE_USAGE` in `lib/primitive-usage.ts`, keyed by slug. Snippets are template literals, so inside a snippet write `` \` `` for a backtick and `\${` for `${`. Import from `@/components/compose/<slug>`.
2. **Catalog copy:** if the entry in `lib/base-primitives-catalog.ts` mentions bevel, concentric, shadcn or ui-sdk, reword it around "premium, feels alive, ready to use".

## Verify (each component, before moving on)

1. Typecheck and lint:
   ```bash
   npx tsc --noEmit -p .
   npx eslint components/compose components/showcase lib/primitive-usage.ts
   ```
   No new errors. A pre-existing `LayoutProps` error from generated Next types can be ignored.
2. Typecheck the usage snippet by writing it to a scratch file and checking it:
   ```bash
   mkdir -p .usage-check && npx tsx -e 'import fs from "fs"; import {PRIMITIVE_USAGE} from "./lib/primitive-usage"; fs.writeFileSync(".usage-check/x.tsx", PRIMITIVE_USAGE["<slug>"])' && npx tsc --noEmit -p . 2>&1 | grep usage-check; rm -rf .usage-check
   ```
   No output means it passed.
3. Rebuild the registry and confirm the component ships:
   ```bash
   npm run build:registry
   ```
   `packages/compose-ui-mcp/registry/<slug>.json` must list `components/compose/<slug>.tsx`.
4. With `npm run dev` running, open `http://localhost:3000/components/<slug>`. Check that the demo renders with no console errors, that keyboard use works (Tab, Enter/Space, arrows, Escape where relevant), and that dark mode looks right.

## Done means

- Phases 1 and 2 each have a component file, a rewritten demo, a usage snippet and a registry entry, and every check above passes.
- No user-facing copy mentions ui-sdk, Base UI, shadcn, bevel or concentric.
- The 43 finished files and the wallet files are unchanged (`git diff --stat` shows none of them).
- A short report lists each component built, anything skipped and why, and any check that failed.
