"use client";

import { useState, type ReactNode } from "react";
import CopyButton from "@/components/ui/copy-button";
import SegmentedTabs from "@/components/ui/segmented-tabs";

type CodeTab = "usage" | "styles";
type InstallMode = "cli" | "manual";
type PackageManager = "bun" | "npm" | "pnpm" | "yarn";

const CODE_TAB_OPTIONS = [
  { id: "usage", label: "Usage" },
  { id: "styles", label: "Styles" },
] as const;

const INSTALL_MODE_OPTIONS = [
  { id: "cli", label: "CLI" },
  { id: "manual", label: "Manual" },
] as const;

const PM_OPTIONS = [
  { id: "bun", label: "bun" },
  { id: "npm", label: "npm" },
  { id: "pnpm", label: "pnpm" },
  { id: "yarn", label: "yarn" },
] as const;

const CLI_PREFIX: Record<PackageManager, string> = {
  bun: "bunx --bun",
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
};

const USAGE_CODE = `import { Icon } from "@/components/ui/compose-icons";
import { BrandIcon } from "@/components/ui/brand-icons";

export function IconsPreview() {
  return (
    <div className="flex items-center gap-3">
      <Icon name="sparkles" size={20} strokeWidth={1.5} />
      <Icon name="home" variant="filled" size={24} />
      <Icon name="home" variant="tone" color="#ea8a52" />
      <Icon name="bell" variant="duotone" color="#10b981" />
      <Icon name="layers" variant="crayon" color="#6f85e8" />
      <Icon name="loader" animate="loop" /> // hover (default) | "loop" | false
      <BrandIcon name="github" size={24} />
      <BrandIcon name="figma" variant="tile" size={32} />
    </div>
  );
}`;

const STYLES_CODE = `import { Icon, createIcon } from "@/components/ui/compose-icons";

// 5 built-in styles on the same 24px animated grid:
// "outline" | "filled" | "tone" | "duotone" | "crayon"

const HomeCrayon = createIcon("home", { variant: "crayon", color: "#ea8a52" });
const LayersTone = createIcon("layers", { variant: "tone", color: "#6f85e8" });

export function StyleVariants() {
  return (
    <div className="flex items-center gap-4">
      <Icon name="bell" variant="outline" size={24} />
      <Icon name="bell" variant="filled" size={24} />
      <LayersTone size={24} />
      <Icon name="bell" variant="duotone" color="#10b981" size={24} />
      <HomeCrayon size={28} />
    </div>
  );
}`;

const TOKEN_PATTERN =
  /(\/\/[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b(?:import|from|export|default|function|return|const|let|interface|type|extends|async|await|if|else|true|false|null|undefined)\b|<\/?[A-Za-z][A-Za-z0-9.]*|\b\d+(?:\.\d+)?\b)/.source;

function SyntaxHighlightedCode({ code }: { code: string }) {
  const lines = code.split("\n");

  return (
    <pre className="w-full overflow-x-auto bg-transparent font-mono text-[12px] leading-[1.7] text-zinc-800 dark:text-zinc-200">
      <code className="!bg-transparent !p-0">
        {lines.map((line, lineIdx) => {
          const parts: ReactNode[] = [];
          let lastIndex = 0;
          const regex = new RegExp(TOKEN_PATTERN, "g");

          let match: RegExpExecArray | null;
          while ((match = regex.exec(line)) !== null) {
            if (match.index > lastIndex) {
              parts.push(line.slice(lastIndex, match.index));
            }
            const token = match[0];
            let tokenClass = "";
            if (token.startsWith("//")) {
              tokenClass = "text-zinc-400 italic dark:text-zinc-500";
            } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith("`")) {
              tokenClass = "text-sky-700 dark:text-sky-300";
            } else if (token.startsWith("<")) {
              tokenClass = "text-emerald-700 dark:text-emerald-300";
            } else if (/^\d/.test(token)) {
              tokenClass = "text-amber-700 dark:text-amber-300";
            } else {
              tokenClass = "text-rose-600 dark:text-rose-400";
            }

            parts.push(
              <span key={`${lineIdx}-${match.index}`} className={tokenClass}>
                {token}
              </span>
            );
            lastIndex = match.index + token.length;
          }

          if (lastIndex < line.length) {
            parts.push(line.slice(lastIndex));
          }

          return (
            <span key={lineIdx} className="block">
              {parts.length > 0 ? parts : " "}
            </span>
          );
        })}
      </code>
    </pre>
  );
}

