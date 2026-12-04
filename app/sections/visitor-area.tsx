"use client";

import Link from "next/link";
import { useId, useState, useSyncExternalStore } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import FigmaFrame from "@/components/ui/figma-frame";
import { ArrowUpRightIcon } from "@/components/ui/icons";
import SegmentedTabs from "@/components/ui/segmented-tabs";
import {
  getReducedMotionServerSnapshot,
  getReducedMotionSnapshot,
  subscribeToReducedMotion,
} from "@/lib/reduced-motion";

const series = {
  desktop: { label: "Desktop", color: "var(--chart-2)" },
  mobile: { label: "Mobile", color: "var(--chart-1)" },
};

const rangeTabs = [
  { id: "7", label: "7d" },
  { id: "30", label: "30d" },
  { id: "90", label: "90d" },
] as const;

type RangeId = (typeof rangeTabs)[number]["id"];

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const visits = Array.from({ length: 90 }, (_, day) => ({
  date: dateFormat.format(Date.UTC(2026, 8, day + 1)),
  desktop: Math.round(
    148 + day * 1.4 + 44 * Math.sin(day * 0.7) + 27 * Math.cos(day * 0.32)
  ),
  mobile: Math.round(
    88 + day + 36 * Math.cos(day * 0.63) + 20 * Math.sin(day * 0.24)
  ),
}));

export default function VisitorArea({
  href,
  bare = false,
}: {
  href?: string;
  bare?: boolean;
} = {}) {
  const [range, setRange] = useState<RangeId>("30");
  const id = useId();
  const reduceMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const days = Number(range);
  const visible = visits.slice(-days);
  const total = visible.reduce((sum, day) => sum + day.desktop + day.mobile, 0);

  const content = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-2.5">
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Visitor traffic
            </h3>
            {href && (
              <Link
                href={href}
                className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500 underline decoration-zinc-400/70 decoration-dotted underline-offset-[4px] transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                <span>Area</span>
                <ArrowUpRightIcon className="h-3 w-3" />
              </Link>
            )}
          </div>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-zinc-950 tabular-nums dark:text-zinc-50">
            {total.toLocaleString("en-US")}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {visible[0].date} – {visible[visible.length - 1].date}, 2026
          </p>
        </div>

        <SegmentedTabs
          options={rangeTabs}
          value={range}
          onChange={setRange}
          ariaLabel="Visitor traffic date range"
        />
      </div>

      <ChartContainer config={series} className="mt-5 h-56 w-full overflow-hidden">
        <AreaChart
          accessibilityLayer
          data={visible}
          margin={{ left: 0, right: 8, top: 24, bottom: 6 }}
        >
          <defs>
            {Object.keys(series).map((key) => (
              <linearGradient key={key} id={id + key} x1="0" y1="0" x2="0" y2="1">
                <stop stopColor={`var(--color-${key})`} stopOpacity=".85" />
                <stop
                  offset="1"
                  stopColor={`var(--color-${key})`}
                  stopOpacity=".12"
                />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 5"
            stroke="currentColor"
            opacity={0.12}
          />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            minTickGap={30}
            tickMargin={8}
          />
          <YAxis width={32} tickLine={false} axisLine={false} tickCount={4} />
          <ChartTooltip
            position={{ x: 0, y: 0 }}
            isAnimationActive={false}
            cursor={{
              stroke: "currentColor",
              strokeOpacity: 0.22,
              strokeWidth: 1,
            }}
            content={({ active, payload, coordinate, viewBox }) => {
              const row: (typeof visits)[number] | undefined =
                payload?.[0]?.payload;
              if (
                !active ||
                !row ||
                coordinate?.x == null ||
                viewBox?.width == null ||
                viewBox.height == null ||
                viewBox.x == null ||
                viewBox.y == null
              ) {
                return null;
              }
              const width = Math.min(206, viewBox.width);
              const left = Math.max(
                viewBox.x,
                Math.min(
                  coordinate.x - width / 2,
                  viewBox.x + viewBox.width - width
                )
              );
              const dateWidth = 58;
              const dateLeft = Math.max(
                0,
                Math.min(
                  coordinate.x - dateWidth / 2,
                  viewBox.x + viewBox.width - dateWidth + 8
                )
              );

              return (
                <>
                  <span
                    className="bevel-btn pointer-events-none absolute left-0 rounded-full py-1 text-center font-mono text-[10px] font-semibold leading-4 tabular-nums motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out"
                    style={{
                      width: dateWidth,
                      top: viewBox.y + viewBox.height + 2,
                      transform: `translateX(${dateLeft}px)`,
                    }}
                  >
                    {row.date}
                  </span>
                  <div
                    role="status"
                    className="pointer-events-none absolute left-0 flex items-center justify-evenly gap-2 rounded-xl border border-white/10 bg-zinc-950/95 px-3 py-1.5 text-[11px] text-zinc-50 shadow-[0_10px_28px_-4px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.16)] tabular-nums backdrop-blur-md motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out"
                    style={{
                      transform: `translate3d(${left}px, 0, 0)`,
                      width,
                      top: Math.max(0, viewBox.y - 6),
                    }}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <i
                        className="size-1.5 rounded-full"
                        style={{ background: series.desktop.color }}
                      />
                      <span className="text-zinc-400">Desktop</span>
                      <b>{row.desktop}</b>
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-3 w-px bg-white/15"
                    />
                    <span className="inline-flex items-center gap-1.5">
                      <i
                        className="size-1.5 rounded-full"
                        style={{ background: series.mobile.color }}
                      />
                      <span className="text-zinc-400">Mobile</span>
                      <b>{row.mobile}</b>
                    </span>
                  </div>
                </>
              );
            }}
          />
          {Object.keys(series).map((key) => (
            <Area
              key={key}
              dataKey={key}
              stackId="visits"
              type="monotone"
              stroke={`var(--color-${key})`}
              strokeWidth={2}
              fill={`url(#${id + key})`}
              isAnimationActive={!reduceMotion}
              animationDuration={650}
              animationEasing="ease-in-out"
            />
          ))}
        </AreaChart>
      </ChartContainer>
    </>
  );

  if (bare) {
    return <div className="w-full max-w-[440px]">{content}</div>;
  }

  return (
    <article className="group relative flex flex-col justify-between rounded-[16px] border border-black/[0.06] bg-white/95 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-black/[0.11] hover:shadow-[0_10px_28px_-14px_rgba(0,0,0,0.1)] sm:col-span-2 dark:border-white/[0.08] dark:bg-zinc-900/80 dark:hover:border-white/[0.14]">
      <FigmaFrame radiusLabel="R 16" showDimensions />
      {content}
    </article>
  );
}
