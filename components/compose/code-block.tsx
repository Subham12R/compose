"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * ComposeUI Code Block: framed syntax-tinted code viewer with copy feedback,
 * optional filename header, line numbers and highlighted lines.
 */

const TOKEN_RE =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|\b(import|from|export|function|const|return|async|await|if|new|type)\b|(<\/?[A-Z][A-Za-z]*)|\b([A-Z][A-Za-z]+)\b|(\b\d+\b)/g;

function highlightLine(line: string) {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const cls = m[1]
      ? "text-zinc-400 italic dark:text-zinc-500"
      : m[2]
        ? "text-emerald-700 dark:text-emerald-300"
        : m[3]
          ? "text-violet-700 dark:text-violet-300"
          : m[4]
            ? "text-sky-700 dark:text-sky-300"
            : m[5]
              ? "text-amber-700 dark:text-amber-200"
              : "text-orange-700 dark:text-orange-300";
    out.push(
      <span key={m.index} className={cls}>
        {m[0]}
      </span>
    );
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export interface CodeBlockProps {
  code: string;
  filename?: string;
  language?: string;
  showLineNumbers?: boolean;
  highlightLines?: readonly number[];
  headerSlot?: ReactNode;
  className?: string;
}

function CodeBlock({
  code,
  filename,
  language,
  showLineNumbers = true,
  highlightLines = [],
  headerSlot,
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.split("\n");

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(id);
  }, [copied]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  }

  const showHeader = Boolean(filename || headerSlot);
  const langLabel = language ?? (filename?.endsWith(".tsx") ? "TypeScript JSX" : filename?.endsWith(".ts") ? "TypeScript" : undefined);

  return (
    <div data-slot="code-block" className={cn("bevel-frame-outer w-full rounded-[14px] p-1", className)}>
      <div className="bevel-frame-inner rounded-[10px] p-2">
        <div className="mb-2 flex items-center justify-between gap-2 pl-1">
          {showHeader ? (
            headerSlot ?? (
              <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-zinc-800 dark:text-zinc-200">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    filename?.endsWith(".tsx") ? "bg-sky-500" : "bg-amber-500"
                  )}
                />
                {filename}
              </span>
            )
          ) : (
            <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
              {langLabel ?? "Code"}
            </span>
          )}
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? "Copied code" : "Copy code"}
            className="bevel-btn inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 py-1 font-mono text-[10.5px] font-medium text-zinc-700 transition-colors dark:text-zinc-200"
          >
            {copied ? (
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3 w-3 text-emerald-600 dark:text-emerald-400">
                <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3 w-3 opacity-70">
                <rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
                <path d="M10.5 5.5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v5.5a1 1 0 0 0 1 1h1.5" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            )}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>

        <div className="bevel-well relative overflow-hidden rounded-[8px]">
          <pre className="code-scroll max-h-[260px] overflow-auto bg-transparent py-2.5 font-mono text-[10.5px] leading-[1.7] text-zinc-800 dark:text-zinc-200">
            <code key={filename ?? code.slice(0, 24)} className="!bg-transparent !p-0">
              {lines.map((line, i) => {
                const hl = highlightLines.includes(i + 1);
                return (
                  <span
                    key={i}
                    className={cn(
                      "code-line-in flex gap-3 pr-3 pl-2 whitespace-pre motion-reduce:animate-none",
                      hl
                        ? "border-l-2 border-zinc-900/60 bg-black/[0.035] dark:border-white/50 dark:bg-white/[0.04]"
                        : "border-l-2 border-transparent"
                    )}
                    style={{ animationDelay: `${Math.min(i, 20) * 18}ms` }}
                  >
                    {showLineNumbers && (
                      <span className="w-4 shrink-0 text-right text-zinc-400/70 select-none dark:text-zinc-600">
                        {i + 1}
                      </span>
                    )}
                    <span>{line ? highlightLine(line) : " "}</span>
                  </span>
                );
              })}
            </code>
          </pre>
          <div className="flex items-center justify-between border-t border-black/[0.06] px-3 py-1.5 font-mono text-[9.5px] text-zinc-500 dark:border-white/[0.07]">
            <span>{langLabel ?? "Plain text"}</span>
            <span className="tabular-nums">{lines.length} lines · UTF-8</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export { CodeBlock };
