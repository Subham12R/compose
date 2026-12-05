"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { useInView } from "@/lib/use-in-view";
import FigmaFrame from "./figma-frame";
import { ArrowUpRightIcon } from "./icons";

type Sample = { label: string; value: number };
type Props = {
  title: string;
  data: Sample[];
  formatValue?: (value: number) => string;
  href?: string;
  bare?: boolean;
};
type Kind = "Bar" | "Line" | "Area" | "Pie";

const tones = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
];

function Chart({
  title,
  data,
  formatValue = String,
  kind,
  href,
  bare = false,
}: Props & { kind: Kind }) {
  const id = useId();
  const cardRef = useRef<HTMLElement | null>(null);
  const bareRef = useRef<HTMLDivElement | null>(null);
  // The pulsing marker is an SVG transform animation, which re-lays-out the SVG every
  // frame; only run it while the chart is on screen.
  const inView = useInView(bare ? bareRef : cardRef);
  const [selection, select] = useState(kind === "Bar" ? 3 : 0);
  const [revealed, setRevealed] = useState(bare);

  useEffect(() => {
    if (bare) return;
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [bare]);

  const samples = data.filter(
    (d) => Number.isFinite(d.value) && (kind !== "Pie" || d.value > 0)
  );
  const index = Math.min(selection, Math.max(0, samples.length - 1));
  const current = samples[index];
  const total = samples.reduce((sum, d) => sum + d.value, 0);
  const avg = samples.length > 0 ? total / samples.length : 0;
  const low = Math.min(0, ...samples.map((d) => d.value));
  const high = Math.max(0, ...samples.map((d) => d.value));
  const y = (v: number) => 144 - (118 * (v - low)) / (high - low || 1);
  const step = 240 / (samples.length || 1);
  const x = (i: number) => 8 + step * (i + 0.5);
  const points = samples.map((d, i) => `${x(i)},${y(d.value)}`).join(" ");
  const color = tones[{ Bar: 0, Line: 1, Area: 2, Pie: 3 }[kind]];
  const avgY = y(avg);

  function selectAtPointer(event: PointerEvent<SVGSVGElement>) {
    if (kind === "Pie" || !current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const plotX = ((event.clientX - box.left) * 256) / box.width - 8;
    select(Math.max(0, Math.min(samples.length - 1, Math.floor(plotX / step))));
  }

  let angle = -Math.PI / 2;

  const content = (
    <>
      <header className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
          {title}
        </h3>
        {href ? (
          <Link
            href={href}
            className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500 underline decoration-zinc-400/70 decoration-dotted underline-offset-[4px] transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <span>{kind}</span>
            <ArrowUpRightIcon className="h-3 w-3" />
          </Link>
        ) : (
          <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
            {kind}
          </span>
        )}
      </header>

      <p className="my-3 flex items-baseline gap-2">
        <strong
          key={`${index}-${current?.value ?? "empty"}`}
          className="micro-pop text-3xl tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50"
        >
          {current
            ? kind === "Pie"
              ? `${Math.round((current.value / total) * 100)}%`
              : formatValue(current.value)
            : "—"}
        </strong>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {current?.label ?? "No data"}
        </span>
      </p>

      <div className={`pt-1 ${bare ? "" : "chart-well"}`}>
        <svg
          viewBox="0 0 256 156"
          className="block w-full overflow-hidden"
          role="img"
          aria-label={title}
          onPointerDown={selectAtPointer}
          onPointerMove={selectAtPointer}
        >
          <defs>
            {tones.map((tone, i) => (
              <linearGradient key={tone} id={`${id}slice${i}`} x2="0" y2="1">
                <stop stopColor={`color-mix(in srgb, ${tone} 72%, white)`} />
                <stop offset="1" stopColor={tone} />
              </linearGradient>
            ))}
            <linearGradient id={`${id}bar-active`} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="color-mix(in srgb, var(--chart-1) 66%, white)"
              />
              <stop offset="100%" stopColor="var(--chart-1)" />
            </linearGradient>
            <linearGradient id={id} x2="0" y2="1">
              <stop stopColor={color} />
              <stop
                offset="1"
                stopColor={color}
                stopOpacity={kind === "Area" ? 0.12 : 0.82}
              />
            </linearGradient>
          </defs>

          {kind !== "Pie" &&
            [26, 65, 105, 144].map((h) => (
              <path
                key={h}
                d={`M8 ${h}h240`}
                stroke="currentColor"
                opacity=".08"
                strokeDasharray="2 4"
              />
            ))}

          {kind === "Bar" &&
            samples.map((d, i) => {
              const isActive = i === index;
              const barW = step * 0.76;
              const barX = x(i) - barW / 2;
              const barY = Math.min(y(0), y(d.value));
              const barH = Math.abs(y(0) - y(d.value));

              return (
                <g
                  key={i}
                  onMouseEnter={() => select(i)}
                  className={`cursor-pointer ${
                    revealed ? "chart-bar-rise" : "opacity-0"
                  }`}
                  style={{ animationDelay: `${i * 45}ms` }}
                >
                  <g
                    className="transition-[transform,opacity] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      transform: isActive ? "scale(1.045)" : "scale(0.985)",
                      transformOrigin: `${x(i)}px ${y(0)}px`,
                    }}
                  >
                    <rect
                      x={barX}
                      y={barY}
                      width={barW}
                      height={barH}
                      rx="8"
                      fill={isActive ? `url(#${id}bar-active)` : "currentColor"}
                      opacity={isActive ? 1 : 0.08}
                      className="transition-opacity duration-200 hover:opacity-25"
                    />
                  </g>
                </g>
              );
            })}

          {kind === "Bar" && samples.length > 0 && (
            <g className="pointer-events-none">
              <line
                x1="8"
                y1={avgY}
                x2="248"
                y2={avgY}
                stroke="var(--chart-1)"
                strokeWidth="1.25"
                strokeDasharray="4 4"
                opacity="0.7"
              />
              <text
                x="12"
                y={Math.max(14, avgY - 6)}
                fontSize="8.5"
                fontWeight="600"
                fill="var(--chart-1)"
              >
                1 Week Avg.
              </text>
              {current && (
                <g
                  className="transition-transform duration-200 ease-out"
                  style={{
                    transform: `translate(${x(index)}px, ${avgY}px)`,
                  }}
                >
                  <circle
                    cx="0"
                    cy="0"
                    r="6"
                    fill="var(--chart-1)"
                    fillOpacity="0.22"
                    className={inView ? "micro-pulse-ring" : undefined}
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="3.2"
                    fill="#ffffff"
                    stroke="var(--chart-1)"
                    strokeWidth="1.5"
                  />
                </g>
              )}
            </g>
          )}

          {(kind === "Line" || kind === "Area") && current && (
            <>
              {kind === "Area" && (
                <polygon
                  points={`${x(0)},${y(0)} ${points} ${x(samples.length - 1)},${y(0)}`}
                  fill={`url(#${id})`}
                />
              )}
              <polyline
                points={points}
                fill="none"
                stroke={color}
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d={`M${x(index)} 16v126`}
                stroke={color}
                strokeDasharray="3 4"
                opacity=".5"
              />
              <circle
                cx={x(index)}
                cy={y(current.value)}
                r="5"
                fill="white"
                stroke={color}
                strokeWidth="3"
              />
            </>
          )}

          {kind === "Pie" &&
            samples.map((d, i) => {
              const start = angle;
              angle += (d.value / total) * Math.PI * 2;
              const point = (a: number) =>
                [128 + 56 * Math.cos(a), 78 + 56 * Math.sin(a)].join(",");
              const fill = `url(#${id}slice${i % tones.length})`;
              if (samples.length === 1) {
                return <circle key={i} cx="128" cy="78" r="56" fill={fill} />;
              }
              const mid = (start + angle) / 2;
              return (
                <path
                  key={i}
                  onPointerEnter={() => select(i)}
                  onClick={() => select(i)}
                  transform={
                    i === index
                      ? `translate(${4 * Math.cos(mid)} ${4 * Math.sin(mid)})`
                      : undefined
                  }
                  d={`M128 78 L${point(start)} A56 56 0 ${d.value / total > 0.5 ? 1 : 0} 1 ${point(angle)} Z`}
                  fill={tones[i % tones.length]}
                  fillOpacity={i === index ? 1 : 0.35}
                  stroke="var(--background)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  className="cursor-pointer transition-[fill-opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              );
            })}
        </svg>
      </div>

      <div
        className={
          kind === "Bar"
            ? "mt-3 grid justify-items-center"
            : "mt-3 flex flex-wrap justify-between gap-1"
        }
        style={
          kind === "Bar"
            ? {
                marginInline: "calc(3.125% + 0.35rem)",
                gridTemplateColumns: `repeat(${samples.length || 1}, minmax(0, 1fr))`,
              }
            : undefined
        }
      >
        {samples.map((d, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${d.label} ${formatValue(d.value)}`}
            aria-pressed={index === i}
            onFocus={() => select(i)}
            onClick={() => select(i)}
            onKeyDown={(e) => {
              const dir =
                e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (dir) {
                e.preventDefault();
                (
                  e.currentTarget.parentElement?.children[
                    (i + dir + samples.length) % samples.length
                  ] as HTMLElement
                )?.focus();
              }
            }}
            className={`cursor-pointer rounded-full px-2 py-0.5 font-mono text-[11px] transition-all ${
              kind === "Bar" && index === i
                ? "micro-pop bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {kind === "Pie" && (
              <i
                aria-hidden
                className="mr-1 inline-block size-2 rounded-full"
                style={{ background: tones[i % tones.length] }}
              />
            )}
            {d.label}
          </button>
        ))}
      </div>
    </>
  );

  if (bare) {
    return <div ref={bareRef} className="w-full max-w-[340px]">{content}</div>;
  }

  return (
    <article
      ref={cardRef}
      className="group relative flex h-full flex-col justify-between rounded-[16px] border border-black/[0.06] bg-white/95 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-black/[0.11] hover:shadow-[0_10px_28px_-14px_rgba(0,0,0,0.1)] dark:border-white/[0.08] dark:bg-zinc-900/80 dark:hover:border-white/[0.14]"
    >
      <FigmaFrame radiusLabel="R 16" showDimensions />
      {content}
    </article>
  );
}

export function BarChart(props: Props) {
  return <Chart {...props} kind="Bar" />;
}
export function LineChart(props: Props) {
  return <Chart {...props} kind="Line" />;
}
export function AreaChart(props: Props) {
  return <Chart {...props} kind="Area" />;
}
export function PieChart(props: Props) {
  return <Chart {...props} kind="Pie" />;
}
