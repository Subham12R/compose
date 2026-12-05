# Contributing to ComposeUI

Thank you for your interest in contributing to **ComposeUI**! Whether you are fixing an accessibility edge case, refining motion physics, improving CLI/MCP tooling, or proposing a new tactile primitive, your contributions are welcome.

By participating in this project, you agree to abide by our [Code of Conduct](./CODE_OF_CONDUCT.md).

---

## Table of Contents

1. [Development Setup](#development-setup)
2. [Repository Structure](#repository-structure)
3. [Design & Engineering Principles](#design--engineering-principles)
4. [Adding or Updating a Component](#adding-or-updating-a-component)
5. [CLI & MCP Static Registry](#cli--mcp-static-registry)
6. [Pre-PR Verification Checklist](#pre-pr-verification-checklist)
7. [Pull Request Guidelines](#pull-request-guidelines)

---

## Development Setup

### Prerequisites
- **Node.js** `>= 20.x`
- **npm** `>= 10.x`

### Quick Start
```bash
# 1. Clone your fork
git clone https://github.com/<your-username>/compose.git
cd compose

# 2. Install dependencies
npm install

# 3. Copy optional environment template (MongoDB / Dodo are only needed for sponsor checkout)
cp .env.example .env

# 4. Start the local Next.js dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to preview the homepage, `/components`, `/blocks`, `/charts`, and `/docs`. The app runs cleanly offline without MongoDB or payment keys configured.

---

## Repository Structure

```text
compose/
├── app/                        # Next.js App Router pages, SEO metadata, API routes & globals.css
├── components/
│   ├── blocks/                 # Full-section & application shell blocks (sidebar-01, chat-01, etc.)
│   ├── showcase/               # Interactive motion, WebGL, 3D, and AI-native primitives
│   └── ui/                     # Core design-system surfaces, charts, studio workbench & navbar
├── lib/
│   ├── components-catalog.ts   # Canonical component metadata, props docs, and usage snippets
│   ├── base-primitives-catalog.ts
│   └── seo.ts                  # Shared OpenGraph, Twitter, and canonical metadata helpers
├── packages/
│   ├── compose-ui/             # Publishable `compose-ui-cli` npm package
│   └── compose-ui-mcp/         # Publishable `compose-ui-mcp` Model Context Protocol server
├── public/
│   ├── r/                      # Generated static JSON component registry & tokens.css
│   ├── llms.txt                # Generated AI-readable catalog index
│   └── llms-full.txt           # Generated full component & prop specification
└── scripts/
    └── build-registry.mjs      # Compiles public/r/*, llms.txt, and syncs CLI/MCP registries
```

---

## Design & Engineering Principles

Every ComposeUI piece shares a distinct tactile language:

1. **Concentric Corner Geometry**
   Always maintain `outerRadius - padding = innerRadius` so specular catchlights stay equidistant around corners:
   - Example: `.bevel-frame-outer rounded-[16px] p-1` (`4px` gap) wrapping `.bevel-frame-inner rounded-[12px]`.
   - Example: `.bevel-frame-outer rounded-[14px] p-1` (`4px` gap) wrapping `.bevel-surface rounded-[10px]`.

2. **Dual-Theme & Scoped Theme Support**
   Components render inside both global `.dark` mode and the Component Studio's scoped `[data-theme-scope="light"]` / `[data-theme-scope="dark"]` previewer. Prefer existing `.bevel-*` utilities (`bevel-surface`, `bevel-well`, `bevel-btn`, `bevel-btn-primary`, `bevel-tab-thumb`, `bevel-pill`) and standard Tailwind `dark:` variants.

3. **Natural Motion & Reduced-Motion Respect**
   - Keep animations on the compositor (`transform`, `opacity`, `clip-path`) using calm spring/ease curves such as `cubic-bezier(0.22, 1, 0.36, 1)`.
   - Always honor `prefers-reduced-motion: reduce` (`motion-reduce:transition-none` or `window.matchMedia("(prefers-reduced-motion: reduce)")`).

4. **Keyboard & Screen-Reader Accessibility**
   - Every interactive control must be reachable via keyboard (`Tab`, `Arrow` keys, `Enter`/`Space`, `Escape` to dismiss overlays) with visible `:focus-visible` states and accurate ARIA attributes.
   - When rendering a `compact` thumbnail preview for `/components` directory cards (which sit inside a `<Link>`), never emit nested `<a href="...">` tags inside the compact preview.

5. **Zero Unnecessary Dependencies**
   Registry components copy directly into users' projects via `npx compose-ui-cli add <slug>`. Keep components self-contained using React, Tailwind CSS, `@/lib/utils`, and ComposeUI's internal primitives rather than adding heavy third-party packages.

---

## Adding or Updating a Component

1. **Implement the component** in `components/showcase/<name>.tsx`, `components/ui/<name>.tsx`, or `components/blocks/<name>.tsx`.
2. **Register metadata & props** in `lib/components-catalog.ts` (`SOT_CATALOG` or `BASE_PRIMITIVES_CATALOG`).
3. **Wire studio previews** in `components/ui/component-preview.tsx` (and `LARGE_PREVIEW_SLUGS` in `components/ui/components-directory.tsx` if wide).
4. **Map the source file** in `scripts/build-registry.mjs` (`FILE_OVERRIDES` for components or `BLOCK_ITEMS` for blocks) so the CLI ships the real source file and automatically resolves relative/internal dependencies.
5. **Rebuild the static registry**:
   ```bash
   npm run build:registry
   ```

---

## CLI & MCP Static Registry

Running `npm run build:registry` executes `scripts/build-registry.mjs`, which:
- Generates `public/r/<slug>.json`, `public/r/index.json`, and `public/r/tokens.css`.
- Mirrors the static registry into `packages/compose-ui/registry/` and `packages/compose-ui-mcp/registry/` for offline CLI & MCP usage.
- Regenerates `public/llms.txt` and `public/llms-full.txt`.

Always commit the regenerated registry files alongside component changes so `public/r/` and the CLI packages remain in sync.

---

## Pre-PR Verification Checklist

Before opening a Pull Request, run all four checks from the repository root and confirm zero errors:

```bash
npm run build:registry
npx tsc --noEmit
npm run lint
npm run build
```

---

## Pull Request Guidelines

- Keep PRs focused on a single feature, component, or bugfix.
- Include **before/after screenshots or a short screen recording** for any visual or motion changes (covering both Light and Dark themes).
- Reference any related GitHub issue (`Fixes #123`).

Questions or ideas? Open a GitHub Discussion/Issue or reach out at [hello@subham12r.dev](mailto:hello@subham12r.dev).
