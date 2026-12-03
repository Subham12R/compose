"use client"

import { subscribeToReducedMotion, getReducedMotionSnapshot, getReducedMotionServerSnapshot } from "@/lib/reduced-motion"
import * as React from "react"
import { Cell, Label, Pie, PieChart } from "recharts"

import { cn } from "@/lib/utils"

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

// --- format (dashboardcn, registry/dashboardcn/lib/format.ts) ---
export type NumberFormat = "number" | "compact" | "currency" | "percent"

export interface FormatNumberOptions {
  format?: NumberFormat
  /** ISO 4217 code, used when format is "currency". Defaults to USD. */
  currency?: string
  locale?: string
  maximumFractionDigits?: number
  /** Abbreviate large values, e.g. "$158K" instead of "$158,143". */
  compact?: boolean
}

const formatterCache = new Map<string, Intl.NumberFormat>()

function getFormatter(locale: string, options: Intl.NumberFormatOptions) {
  const key = locale + JSON.stringify(options)
  let formatter = formatterCache.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options)
    formatterCache.set(key, formatter)
  }
  return formatter
}

/**
 * Format a metric value for display.
 *
 * formatNumber(1234567)                          -> "1,234,567"
 * formatNumber(1234567, { format: "compact" })   -> "1.2M"
 * formatNumber(48.2, { format: "currency" })     -> "$48.20"
 * formatNumber(158143, { format: "currency", compact: true }) -> "$158K"
 * formatNumber(0.124, { format: "percent" })     -> "12.4%"
 */
export function formatNumber(
  value: number,
  {
    format = "number",
    currency = "USD",
    locale = "en-US",
    maximumFractionDigits,
    compact = false,
  }: FormatNumberOptions = {}
): string {
  if (!Number.isFinite(value)) return "—"

  // Compact values keep three significant digits: $158K, $1.23M, 41.2K.
  const compactOptions: Intl.NumberFormatOptions = compact
    ? maximumFractionDigits === undefined
      ? { notation: "compact", maximumSignificantDigits: 3 }
      : { notation: "compact", maximumFractionDigits }
    : {}
  switch (format) {
    case "compact":
      return getFormatter(locale, {
        notation: "compact",
        maximumFractionDigits: maximumFractionDigits ?? 1,
      }).format(value)
    case "currency":
      return getFormatter(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: maximumFractionDigits ?? 2,
        ...compactOptions,
      }).format(value)
    case "percent":
      return getFormatter(locale, {
        style: "percent",
        maximumFractionDigits: maximumFractionDigits ?? 1,
      }).format(value)
    default:
      return getFormatter(locale, {
        maximumFractionDigits: maximumFractionDigits ?? 0,
        ...compactOptions,
      }).format(value)
  }
}

/**
 * Format a fractional change as a signed percentage.
 *
 * formatDelta(0.124)  -> "+12.4%"
 * formatDelta(-0.03)  -> "-3.0%"
 * formatDelta(0)      -> "0.0%"
 */
export function formatDelta(delta: number, locale = "en-US"): string {
  if (!Number.isFinite(delta)) return "—"
  return getFormatter(locale, {
    style: "percent",
    signDisplay: "exceptZero",
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  }).format(delta)
}

/**
 * Fractional change between two values. Returns 0 when there is no baseline.
 */
export function computeDelta(current: number, previous: number): number {
  if (!previous) return 0
  return (current - previous) / Math.abs(previous)
}

// --- donut-chart (dashboardcn, registry/dashboardcn/ui/donut-chart.tsx) ---
export interface DonutSlice {
  name: string
  value: number
  /** Any CSS color. Defaults to chart-1 through chart-5 in order. */
  color?: string
}

export interface DonutChartProps
  extends Omit<React.ComponentProps<typeof ChartContainer>, "config" | "children"> {
  data: DonutSlice[]
  /** Inner radius as a fraction of the outer radius. 0 draws a pie. */
  innerRadius?: number
  /** Label shown in the middle, under the value. */
  centerLabel?: React.ReactNode
  /** Value shown in the middle. Defaults to the total. */
  centerValue?: React.ReactNode
  valueFormatter?: (value: number) => string
  showLegend?: boolean
  showTooltip?: boolean
  /** Angle where the first slice starts, in degrees. */
  startAngle?: number
  /** Total sweep in degrees. 180 draws a half donut. */
  sweep?: number
  paddingAngle?: number
  /** Animate slices after hydration and when data changes. Respects reduced motion. */
  animate?: boolean
  animationDuration?: number
}

