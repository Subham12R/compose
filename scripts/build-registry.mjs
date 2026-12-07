#!/usr/bin/env node

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const require = createRequire(import.meta.url);
const ts = require("typescript");
const manifest = require("../package.json");
const dependencyRanges = { ...manifest.dependencies, ...manifest.devDependencies };

function loadTsCatalogModules() {
  const cache = new Map();

  function loadTsFile(absPath) {
    const resolved = absPath.endsWith(".ts") ? absPath : `${absPath}.ts`;
    if (cache.has(resolved)) {
      return cache.get(resolved).exports;
    }

    const source = fs.readFileSync(resolved, "utf8");
    const transpiled = ts.transpileModule(source, {
      fileName: resolved,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
        jsx: ts.JsxEmit.ReactJSX,
      },
    });

    const mod = { exports: {} };
    cache.set(resolved, mod);

    const localRequire = (specifier) => {
      if (specifier.startsWith("./") || specifier.startsWith("../")) {
        return loadTsFile(path.resolve(path.dirname(resolved), specifier));
      }
      if (specifier.startsWith("@/")) {
        return loadTsFile(path.resolve(ROOT, specifier.slice(2)));
      }
      return require(specifier);
    };

    const fn = vm.runInThisContext(
      `(function (exports, require, module, __filename, __dirname) {\n${transpiled.outputText}\n})`,
      { filename: resolved }
    );
    fn(mod.exports, localRequire, mod, resolved, path.dirname(resolved));
    return mod.exports;
  }

  return loadTsFile(path.join(ROOT, "lib/components-catalog.ts"));
}