export function IconsInstallCard() {
  const [codeTab, setCodeTab] = useState<CodeTab>("usage");
  const [codeExpanded, setCodeExpanded] = useState(false);
  const [installMode, setInstallMode] = useState<InstallMode>("cli");
  const [pm, setPm] = useState<PackageManager>("bun");

  const displayedCode = codeTab === "usage" ? USAGE_CODE : STYLES_CODE;
  const lineCount = displayedCode.split("\n").length;
  const cliArgs = "compose-ui-cli add compose-icons brand-icons";
  const fullCliCommand = `${CLI_PREFIX[pm]} ${cliArgs}`;

  return (
    <div className="mt-8">
      {/* 1. Usage / Styles Syntax-Highlighted Code Card */}
      <div className="flat-card rounded-[16px]">
        <div className="min-w-0 rounded-[16px] p-4">
          <div className="flex items-center justify-between gap-3">
            <SegmentedTabs<CodeTab>
              options={CODE_TAB_OPTIONS}
              value={codeTab}
              onChange={setCodeTab}
              ariaLabel="Switch between usage and styles example"
            />
            <CopyButton text={displayedCode} label="Copy" compact />
          </div>

          <div key={codeTab} className="ai-fade-up relative mt-4">
            <div
              className={`bevel-well rounded-[10px] transition-[max-height] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                codeExpanded ? "max-h-[min(640px,70vh)] overflow-auto overscroll-contain" : "max-h-[188px] overflow-hidden"
              }`}
            >
              <div className="overflow-x-auto p-4">
                <SyntaxHighlightedCode code={displayedCode} />
              </div>
            </div>

            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 bottom-0 h-20 rounded-b-[10px] bg-gradient-to-t from-[#efeff3] via-[#efeff3]/88 to-transparent transition-opacity duration-300 dark:from-[#0d0d0d] dark:via-[#0d0d0d]/88 ${
                codeExpanded ? "opacity-0" : "opacity-100"
              }`}
            />
          </div>

          <div className="mt-3 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-px flex-1 bg-gradient-to-r from-transparent via-black/10 to-black/15 dark:via-white/10 dark:to-white/15"
            />
            <button
              type="button"
              onClick={() => setCodeExpanded((prev) => !prev)}
              aria-expanded={codeExpanded}
              className="bevel-btn group inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-zinc-700 dark:text-zinc-200"
            >
              <span>{codeExpanded ? "Collapse code" : "Expand to use"}</span>
              <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">{lineCount}L</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className={`h-3 w-3 text-zinc-500 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  codeExpanded ? "rotate-180" : "group-hover:translate-y-0.5"
                }`}
              >
                <path
                  d="m4 6 4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.45"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <span
              aria-hidden="true"
              className="h-px flex-1 bg-gradient-to-l from-transparent via-black/10 to-black/15 dark:via-white/10 dark:to-white/15"
            />
          </div>
        </div>
      </div>

      {/* 2. Install Section */}
      <section className="mt-12 border-t border-black/[0.06] pt-10 dark:border-white/[0.08]">
        <h2 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">Install</h2>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Add it with the ComposeUI CLI, or copy the source manually.
        </p>

        <div className="mt-4">
          <SegmentedTabs<InstallMode>
            options={INSTALL_MODE_OPTIONS}
            value={installMode}
            onChange={setInstallMode}
            ariaLabel="Choose installation method"
          />
        </div>

        {installMode === "cli" ? (
          <div key="install-cli" className="ai-fade-up flat-card mt-4 rounded-[16px]">
            <div className="min-w-0 rounded-[16px] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
                <SegmentedTabs<PackageManager>
                  options={PM_OPTIONS}
                  value={pm}
                  onChange={setPm}
                  ariaLabel="Select package manager"
                />
                <CopyButton text={fullCliCommand} label="Copy" compact />
              </div>

              <div className="bevel-well overflow-x-auto rounded-[8px] px-3.5 py-2.5 font-mono text-xs whitespace-nowrap">
                <span className="text-zinc-400 select-none dark:text-zinc-500">$ </span>
                <span className="text-sky-700 dark:text-sky-300">{CLI_PREFIX[pm]}</span>{" "}
                <span className="text-zinc-800 dark:text-zinc-200">{cliArgs}</span>
              </div>
            </div>
          </div>
        ) : (
          <div key="install-manual" className="ai-fade-up flat-card mt-4 rounded-[16px]">
            <div className="space-y-2.5 rounded-[16px] p-4 text-xs text-zinc-600 dark:text-zinc-300">
              <p>
                1. Copy{" "}
                <code className="bevel-pill rounded px-1.5 py-0.5 font-mono text-[11px] text-zinc-900 dark:text-zinc-100">
                  components/ui/compose-icons.tsx
                </code>{" "}
                and{" "}
                <code className="bevel-pill rounded px-1.5 py-0.5 font-mono text-[11px] text-zinc-900 dark:text-zinc-100">
                  components/ui/icon-motion.tsx
                </code>{" "}
                into your project.
              </p>
              <p>
                2. Optionally copy{" "}
                <code className="bevel-pill rounded px-1.5 py-0.5 font-mono text-[11px] text-zinc-900 dark:text-zinc-100">
                  components/ui/brand-icons.tsx
                </code>{" "}
                for Simple Icons brand marks (CC0). Zero external icon packages required.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
