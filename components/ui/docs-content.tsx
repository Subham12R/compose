"use client";

import Link from "next/link";
import { useState } from "react";
import CopyButton from "./copy-button";
import FigmaFrame from "./figma-frame";
import { ArrowRightIcon } from "./icons";
import SegmentedTabs from "./segmented-tabs";

type PackageManager = "bun" | "npm" | "pnpm" | "yarn";

const PM_OPTIONS: readonly { id: PackageManager; label: string }[] = [
  { id: "bun", label: "bun" },
  { id: "npm", label: "npm" },
  { id: "pnpm", label: "pnpm" },
  { id: "yarn", label: "yarn" },
];

const MCP_COMMANDS = [
  { client: "Codex", command: "codex mcp add composeui -- npx -y compose-ui-mcp", check: "codex mcp list" },
  { client: "Claude Code", command: "claude mcp add --transport stdio --scope project composeui -- npx -y compose-ui-mcp", check: "claude mcp list" },
] as const;

const MCP_CONFIG = JSON.stringify({
  mcpServers: { composeui: { command: "npx", args: ["-y", "compose-ui-mcp"] } },
}, null, 2);

const BEVEL_TOKENS = [
  {
    name: ".bevel-frame-outer",
    radius: "12px / 16px",
    usage: "Translucent outer concentric bezel container with 4px rim padding (p-1).",
  },
  {
    name: ".bevel-frame-inner",
    radius: "8px / 12px",
    usage: "Primary brushed inner card paired inside bevel-frame-outer with bottom noise glow.",
  },
  {
    name: ".bevel-btn",
    radius: "8px / full",
    usage: "Tactile secondary trigger with crisp 1px top specular light and soft elevation.",
  },
  {
    name: ".bevel-btn-primary",
    radius: "10px / full",
    usage: "High-contrast obsidian CTA trigger (inverts cleanly in dark mode).",
  },
  {
    name: ".bevel-well",
    radius: "8px / 10px",
    usage: "Recessed groove container for code wells, controls, sliders, and chart backgrounds.",
  },
  {
    name: ".bevel-pill",
    radius: "full / md",
    usage: "Compact badge, keycap, or status pill matching card surface depth.",
  },
] as const;

const CHART_PALETTE = [
  { token: "--chart-1", label: "Emerald", hex: "#19ba62" },
  { token: "--chart-2", label: "Azure", hex: "#2874ff" },
  { token: "--chart-3", label: "Violet", hex: "#a545ed" },
  { token: "--chart-4", label: "Amber", hex: "#ff8530" },
  { token: "--chart-5", label: "Rose", hex: "#ed428e" },
] as const;