const FILE_OVERRIDES = {
  // Motion components ship their real source. Files keep their repo path so
  // relative imports (./motion-kit, ./books) still resolve after install.
  "book-3d": { repoPath: "components/showcase/books.tsx", targetPath: "components/showcase/books.tsx" },
  "bookshelf": { repoPath: "components/showcase/books.tsx", targetPath: "components/showcase/books.tsx" },
  "profile-card": { repoPath: "components/showcase/motion-cards.tsx", targetPath: "components/showcase/motion-cards.tsx" },
  "balance-card": { repoPath: "components/showcase/motion-cards.tsx", targetPath: "components/showcase/motion-cards.tsx" },
  "swap-widget": { repoPath: "components/showcase/motion-cards.tsx", targetPath: "components/showcase/motion-cards.tsx" },
  "delivery-tracker": { repoPath: "components/showcase/motion-cards.tsx", targetPath: "components/showcase/motion-cards.tsx" },
  "signature-pad": { repoPath: "components/showcase/motion-cards.tsx", targetPath: "components/showcase/motion-cards.tsx" },
  "testimonial": { repoPath: "components/showcase/motion-text-dev.tsx", targetPath: "components/showcase/motion-text-dev.tsx" },
  "word-swap": { repoPath: "components/showcase/motion-text-dev.tsx", targetPath: "components/showcase/motion-text-dev.tsx" },
  "install-command": { repoPath: "components/showcase/motion-text-dev.tsx", targetPath: "components/showcase/motion-text-dev.tsx" },
  "line-map": { repoPath: "components/showcase/motion-text-dev.tsx", targetPath: "components/showcase/motion-text-dev.tsx" },
  "stars-button": { repoPath: "components/showcase/motion-text-dev.tsx", targetPath: "components/showcase/motion-text-dev.tsx" },
  "editor-toolbar": { repoPath: "components/showcase/motion-text-dev.tsx", targetPath: "components/showcase/motion-text-dev.tsx" },
  "toast-stack": { repoPath: "components/showcase/motion-text-dev.tsx", targetPath: "components/showcase/motion-text-dev.tsx" },
  "coverage-scanner": { repoPath: "components/showcase/motion-text-dev.tsx", targetPath: "components/showcase/motion-text-dev.tsx" },
  "file-dropzone": { repoPath: "components/showcase/media-primitives.tsx", targetPath: "components/showcase/media-primitives.tsx" },
  "credit-card": { repoPath: "components/showcase/credit-card.tsx", targetPath: "components/showcase/credit-card.tsx" },
  "thermal-heatmap": { repoPath: "components/showcase/crafted-widgets.tsx", targetPath: "components/showcase/crafted-widgets.tsx" },
  "image-compare": { repoPath: "components/showcase/crafted-widgets.tsx", targetPath: "components/showcase/crafted-widgets.tsx" },
  "emoji-reactor": { repoPath: "components/showcase/crafted-widgets.tsx", targetPath: "components/showcase/crafted-widgets.tsx" },
  "tick-slider": { repoPath: "components/showcase/tick-slider.tsx", targetPath: "components/showcase/tick-slider.tsx" },
  "scroll-text-reveal": { repoPath: "components/showcase/text-scroll-animations.tsx", targetPath: "components/showcase/text-scroll-animations.tsx" },
  "paragraph-mask-reveal": { repoPath: "components/showcase/text-scroll-animations.tsx", targetPath: "components/showcase/text-scroll-animations.tsx" },
  "scroll-highlight-paragraph": { repoPath: "components/showcase/text-scroll-animations.tsx", targetPath: "components/showcase/text-scroll-animations.tsx" },
  "split-headline-flip": { repoPath: "components/showcase/text-scroll-animations.tsx", targetPath: "components/showcase/text-scroll-animations.tsx" },
  "scroll-velocity-marquee": { repoPath: "components/showcase/text-scroll-animations.tsx", targetPath: "components/showcase/text-scroll-animations.tsx" },
  "magnetic-proximity-text": { repoPath: "components/showcase/text-scroll-animations.tsx", targetPath: "components/showcase/text-scroll-animations.tsx" },
  "text-reveal": { repoPath: "components/showcase/media-primitives.tsx", targetPath: "components/showcase/media-primitives.tsx" },
  "text-stagger": { repoPath: "components/showcase/media-primitives.tsx", targetPath: "components/showcase/media-primitives.tsx" },
  "text-blur": { repoPath: "components/showcase/media-primitives.tsx", targetPath: "components/showcase/media-primitives.tsx" },
  "text-scramble": { repoPath: "components/showcase/media-primitives.tsx", targetPath: "components/showcase/media-primitives.tsx" },
  "text-typewriter": { repoPath: "components/showcase/media-primitives.tsx", targetPath: "components/showcase/media-primitives.tsx" },
  "text-wave": { repoPath: "components/showcase/media-primitives.tsx", targetPath: "components/showcase/media-primitives.tsx" },
  "text-animations": { repoPath: "components/showcase/media-primitives.tsx", targetPath: "components/showcase/media-primitives.tsx" },
  "image-carousel": { repoPath: "components/showcase/media-primitives.tsx", targetPath: "components/showcase/media-primitives.tsx" },
  "animated-table": { repoPath: "components/showcase/media-primitives.tsx", targetPath: "components/showcase/media-primitives.tsx" },
  "selection-frame": { repoPath: "components/showcase/selection-frame.tsx", targetPath: "components/showcase/selection-frame.tsx" },
  "status-badges": { repoPath: "components/showcase/status-badges.tsx", targetPath: "components/showcase/status-badges.tsx" },
  "logo-grid": { repoPath: "components/showcase/logo-grid.tsx", targetPath: "components/showcase/logo-grid.tsx" },
  "notification-pill": { repoPath: "components/showcase/notification-pill.tsx", targetPath: "components/showcase/notification-pill.tsx" },
  "activity-toasts": { repoPath: "components/showcase/activity-toasts.tsx", targetPath: "components/showcase/activity-toasts.tsx" },
  "bending-toc": { repoPath: "components/showcase/bending-toc.tsx", targetPath: "components/showcase/bending-toc.tsx" },
  "isometric-sales-chart": { repoPath: "components/showcase/isometric-sales-chart.tsx", targetPath: "components/showcase/isometric-sales-chart.tsx" },
  "avatar-status-picker": { repoPath: "components/showcase/avatar-status-picker.tsx", targetPath: "components/showcase/avatar-status-picker.tsx" },
  "ai-effort-slider": { repoPath: "components/showcase/ai-effort-slider.tsx", targetPath: "components/showcase/ai-effort-slider.tsx" },
  "merge-pr-button": { repoPath: "components/showcase/merge-pr-button.tsx", targetPath: "components/showcase/merge-pr-button.tsx" },
  "review-pr-button": { repoPath: "components/showcase/review-pr-button.tsx", targetPath: "components/showcase/review-pr-button.tsx" },
  "voice-record-button": { repoPath: "components/showcase/voice-record-button.tsx", targetPath: "components/showcase/voice-record-button.tsx" },
  "progress-bars": { repoPath: "components/showcase/progress-bars.tsx", targetPath: "components/showcase/progress-bars.tsx" },
  "music-player": { repoPath: "components/showcase/music-player.tsx", targetPath: "components/showcase/music-player.tsx" },
  "inline-citations": { repoPath: "components/showcase/inline-citations.tsx", targetPath: "components/showcase/inline-citations.tsx" },
  "genie-viewer": { repoPath: "components/showcase/genie-viewer.tsx", targetPath: "components/showcase/genie-viewer.tsx" },
  "genie-menu": { repoPath: "components/showcase/genie-menu.tsx", targetPath: "components/showcase/genie-menu.tsx" },
  "hairline-macbook": { repoPath: "components/showcase/device-mockups.tsx", targetPath: "components/showcase/device-mockups.tsx" },
  "hairline-phone": { repoPath: "components/showcase/device-mockups.tsx", targetPath: "components/showcase/device-mockups.tsx" },
  "hairline-music-pod": { repoPath: "components/showcase/device-mockups.tsx", targetPath: "components/showcase/device-mockups.tsx" },
  "hairline-cube": { repoPath: "components/showcase/device-mockups.tsx", targetPath: "components/showcase/device-mockups.tsx" },
  "hairline-globe": { repoPath: "components/showcase/hairline-globe.tsx", targetPath: "components/showcase/hairline-globe.tsx" },
  "hairline-bar-chart-3d": { repoPath: "components/showcase/hairline-bar-chart-3d.tsx", targetPath: "components/showcase/hairline-bar-chart-3d.tsx" },
  "tablet-mockup": { repoPath: "components/showcase/mockups-3d.tsx", targetPath: "components/showcase/mockups-3d.tsx" },
  "macbook-mockup": { repoPath: "components/showcase/mockups-3d.tsx", targetPath: "components/showcase/mockups-3d.tsx" },
  "iphone-mockup": { repoPath: "components/showcase/mockups-3d.tsx", targetPath: "components/showcase/mockups-3d.tsx" },
  "samsung-mockup": { repoPath: "components/showcase/mockups-3d.tsx", targetPath: "components/showcase/mockups-3d.tsx" },
  "duo-mockup": { repoPath: "components/showcase/mockups-3d.tsx", targetPath: "components/showcase/mockups-3d.tsx" },
  "airpods-mockup": { repoPath: "components/showcase/mockups-3d.tsx", targetPath: "components/showcase/mockups-3d.tsx" },
  "macbook-frame": { repoPath: "components/showcase/flat-mockups.tsx", targetPath: "components/showcase/flat-mockups.tsx" },
  "iphone-frame": { repoPath: "components/showcase/flat-mockups.tsx", targetPath: "components/showcase/flat-mockups.tsx" },
  "ipad-frame": { repoPath: "components/showcase/flat-mockups.tsx", targetPath: "components/showcase/flat-mockups.tsx" },
  "browser-frame": { repoPath: "components/showcase/flat-mockups.tsx", targetPath: "components/showcase/flat-mockups.tsx" },
  "terminal-frame": { repoPath: "components/showcase/flat-mockups.tsx", targetPath: "components/showcase/flat-mockups.tsx" },
  "reviewer-select": { repoPath: "components/showcase/reviewer-select.tsx", targetPath: "components/showcase/reviewer-select.tsx" },
  "code-diff": { repoPath: "components/showcase/ai-extras.tsx", targetPath: "components/showcase/ai-extras.tsx" },
  "ai-orb": { repoPath: "components/showcase/ai-extras.tsx", targetPath: "components/showcase/ai-extras.tsx" },
  "animated-buttons": { repoPath: "components/showcase/animated-buttons.tsx", targetPath: "components/showcase/animated-buttons.tsx" },
  "activity-rings": { repoPath: "components/showcase/activity-rings.tsx", targetPath: "components/showcase/activity-rings.tsx" },
  "radar-comparison": { repoPath: "components/showcase/radar-comparison.tsx", targetPath: "components/showcase/radar-comparison.tsx" },
  "calendar-schedule": { repoPath: "components/showcase/calendar-schedule.tsx", targetPath: "components/showcase/calendar-schedule.tsx" },
  "model-picker": { repoPath: "components/showcase/model-picker.tsx", targetPath: "components/showcase/model-picker.tsx" },
  "spotlight-command": { repoPath: "components/showcase/spotlight-command.tsx", targetPath: "components/showcase/spotlight-command.tsx" },
  "notification-center": { repoPath: "components/showcase/notification-center.tsx", targetPath: "components/showcase/notification-center.tsx" },
  "event-calendar": { repoPath: "components/showcase/event-calendar.tsx", targetPath: "components/showcase/event-calendar.tsx" },
  "live-orb": { repoPath: "components/showcase/live-orb.tsx", targetPath: "components/showcase/live-orb.tsx" },
  "motion-button": { repoPath: "components/showcase/motion-primitives.tsx", targetPath: "components/showcase/motion-primitives.tsx" },
  "floating-input": { repoPath: "components/showcase/motion-primitives.tsx", targetPath: "components/showcase/motion-primitives.tsx" },
  "motion-dropdown": { repoPath: "components/showcase/motion-primitives.tsx", targetPath: "components/showcase/motion-primitives.tsx" },
  "flip-calendar": { repoPath: "components/showcase/motion-primitives.tsx", targetPath: "components/showcase/motion-primitives.tsx" },
  "range-selector": { repoPath: "components/showcase/motion-primitives.tsx", targetPath: "components/showcase/motion-primitives.tsx" },
  "motion-switch": { repoPath: "components/showcase/motion-primitives.tsx", targetPath: "components/showcase/motion-primitives.tsx" },
  "button": { repoPath: "components/ui/button.tsx", targetPath: "components/ui/button.tsx" },
  "button-with-icon": { repoPath: "components/ui/button-witn-icon.tsx", targetPath: "components/ui/button-witn-icon.tsx" },
  "liquid-pay-button": { repoPath: "components/ui/liquid-pay-button.tsx", targetPath: "components/ui/liquid-pay-button.tsx" },
  "glass-controls": { repoPath: "components/ui/glass-controls.tsx", targetPath: "components/ui/glass-controls.tsx" },
  "liquid-glass": {
    repoPath: "components/ui/liquid-glass.tsx",
    targetPath: "components/ui/liquid-glass.tsx",
  },
  "gooey-hover": {
    repoPath: "components/ui/gooey-hover.tsx",
    targetPath: "components/ui/gooey-hover.tsx",
  },
  "github-heatmap": {
    repoPath: "components/ui/github-heatmap.tsx",
    targetPath: "components/ui/github-heatmap.tsx",
  },
  "insights-block": {
    repoPath: "components/ui/insights-block.tsx",
    targetPath: "components/ui/insights-block.tsx",
  },
  signature: {
    repoPath: "components/ui/signature.tsx",
    targetPath: "components/ui/signature.tsx",
  },
  "rolling-counter": {
    repoPath: "components/ui/rolling-counter.tsx",
    targetPath: "components/ui/rolling-counter.tsx",
  },
  "logo-cloud": {
    repoPath: "components/ui/logo-cloud.tsx",
    targetPath: "components/ui/logo-cloud.tsx",
  },
  "segmented-control": {
    repoPath: "components/ui/segmented-tabs.tsx",
    targetPath: "components/ui/segmented-tabs.tsx",
  },
  "theme-toggle": {
    repoPath: "components/ui/theme-toggle.tsx",
    targetPath: "components/ui/theme-toggle.tsx",
  },
  chart: {
    repoPath: "components/ui/chart.tsx",
    targetPath: "components/ui/chart.tsx",
  },
  "visitor-traffic": {
    repoPath: "app/sections/visitor-area.tsx",
    targetPath: "components/ui/visitor-area.tsx",
  },
  "daily-sessions": {
    repoPath: "components/ui/charts.tsx",
    targetPath: "components/ui/charts.tsx",
  },
  "visitors-donut": {
    repoPath: "components/ui/dashboardcn-donut-chart.tsx",
    targetPath: "components/ui/dashboardcn-donut-chart.tsx",
  },
  "sales-goal-gauge": {
    repoPath: "components/ui/extra-charts.tsx",
    targetPath: "components/ui/extra-charts.tsx",
  },
  "hatched-revenue": {
    repoPath: "components/ui/extra-charts.tsx",
    targetPath: "components/ui/extra-charts.tsx",
  },
  "segmented-metrics": {
    repoPath: "components/ui/extra-charts.tsx",
    targetPath: "components/ui/extra-charts.tsx",
  },
  "contributions-skyline": {
    repoPath: "components/ui/contributions-skyline.tsx",
    targetPath: "components/ui/contributions-skyline.tsx",
  },
};

