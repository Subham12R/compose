"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { layoutSignatureText } from "@/lib/signature-paths";
import { cn } from "@/lib/utils";
import FigmaFrame from "./figma-frame";

export type SignatureInkMode = "calligraphy" | "outline";

export interface SignatureConfig {
  text: string;
  duration: number;
  strokeWidth: number;
  inkMode: SignatureInkMode;
  showCaption: boolean;
}

export interface SignatureProps {
  text?: string;
  color?: string;
  duration?: number;
  delay?: number;
  strokeWidth?: number;
  inkMode?: SignatureInkMode;
  size?: "sm" | "md" | "lg";
  inView?: boolean;
  once?: boolean;
  replayKey?: number;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SignatureProps["size"]>, string> = {
  sm: "h-11 w-auto max-w-full",
  md: "h-16 w-auto max-w-full",
  lg: "h-24 w-auto max-w-full",
};

export function Signature({
  text = "Subham",
  color = "var(--comp-solid, currentColor)",
  duration = 1.25,
  delay = 0,
  strokeWidth = 1.2,
  inkMode = "calligraphy",
  size = "md",
  inView = false,
  once = true,
  replayKey = 0,
  className,
}: SignatureProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const rawId = useId().replace(/:/g, "");
  const maskId = `signature-reveal-${rawId}`;

  const layout = useMemo(() => layoutSignatureText(text), [text]);

  useEffect(() => {
    if (!inView) return;
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHasEntered(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setHasEntered(false);
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [inView, once]);

  const active = inView ? hasEntered : true;
  const stagger = Math.min(0.14, 0.85 / Math.max(1, layout.glyphs.length));

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`${text.trim() || "Subham"} signature`}
      className={cn("inline-flex max-w-full items-center justify-center", className)}
    >
      <svg
        key={`${text}-${inkMode}-${replayKey}`}
        viewBox={layout.viewBox}
        fill="none"
        aria-hidden="true"
        className={cn("overflow-visible select-none", SIZE_CLASSES[size])}
      >
        {inkMode === "calligraphy" && (
          <defs>
            <mask
              id={maskId}
              maskUnits="userSpaceOnUse"
              x={0}
              y={0}
              width={layout.width}
              height={layout.height}
            >
              {layout.glyphs.map((g, i) => (
                <g
                  key={i}
                  transform={`translate(${g.x.toFixed(1)}, ${g.y.toFixed(1)})`}
                >
                  <path
                    d={g.d}
                    pathLength={1}
                    stroke="white"
                    strokeWidth={22}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={active ? "signature-stroke" : "opacity-0"}
                    style={
                      active
                        ? {
                            animationDuration: `${duration}s`,
                            animationDelay: `${delay + i * stagger}s`,
                          }
                        : undefined
                    }
                  />
                </g>
              ))}
            </mask>
          </defs>
        )}

        {/* Delicate nib outline pass */}
        {layout.glyphs.map((g, i) => (
          <g
            key={i}
            transform={`translate(${g.x.toFixed(1)}, ${g.y.toFixed(1)})`}
          >
            <path
              d={g.d}
              pathLength={1}
              stroke={color}
              strokeWidth={strokeWidth}
              strokeOpacity={inkMode === "outline" ? 1 : 0.35}
              vectorEffect="non-scaling-stroke"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={active ? "signature-stroke" : "opacity-0"}
              style={
                active
                  ? {
                      animationDuration: `${duration}s`,
                      animationDelay: `${delay + i * stagger}s`,
                    }
                  : undefined
              }
            />
          </g>
        ))}

        {/* Masked calligraphy ink fill pass */}
        {inkMode === "calligraphy" && (
          <g mask={`url(#${maskId})`}>
            {layout.glyphs.map((g, i) => (
              <g
                key={i}
                transform={`translate(${g.x.toFixed(1)}, ${g.y.toFixed(1)})`}
              >
                <path d={g.d} fill={color} />
              </g>
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}

const PRESET_WORDS = ["Subham", "ComposeUI", "Studio"] as const;

export function SignatureDemo({
  bare = false,
  compact = false,
  config,
}: {
  bare?: boolean;
  compact?: boolean;
  config?: SignatureConfig;
}) {
  const [text, setText] = useState("Subham");
  const [inkMode, setInkMode] = useState<SignatureInkMode>("calligraphy");
  const [playId, setPlayId] = useState(0);

  if (compact) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-2 text-zinc-900 dark:text-zinc-100">
        <Signature text="Subham" size="lg" duration={1.25} />
        <div className="h-px w-28 bg-black/[0.08] dark:bg-white/[0.1]" />
        <span className="font-mono text-[10px] tracking-tight text-zinc-400 dark:text-zinc-500">
          thanks for visiting.
        </span>
      </div>
    );
  }

  // Focused Studio Workbench stage driven directly by sidebar Inspector controls
  if (config) {
    return (
      <div className="flex min-h-[190px] w-full flex-col items-center justify-center gap-2 px-4 py-6 text-zinc-900 dark:text-zinc-100">
        <Signature
          text={config.text}
          duration={config.duration}
          strokeWidth={config.strokeWidth}
          inkMode={config.inkMode}
          size="lg"
        />
        <div className="h-px w-36 bg-black/[0.08] dark:bg-white/[0.1]" />
        {config.showCaption && (
          <span className="text-xs tracking-tight text-zinc-500 dark:text-zinc-400">
            thanks for visiting.
          </span>
        )}
      </div>
    );
  }

  const body = (
    <div className="flex w-full flex-col gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="bevel-well inline-flex items-center gap-0.5 rounded-full p-0.5">
          {PRESET_WORDS.map((word) => {
            const active = text === word;
            return (
              <button
                key={word}
                type="button"
                onClick={() => {
                  setText(word);
                  setPlayId((n) => n + 1);
                }}
                className={cn(
                  "cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors",
                  active
                    ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                )}
              >
                {word}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="bevel-well inline-flex items-center gap-0.5 rounded-full p-0.5">
            {(
              [
                { id: "calligraphy", label: "Calligraphy" },
                { id: "outline", label: "Outline" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setInkMode(opt.id);
                  setPlayId((n) => n + 1);
                }}
                className={cn(
                  "cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-medium transition-colors",
                  inkMode === opt.id
                    ? "bevel-tab-thumb text-zinc-950 dark:text-zinc-50"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPlayId((n) => n + 1)}
            className="bevel-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              fill="none"
              className="h-3 w-3"
            >
              <path
                d="M13 8a5 5 0 1 1-1.35-3.42M13 2.5v2.75h-2.75"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Replay</span>
          </button>
        </div>
      </div>

      <div className="bevel-well flex min-h-[168px] flex-col items-center justify-center gap-2 rounded-[12px] px-4 py-6 text-zinc-900 dark:text-zinc-100">
        <Signature
          text={text}
          inkMode={inkMode}
          replayKey={playId}
          size="lg"
          duration={1.25}
        />
        <div className="h-px w-36 bg-black/[0.08] dark:bg-white/[0.1]" />
        <span className="text-xs tracking-tight text-zinc-500 dark:text-zinc-400">
          thanks for visiting.
        </span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <input
          type="text"
          value={text}
          maxLength={24}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your name..."
          aria-label="Custom signature text"
          className="bevel-surface w-full rounded-[9px] px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
      </div>
    </div>
  );

  if (bare) {
    return body;
  }

  return (
    <article className="group relative flex flex-col justify-between rounded-[16px] border border-black/[0.06] bg-white/95 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-black/[0.11] hover:shadow-[0_10px_28px_-14px_rgba(0,0,0,0.1)] dark:border-white/[0.08] dark:bg-zinc-900/80 dark:hover:border-white/[0.14]">
      <FigmaFrame radiusLabel="R 16" showDimensions />
      {body}
    </article>
  );
}

export default Signature;
