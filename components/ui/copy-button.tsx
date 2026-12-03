"use client";

import { useEffect, useRef, useState } from "react";
import FigmaFrame from "./figma-frame";

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  showFigmaFrame?: boolean;
  compact?: boolean;
}

export default function CopyButton({
  text,
  label,
  copiedLabel = "Copied",
  className = "",
  showFigmaFrame = false,
  compact = false,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 1700);
    } catch {
      setCopied(false);
    }
  }

  const idleText = label ?? text;
  const sizeClass = compact
    ? "rounded-[8px] px-2.5 py-1.5 text-[11px]"
    : "rounded-[10px] px-3 py-2 text-[11px]";

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? `${idleText} copied` : `Copy ${text}`}
      className={`bevel-btn group relative inline-flex cursor-pointer items-center gap-2 font-mono text-zinc-600 dark:text-zinc-300 ${sizeClass} ${className}`}
    >
      {showFigmaFrame && (
        <FigmaFrame
          radiusLabel={compact ? undefined : "R 10"}
          showDimensions={!compact}
          compact={compact}
        />
      )}

      {/* Animated vertical transform label slot */}
      <span className="relative inline-grid overflow-hidden text-left">
        <span
          className={`col-start-1 row-start-1 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            copied
              ? "-translate-y-full opacity-0 blur-[2px]"
              : "translate-y-0 opacity-100 blur-0"
          }`}
        >
          {idleText}
        </span>
        <span
          aria-hidden={!copied}
          className={`col-start-1 row-start-1 text-emerald-700 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:text-emerald-400 ${
            copied
              ? "translate-y-0 opacity-100 blur-0"
              : "translate-y-full opacity-0 blur-[2px]"
          }`}
        >
          {copiedLabel}
        </span>
      </span>

      {/* Morphing copy icon -> self-drawing checkmark tick */}
      <span
        aria-hidden="true"
        className="relative flex h-3.5 w-3.5 shrink-0 items-center justify-center"
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          className={`absolute h-3 w-3 text-zinc-400 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-zinc-700 motion-reduce:transition-none dark:text-zinc-500 dark:group-hover:text-zinc-200 ${
            copied
              ? "scale-50 -rotate-12 opacity-0 blur-[1px]"
              : "scale-100 rotate-0 opacity-100 blur-0"
          }`}
        >
          <rect
            x="5.5"
            y="5.5"
            width="7.5"
            height="7.5"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.35"
          />
          <path
            d="M10.5 3.5H4.5C3.67 3.5 3 4.17 3 5V11"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>

        <svg
          viewBox="0 0 16 16"
          fill="none"
          className={`absolute h-3.5 w-3.5 text-emerald-600 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:text-emerald-400 ${
            copied ? "scale-100" : "scale-75"
          }`}
        >
          <path
            d="M3.25 8.5L6.5 11.75L12.75 4.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={copied ? 0 : 1}
            className="transition-[stroke-dashoffset] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          />
        </svg>
      </span>
    </button>
  );
}