const BLOCK_ITEMS = [
  {
    slug: "sidebar-01",
    cliSlug: "sidebar-01",
    name: "Workspace Sidebar",
    category: "blocks",
    subCategory: "Sidebar",
    description:
      "Standalone sidebar with connected routes, a workspace switcher, route search, and compact flyouts.",
    component: "SidebarBlock",
    repoPath: "components/blocks/sidebar-block.tsx",
    targetPath: "components/blocks/sidebar-block.tsx",
  },
  {
    slug: "chat-01",
    cliSlug: "chat-01",
    name: "AI Chat Interface",
    category: "blocks",
    subCategory: "AI Chat",
    description:
      "Chat demo with streamed replies, source links, model selection, and a docked composer.",
    component: "AiChatBlock",
    repoPath: "components/blocks/ai-chat-block.tsx",
    targetPath: "components/blocks/ai-chat-block.tsx",
  },
  {
    slug: "otp-01",
    cliSlug: "otp-01",
    name: "OTP Verification",
    category: "blocks",
    subCategory: "Auth",
    description:
      "Focused 6-digit verification card supporting auto-advance focus, full paste, and resend timer.",
    component: "OtpBlock",
    repoPath: "components/blocks/otp-block.tsx",
    targetPath: "components/blocks/otp-block.tsx",
  },
  {
    slug: "login-01",
    cliSlug: "login-01",
    name: "Sign In",
    category: "blocks",
    subCategory: "Auth",
    description:
      "Authentication card with OAuth providers, password visibility toggle, and email sign-in state.",
    component: "LoginBlock",
    repoPath: "components/blocks/login-block.tsx",
    targetPath: "components/blocks/login-block.tsx",
  },
  {
    slug: "table-01",
    cliSlug: "table-01",
    name: "Deployments Data Table",
    category: "blocks",
    subCategory: "Data Table",
    description:
      "Searchable, sortable, and paginated table with status filters and multi-row selection.",
    component: "TableBlock",
    repoPath: "components/blocks/table-block.tsx",
    targetPath: "components/blocks/table-block.tsx",
  },
  {
    slug: "insights-01",
    cliSlug: "insights-01",
    name: "Analytics Insights",
    category: "blocks",
    subCategory: "Analytics",
    description:
      "Cookie-free traffic overview paired with a monotonic cubic dual-series scrubbing chart.",
    component: "InsightsBlock",
    repoPath: "components/ui/insights-block.tsx",
    targetPath: "components/ui/insights-block.tsx",
  },
  {
    slug: "github-01",
    cliSlug: "github-01",
    name: "Contribution Heatmap",
    category: "blocks",
    subCategory: "Analytics",
    description:
      "52-week activity calendar with interactive gooey hover tooltip, glow lights, and twinkle mode.",
    component: "GithubHeatmap",
    repoPath: "components/ui/github-heatmap.tsx",
    targetPath: "components/ui/github-heatmap.tsx",
  },
  {
    slug: "logos-01",
    cliSlug: "logos-01",
    name: "Blur Sweeping Logo Cloud",
    category: "blocks",
    subCategory: "Marketing",
    description:
      "Social-proof partner strip over a faded dot matrix with staggered left-to-right blur sweep.",
    component: "BlurSweepLogos",
    repoPath: "components/ui/logo-cloud.tsx",
    targetPath: "components/ui/logo-cloud.tsx",
  },
  {
    slug: "faq-01",
    cliSlug: "faq-01",
    name: "FAQ Section",
    category: "blocks",
    subCategory: "Marketing",
    description:
      "Accessible single-open accordion section with smooth height expansion and rotating plus triggers.",
    component: "FaqAccordion",
    repoPath: "components/ui/faq-section.tsx",
    targetPath: "components/ui/faq-section.tsx",
  },
  // Icon library: ships as source so the motion engine (./icon-motion) comes along.
  {
    slug: "compose-icons",
    cliSlug: "compose-icons",
    name: "Compose Icons",
    category: "primitives",
    subCategory: "Icons",
    description:
      "Animated icon set (242 icons) in five styles: outline, filled, two-tone solid, duotone, and hand-crayon. Animates on hover, loop or off, and stays still under reduced motion.",
    component: "Icon",
    exampleProps: ' name="search"',
    repoPath: "components/ui/compose-icons.tsx",
    targetPath: "components/ui/compose-icons.tsx",
  },
  {
    slug: "brand-icons",
    cliSlug: "brand-icons",
    name: "Brand Icons",
    category: "primitives",
    subCategory: "Icons",
    description: "Brand and framework logos as one BrandIcon component with mono, brand-color and tile variants.",
    component: "BrandIcon",
    exampleProps: ' name="github"',
    repoPath: "components/ui/brand-icons.tsx",
    targetPath: "components/ui/brand-icons.tsx",
  },
  {
    slug: "icon-explorer",
    cliSlug: "icon-explorer",
    name: "Icon Explorer",
    category: "primitives",
    subCategory: "Icons",
    description: "Searchable grid of the icon and brand sets with category filters, a motion setting and copy-to-clipboard.",
    component: "IconExplorer",
    repoPath: "components/showcase/icon-explorer.tsx",
    targetPath: "components/showcase/icon-explorer.tsx",
  },
];