export default function DocsContent() {
  const [pm, setPm] = useState<PackageManager>("bun");

  const cliPrefix: Record<PackageManager, string> = {
    bun: "bunx --bun",
    npm: "npx",
    pnpm: "pnpm dlx",
    yarn: "yarn dlx",
  };

  const initCmd = `${cliPrefix[pm]} compose-ui-cli init`;
  const addCmd = `${cliPrefix[pm]} compose-ui-cli add button slider prompt-bar`;

  return (
    <div className="mx-auto max-w-4xl px-4 pt-12 pb-20 sm:pt-16">
      <header>
        <div className="mb-3 flex items-center gap-2">
          <span className="bevel-pill rounded-full px-2.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
            Tailwind v4
          </span>
          <span className="bevel-pill rounded-full px-2.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
            React 19
          </span>
        </div>
        <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[34px] dark:text-zinc-50">
          Documentation
        </h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Set up ComposeUI tokens, copy primitives directly into your Next.js
          repository, and customize concentric bevel utilities with zero
          runtime lock-in. <a href="#mcp" className="underline underline-offset-2">Connect an MCP client</a> to browse the registry from your editor.
        </p>
      </header>

      {/* 1. Quick Start CLI */}
      <section className="mt-10 border-t border-black/[0.06] pt-8 dark:border-white/[0.08]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              Quick start
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Initialize CSS bevel utilities and install your first primitives.
            </p>
          </div>
          <SegmentedTabs
            options={PM_OPTIONS}
            value={pm}
            onChange={setPm}
            ariaLabel="Package manager"
          />
        </div>

        <div className="bevel-frame-outer mt-4 rounded-[14px] p-1">
          <div className="bevel-frame-inner divide-y divide-black/[0.06] rounded-[10px] dark:divide-white/[0.08]">
            <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium text-zinc-950 dark:text-zinc-50">
                  1. Initialize design tokens
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Adds concentric bevel classes and chart variables to{" "}
                  <code className="font-mono">app/globals.css</code>.
                </p>
              </div>
              <CopyButton text={initCmd} compact className="self-start sm:self-auto" />
            </div>

            <div className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium text-zinc-950 dark:text-zinc-50">
                  2. Add components
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Pull components cleanly with zero external icon dependencies.
                </p>
              </div>
              <CopyButton
                text={addCmd}
                label={`${cliPrefix[pm]} compose-ui-cli add ...`}
                compact
                className="self-start sm:self-auto"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="mcp" className="mt-10 scroll-mt-24 border-t border-black/[0.06] pt-8 text-sm dark:border-white/[0.08]">
        <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">MCP setup</h2>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          The ComposeUI MCP server lets your coding assistant search the registry and read component source, props, dependencies, and design tokens. It runs locally over stdio and needs Node.js 18.18 or later and npm on your PATH.
        </p>
        <div className="bevel-frame-outer mt-4 rounded-[14px] p-1">
          <div className="bevel-frame-inner space-y-4 rounded-[10px] p-4">
            {MCP_COMMANDS.map(({ client, command, check }) => (
              <div key={client}>
                <h3 className="mb-2 text-xs font-medium">{client}</h3>
                <CopyButton text={command} compact />
                <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
                  Check the registration with <code>{check}</code>, then start a new session and check <code>/mcp</code>.
                </p>
              </div>
            ))}
            <div>
              <h3 className="text-xs font-medium">Other clients</h3>
              <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
                If your client uses a JSON config with <code>mcpServers</code>, merge this entry into its config.
              </p>
              <pre className="bevel-well my-2 overflow-x-auto p-3 text-xs"><code>{MCP_CONFIG}</code></pre>
              <CopyButton text={MCP_CONFIG} label="Copy MCP config" compact />
            </div>
          </div>
        </div>
        <h3 className="mt-5 font-medium">Try it from your assistant</h3>
        <blockquote className="mt-2 border-l-2 border-current/20 pl-3 text-zinc-600 dark:text-zinc-400">
          Use ComposeUI to search for “globe”. Get the source and installation command for Hairline Globe.
        </blockquote>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-zinc-600 dark:text-zinc-400">
          <li><code>list_components</code> browses the registry with an optional category filter.</li>
          <li><code>search_components</code> finds entries by keyword.</li>
          <li><code>get_component</code> returns source files, props, dependencies, and an install command for a slug.</li>
          <li><code>get_design_tokens</code> returns the Tailwind v4 CSS and its initialization command.</li>
        </ul>
        <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400">
          To install a result, run the returned command in your project. Run <code>{initCmd}</code> first if you haven’t initialized ComposeUI there.
        </p>
      </section>

      {/* 2. Concentric Bevel System */}
      <section className="mt-10 border-t border-black/[0.06] pt-8 dark:border-white/[0.08]">
        <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Concentric bevel tokens
        </h2>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Nested surfaces pair an outer frame radius with an inner card inset by
          4px (<code className="font-mono">12px / 8px</code> or{" "}
          <code className="font-mono">16px / 12px</code>) for even corners.
        </p>

        <div className="bevel-frame-outer mt-4 rounded-[14px] p-1">
          <div className="bevel-frame-inner overflow-hidden rounded-[10px]">
            <div className="bevel-well grid grid-cols-12 gap-2 px-4 py-2.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <div className="col-span-5">Utility</div>
              <div className="col-span-3">Radius</div>
              <div className="col-span-4">Role</div>
            </div>
            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
              {BEVEL_TOKENS.map((item) => (
                <div
                  key={item.name}
                  className="grid grid-cols-12 items-start gap-2 px-4 py-3 text-xs"
                >
                  <div className="col-span-5 min-w-0">
                    <code className="bevel-pill inline-block max-w-full rounded-md px-2 py-0.5 font-mono text-[11px] break-words text-zinc-900 dark:text-zinc-100">
                      {item.name}
                    </code>
                  </div>
                  <div className="col-span-3 font-mono text-[11px] text-zinc-600 dark:text-zinc-300">
                    {item.radius}
                  </div>
                  <div className="col-span-4 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {item.usage}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Chart Color Tokens */}
      <section className="mt-10 border-t border-black/[0.06] pt-8 dark:border-white/[0.08]">
        <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          Chart color palette
        </h2>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Shared CSS variables across Recharts area/donut visualizations and SVG
          gauges.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {CHART_PALETTE.map((swatch) => (
            <div
              key={swatch.token}
              className="bevel-frame-outer rounded-[12px] p-1"
            >
              <div className="bevel-frame-inner rounded-[8px] p-2.5">
                <div
                  className="h-8 w-full rounded-[6px] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-1px_0_rgba(0,0,0,0.2)]"
                  style={{ background: `var(${swatch.token})` }}
                />
                <p className="mt-2 text-[11px] font-medium text-zinc-950 dark:text-zinc-50">
                  {swatch.label}
                </p>
                <p className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                  {swatch.hex}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Explore Links */}
      <section className="mt-10 border-t border-black/[0.06] pt-8 dark:border-white/[0.08]">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            {
              title: "Components",
              desc: "19 interactive primitives & studios",
              href: "/components",
            },
            {
              title: "Charts",
              desc: "6 sculpted SVG & Recharts blocks",
              href: "/charts",
            },
            {
              title: "Blocks",
              desc: "Ready-to-drop page sections",
              href: "/blocks",
            },
          ].map((nav) => (
            <Link
              key={nav.href}
              href={nav.href}
              className="bevel-frame-outer bevel-frame-interactive group relative block cursor-pointer rounded-[12px] p-1"
            >
              <FigmaFrame radiusLabel="R 12" compact />
              <div className="bevel-frame-inner rounded-[8px] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                    {nav.title}
                  </span>
                  <ArrowRightIcon className="h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:text-zinc-500 dark:group-hover:text-zinc-100" />
                </div>
                <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                  {nav.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