function DonutChart({
  data,
  innerRadius = 0.7,
  centerLabel,
  centerValue,
  valueFormatter = (value) => formatNumber(value, { format: "compact" }),
  showLegend = false,
  showTooltip = true,
  startAngle = 90,
  sweep = 360,
  paddingAngle = 2,
  animate = true,
  animationDuration = 680,
  className,
  ...props
}: DonutChartProps) {
  const bevelId = React.useId()
  const reducedMotion = React.useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  )
  const total = data.reduce((sum, slice) => sum + slice.value, 0)
  const slices = data.map((slice, index) => ({
    ...slice,
    key: slice.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    fill: slice.color ?? `var(--chart-${(index % 5) + 1})`,
  }))
  const config = Object.fromEntries(
    slices.map((slice) => [slice.key, { label: slice.name, color: slice.fill }])
  ) satisfies ChartConfig
  const center = centerValue ?? valueFormatter(total)

  return (
    <ChartContainer
      data-slot="donut-chart"
      config={config}
      className={cn("mx-auto aspect-square w-full max-h-64", className)}
      {...props}
    >
      <PieChart>
        <defs>
          <filter id={bevelId} colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.3" result="soft"/>
            <feOffset in="soft" dx="1.6" dy="2" result="inset"/>
            <feComposite in="SourceAlpha" in2="inset" operator="out" result="litEdge"/>
            <feFlood floodColor="white" floodOpacity=".85"/>
            <feComposite in2="litEdge" operator="in" result="highlight"/>
            <feOffset in="soft" dx="-2" dy="-2.8" result="raised"/>
            <feComposite in="SourceAlpha" in2="raised" operator="out" result="darkEdge"/>
            <feFlood floodColor="#101826" floodOpacity=".52"/>
            <feComposite in2="darkEdge" operator="in" result="shade"/>
            <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/><feMergeNode in="highlight"/></feMerge>
          </filter>
        </defs>
        {showTooltip ? (
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                hideLabel
                nameKey="key"
                formatter={(value, _name, item) => (
                  <div className="flex w-full items-center justify-between gap-4">
                    <span className="text-muted-foreground">{item.payload.name}</span>
                    <span className="font-mono font-medium tabular-nums">
                      {valueFormatter(Number(value))}
                    </span>
                  </div>
                )}
              />
            }
          />
        ) : null}
        <Pie
          data={slices}
          dataKey="value"
          nameKey="key"
          innerRadius={`${innerRadius * 100}%`}
          outerRadius="100%"
          startAngle={startAngle}
          endAngle={startAngle - sweep}
          paddingAngle={paddingAngle}
          strokeWidth={0}
          cornerRadius={2}
          isAnimationActive={animate && !reducedMotion}
          animationDuration={animationDuration}
          animationEasing="ease-in-out"
        >
          {slices.map((slice, index) => <Cell key={index} fill={slice.fill} filter={`url(#${bevelId})`}/>)}
          {innerRadius > 0 && (center || centerLabel) ? (
            <Label
              content={({ viewBox }) => {
                if (!viewBox || !("cx" in viewBox) || !("cy" in viewBox)) return null
                const cx = Number(viewBox.cx)
                const cy = Number(viewBox.cy) + (sweep < 360 ? 12 : 0)
                return (
                  <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
                    <tspan
                      x={cx}
                      y={cy}
                      className="fill-foreground text-2xl font-semibold tabular-nums"
                    >
                      {center}
                    </tspan>
                    {centerLabel ? (
                      <tspan
                        x={cx}
                        y={cy + 22}
                        className="fill-muted-foreground text-xs"
                      >
                        {centerLabel}
                      </tspan>
                    ) : null}
                  </text>
                )
              }}
            />
          ) : null}
        </Pie>
        {showLegend ? (
          <ChartLegend
            content={
              <ChartLegendContent nameKey="key" className="flex-wrap gap-x-4 gap-y-1" />
            }
          />
        ) : null}
      </PieChart>
    </ChartContainer>
  )
}

export { DonutChart }

export default DonutChart