const BUILTIN_SPECIFIERS = new Set(["react", "react-dom", "next"]);

function extractImports(code) {
  const specs = [];
  const importRegex = /(?:import|export)\s+(?:[^"']*?\s+from\s+)?["']([^"']+)["']/g;
  let match;
  while ((match = importRegex.exec(code)) !== null) {
    specs.push(match[1]);
  }
  return specs;
}

function resolveExistingModule(baseNoExt) {
  for (const ext of ["", ".tsx", ".ts"]) {
    const candidate = `${baseNoExt}${ext}`;
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function collectFilesAndDeps(entryFiles) {
  const seenFiles = new Map();
  const deps = new Set();

  function visit(repoRelPath, targetRelPath) {
    if (seenFiles.has(targetRelPath)) return;
    const absPath = path.join(ROOT, repoRelPath);
    if (!fs.existsSync(absPath)) {
      throw new Error(`Missing source file for registry: ${repoRelPath}`);
    }
    const content = fs.readFileSync(absPath, "utf8");
    seenFiles.set(targetRelPath, content);

    for (const spec of extractImports(content)) {
      if (spec === "@/lib/utils") {
        deps.add("clsx");
        deps.add("tailwind-merge");
        continue;
      }

      if (spec.startsWith("@/components/") || spec.startsWith("@/lib/")) {
        const relNoExt = spec.slice(2);
        const resolved = resolveExistingModule(path.join(ROOT, relNoExt));
        if (!resolved) throw new Error(`Unresolved import ${spec} in ${repoRelPath}`);
        {
          const nextRepoRel = path.relative(ROOT, resolved).replace(/\\/g, "/");
          visit(nextRepoRel, nextRepoRel);
        }
        continue;
      }

      if (spec.startsWith("./") || spec.startsWith("../")) {
        const resolved = resolveExistingModule(path.resolve(path.dirname(absPath), spec));
        if (!resolved) throw new Error(`Unresolved import ${spec} in ${repoRelPath}`);
        {
          const nextRepoRel = path.relative(ROOT, resolved).replace(/\\/g, "/");
          // If visitor-area was remapped to components/ui/visitor-area.tsx, helper files under components/ui/ keep their path
          visit(nextRepoRel, nextRepoRel);
        }
        continue;
      }

      const pkgName = spec.startsWith("@")
        ? spec.split("/").slice(0, 2).join("/")
        : spec.split("/")[0];
      if (!BUILTIN_SPECIFIERS.has(pkgName) && !pkgName.startsWith("node:")) {
        deps.add(pkgName);
      }
    }
  }

  for (const entry of entryFiles) {
    visit(entry.repoPath, entry.targetPath);
  }

  // @ui-sdk/core is a peer of @ui-sdk/react; list it so `compose-ui add`
  // installs both on package managers that skip peers (pnpm, yarn).
  if (deps.has("@ui-sdk/react")) deps.add("@ui-sdk/core");

  return {
    files: Array.from(seenFiles.entries()).map(([p, content]) => ({ path: p, content })),
    dependencies: Array.from(deps).sort(),
  };
}

function collectPublicAssets(files, outDir) {
  const assets = new Map();
  for (const { content } of files) {
    for (const match of content.matchAll(/["'`](\/[\w./-]+\.(?:webp|png|jpe?g|gif|svg|avif|wav|mp3|mp4|woff2?))["'`]/gi)) {
      const relative = `public${match[1]}`;
      if (assets.has(relative)) continue;
      const bytes = fs.readFileSync(path.join(ROOT, relative));
      const sha256 = createHash("sha256").update(bytes).digest("hex");
      assets.set(relative, { path: relative, sha256 });
      const dir = path.join(outDir, "assets");
      fs.mkdirSync(dir, { recursive: true });
      const target = path.join(dir, `${sha256}.json`);
      if (!fs.existsSync(target)) fs.writeFileSync(target, JSON.stringify(bytes.toString("base64")));
    }
  }
  return [...assets.values()];
}

function buildTokensCss() {
  const globalsPath = path.join(ROOT, "app/globals.css");
  const globals = fs.readFileSync(globalsPath, "utf8");
  const marker = '@import "tailwindcss";';
  const idx = globals.indexOf(marker);
  if (idx === -1) {
    throw new Error('Could not find `@import "tailwindcss";` in app/globals.css');
  }
  return globals.slice(idx + marker.length).trim() + "\n";
}

function syncDir(srcDir, destDir) {
  fs.rmSync(destDir, { recursive: true, force: true });
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      syncDir(src, dest);
    } else {
      fs.copyFileSync(src, dest);
    }
  }
}

function buildLlmsDocs(siteUrl, catalogItems, blockItems) {
  const composed = catalogItems.filter((i) => i.category === "composed");
  const aiNative = catalogItems.filter((i) => i.category === "ai-native");
  const charts = catalogItems.filter((i) => i.category === "charts");
  const primitives = catalogItems.filter((i) => i.category === "primitives");

  const fmtItem = (item) =>
    `- [${item.name}](${siteUrl}/components/${item.slug}): ${item.description} (Install: \`npx compose-ui-cli add ${item.cliSlug}\`)`;
  const fmtBlock = (b) =>
    `- [${b.name}](${siteUrl}/blocks#${b.slug}): ${b.description} (Install: \`npx compose-ui-cli add ${b.cliSlug}\`)`;

  const llmsShort = [
    "# ComposeUI",
    "",
    "> ComposeUI is an open-code React 19 & Tailwind CSS v4 component, motion, WebGL, chart, and AI-native interface library crafted with tactile concentric bevels (`outerRadius - padding = innerRadius`). Components copy directly into your source tree with zero runtime lock-in via CLI or Model Context Protocol (MCP).",
    "",
    "## Quick Start & Tooling",
    "",
    "- Initialize tokens & CSS utilities: `npx compose-ui-cli init`",
    "- Add any component or block: `npx compose-ui-cli add <slug>`",
    "- Start MCP server for AI coding agents: `npx -y compose-ui-mcp`",
    `- Static JSON Registry Index: ${siteUrl}/r/index.json`,
    `- Design Tokens Stylesheet: ${siteUrl}/r/tokens.css`,
    `- Full Machine-Readable Catalog: ${siteUrl}/llms-full.txt`,
    "",
    "## Core Documentation & Directories",
    "",
    `- [Home](${siteUrl}/): Interactive overview of primitives, AI-native traces, sculpted charts, and blocks.`,
    `- [Components Directory](${siteUrl}/components): Browse all ${catalogItems.length} primitives, motion widgets, AI-native components, and charts.`,
    `- [Application & Marketing Blocks](${siteUrl}/blocks): Ready-to-ship full-width shells, chat interfaces, auth flows, and tables.`,
    `- [Interactive Charts](${siteUrl}/charts): Animated SVG & Recharts data visualizations with scrubbing tooltips.`,
    `- [Documentation](${siteUrl}/docs): Installation guide, concentric bevel geometry rules, and CSS token reference.`,
    "",
    "## Signature & Optical Surfaces",
    "",
    ...composed.map(fmtItem),
    "",
    "## AI-Native Agent Primitives",
    "",
    ...aiNative.map(fmtItem),
    "",
    "## Sculpted Data Charts",
    "",
    ...charts.map(fmtItem),
    "",
    "## Application & Marketing Blocks",
    "",
    ...blockItems.map(fmtBlock),
    "",
    "## Motion, Media & UI Primitives",
    "",
    ...primitives.map(fmtItem),
    "",
  ].join("\n");

  const llmsFullSections = [
    "# ComposeUI — Complete LLM & Agent Reference",
    "",
    `> Canonical URL: ${siteUrl}`,
    `> Total Entries: ${catalogItems.length + blockItems.length} (${catalogItems.length} components + ${blockItems.length} blocks)`,
    "",
    "## Design System Rules",
    "",
    "1. **Concentric Radii**: Always satisfy `outerRadius - padding = innerRadius` (e.g. `rounded-[14px] p-1` outer shell wrapping `rounded-[10px]` inner card).",
    "2. **Tactile Bevel Surfaces**: Prefer `.bevel-frame-outer`, `.bevel-frame-inner`, `.bevel-surface`, `.bevel-well`, `.bevel-btn`, `.bevel-btn-primary`, `.bevel-tab-thumb`, and `.bevel-pill` from `tokens.css`.",
    "3. **Motion & Accessibility**: Pair `cubic-bezier(0.22, 1, 0.36, 1)` transitions with `prefers-reduced-motion` fallbacks and keyboard-reachable controls.",
    "",
    "## Component Specifications",
    "",
    ...catalogItems.map((item) => {
      const propsLines =
        item.props && item.props.length > 0
          ? item.props
              .map(
                (p) =>
                  `  - \`${p.name}\` (\`${p.type}\`${p.defaultValue ? `, default \`${p.defaultValue}\`` : ""}): ${p.description}`
              )
              .join("\n")
          : "  - Standard HTML/React attributes";
      return [
        `### ${item.name} (\`${item.slug}\`)`,
        `- URL: ${siteUrl}/components/${item.slug}`,
        `- Registry JSON: ${siteUrl}/r/${item.slug}.json`,
        `- CLI: \`npx compose-ui-cli add ${item.cliSlug}\``,
        `- Category: ${item.category} / ${item.subCategory}`,
        `- Description: ${item.description}`,
        "- Props:",
        propsLines,
        "",
      ].join("\n");
    }),
    "## Block Specifications",
    "",
    ...blockItems.map((b) =>
      [
        `### ${b.name} (\`${b.slug}\`)`,
        `- URL: ${siteUrl}/blocks#${b.slug}`,
        `- Registry JSON: ${siteUrl}/r/${b.slug}.json`,
        `- CLI: \`npx compose-ui-cli add ${b.cliSlug}\``,
        `- Category: ${b.subCategory}`,
        `- Description: ${b.description}`,
        "",
      ].join("\n")
    ),
  ].join("\n");

  return { llmsShort, llmsFullSections };
}

function main() {
  const { COMPONENTS_CATALOG } = loadTsCatalogModules();
  const outDir = path.join(ROOT, "public/r");
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const tokensCss = buildTokensCss();
  fs.writeFileSync(path.join(outDir, "tokens.css"), tokensCss, "utf8");

  const index = [];

  for (const item of COMPONENTS_CATALOG) {
    // Primitives that ship as real components live in components/compose/<slug>.tsx
    // and install at that same path, which is where their usage code imports from.
    const composeRel = `components/compose/${item.cliSlug}.tsx`;
    const uiRel = `components/ui/${item.cliSlug}.tsx`;
    const source = [composeRel, uiRel].find((file) => fs.existsSync(path.join(ROOT, file)));
    const entry = FILE_OVERRIDES[item.slug] ?? (source && { repoPath: source, targetPath: source });
    if (!entry) throw new Error(`Missing implementation for ${item.slug}`);
    const resolved = collectFilesAndDeps([entry]);

    if (resolved.dependencies.includes("d3-geo")) {
      resolved.dependencies.unshift("@types/d3-geo");
    }

    const record = {
      slug: item.slug,
      cliSlug: item.cliSlug,
      name: item.name,
      category: item.category,
      subCategory: item.subCategory,
      description: item.description,
      dependencies: resolved.dependencies,
      dependencyVersions: Object.fromEntries(resolved.dependencies.map((name) => {
        if (!dependencyRanges[name]) throw new Error(`Missing dependency version for ${name}`);
        return [name, dependencyRanges[name]];
      })),
      props: item.props ?? [],
      usageCode: item.usageCode,
      files: resolved.files,
      assets: collectPublicAssets([...resolved.files, { content: item.usageCode }], outDir),
    };

    fs.writeFileSync(
      path.join(outDir, `${item.slug}.json`),
      JSON.stringify(record, null, 2) + "\n",
      "utf8"
    );
    if (item.cliSlug && item.cliSlug !== item.slug) {
      fs.writeFileSync(
        path.join(outDir, `${item.cliSlug}.json`),
        JSON.stringify(record, null, 2) + "\n",
        "utf8"
      );
    }

    index.push({
      slug: item.slug,
      cliSlug: item.cliSlug,
      name: item.name,
      category: item.category,
      subCategory: item.subCategory,
      description: item.description,
      dependencies: resolved.dependencies,
      files: resolved.files.map((f) => f.path),
    });
  }

  for (const block of BLOCK_ITEMS) {
    const resolved = collectFilesAndDeps([
      { repoPath: block.repoPath, targetPath: block.targetPath },
    ]);

    const record = {
      slug: block.slug,
      cliSlug: block.cliSlug,
      name: block.name,
      category: block.category,
      subCategory: block.subCategory,
      description: block.description,
      dependencies: resolved.dependencies,
      dependencyVersions: Object.fromEntries(resolved.dependencies.map((name) => {
        if (!dependencyRanges[name]) throw new Error(`Missing dependency version for ${name}`);
        return [name, dependencyRanges[name]];
      })),
      props: [],
      usageCode: `"use client";\n\nimport { ${block.component} } from "@/${block.targetPath.replace(/\.tsx$/, "")}";\n\nexport function Example() {\n  return <${block.component}${block.exampleProps ?? ""} />;\n}`,
      files: resolved.files,
      assets: collectPublicAssets(resolved.files, outDir),
    };

    fs.writeFileSync(
      path.join(outDir, `${block.slug}.json`),
      JSON.stringify(record, null, 2) + "\n",
      "utf8"
    );

    index.push({
      slug: block.slug,
      cliSlug: block.cliSlug,
      name: block.name,
      category: block.category,
      subCategory: block.subCategory,
      description: block.description,
      dependencies: resolved.dependencies,
      files: resolved.files.map((f) => f.path),
    });
  }

  fs.writeFileSync(
    path.join(outDir, "index.json"),
    JSON.stringify(index, null, 2) + "\n",
    "utf8"
  );

  // Copy static registry into both publishable packages so `npx` works cleanly offline & standalone
  syncDir(outDir, path.join(ROOT, "packages/compose-ui/registry"));
  syncDir(outDir, path.join(ROOT, "packages/compose-ui-mcp/registry"));

  // Generate public/llms.txt and public/llms-full.txt for AI crawlers & coding agents
  const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://compose.subham12r.dev").replace(/\/$/, "");
  const { llmsShort, llmsFullSections } = buildLlmsDocs(siteUrl, COMPONENTS_CATALOG, BLOCK_ITEMS);
  fs.writeFileSync(path.join(ROOT, "public/llms.txt"), llmsShort, "utf8");
  fs.writeFileSync(path.join(ROOT, "public/llms-full.txt"), llmsFullSections, "utf8");

  console.log(
    `Built ComposeUI registry: ${index.length} entries (${COMPONENTS_CATALOG.length} components + ${BLOCK_ITEMS.length} blocks) + llms.txt -> public/`
  );
}

main();
