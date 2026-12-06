"use client"

import { subscribeToReducedMotion, getReducedMotionSnapshot, getReducedMotionServerSnapshot } from "@/lib/reduced-motion"
import * as React from "react"
import { tactile } from "@/lib/tactile-sound"
import { Cell, Label, Pie, PieChart, Sector } from "recharts"

import { cn } from "@/lib/utils"

import {
  ChartContainer,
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

export function formatDelta(delta: number, locale = "en-US"): string {
  if (!Number.isFinite(delta)) return "—"
  return getFormatter(locale, {
    style: "percent",
    signDisplay: "exceptZero",
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  }).format(delta)
}

export function computeDelta(current: number, previous: number): number {
  if (!previous) return 0
  return (current - previous) / Math.abs(previous)
}

// --- donut-chart (flat rounded interactive segments) ---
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

interface SectorRenderProps {
  cx?: number
  cy?: number
  innerRadius?: number
  outerRadius?: number
  startAngle?: number
  endAngle?: number
  cornerRadius?: number
  fill?: string
  index?: number
}

function DonutChart({
  data,
  innerRadius = 0.72,
  centerLabel,
  centerValue,
  valueFormatter = (value) => formatNumber(value, { format: "compact" }),
  showLegend = false,
  showTooltip = true,
  startAngle = 90,
  sweep = 360,
  paddingAngle = 4,
  animate = true,
  animationDuration = 680,
  className,
  ...props
}: DonutChartProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null)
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

  const activeSlice = activeIndex !== null ? slices[activeIndex] : null
  const displayCenterValue = activeSlice
    ? valueFormatter(activeSlice.value)
    : centerValue ?? valueFormatter(total)
  const displayCenterLabel = activeSlice ? activeSlice.name : centerLabel

  const renderActiveSector = (rawProps: unknown) => {
    const sectorProps = rawProps as SectorRenderProps
    const cx = sectorProps.cx ?? 0
    const cy = sectorProps.cy ?? 0

    return (
      <g
        style={{
          transform: "scale(1.055)",
          transformOrigin: `${cx}px ${cy}px`,
          transition: reducedMotion
            ? "none"
            : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)",
          cursor: "pointer",
        }}
      >
        <Sector
          cx={sectorProps.cx}
          cy={sectorProps.cy}
          innerRadius={sectorProps.innerRadius}
          outerRadius={(sectorProps.outerRadius ?? 0) + 4}
          startAngle={sectorProps.startAngle}
          endAngle={sectorProps.endAngle}
          cornerRadius={8}
          fill={sectorProps.fill}
        />
      </g>
    )
  }

  const renderInactiveSector = (rawProps: unknown) => {
    const sectorProps = rawProps as SectorRenderProps
    const cx = sectorProps.cx ?? 0
    const cy = sectorProps.cy ?? 0
    const hasFocus = activeIndex !== null

    return (
      <g
        style={{
          transform: hasFocus ? "scale(0.98)" : "scale(1)",
          transformOrigin: `${cx}px ${cy}px`,
          opacity: hasFocus ? 0.3 : 1,
          transition: reducedMotion
            ? "none"
            : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease",
          cursor: "pointer",
        }}
      >
        <Sector
          cx={sectorProps.cx}
          cy={sectorProps.cy}
          innerRadius={sectorProps.innerRadius}
          outerRadius={sectorProps.outerRadius}
          startAngle={sectorProps.startAngle}
          endAngle={sectorProps.endAngle}
          cornerRadius={8}
          fill={sectorProps.fill}
        />
      </g>
    )
  }

  return (
    <div
      onMouseLeave={() => setActiveIndex(null)}
      className="flex w-full flex-col items-center"
    >
      <ChartContainer
        data-slot="donut-chart"
        config={config}
        className={cn("mx-auto aspect-square w-full max-h-56 overflow-hidden", className)}
        {...props}
      >
        <PieChart>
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
            outerRadius="90%"
            startAngle={startAngle}
            endAngle={startAngle - sweep}
            paddingAngle={paddingAngle}
            strokeWidth={0}
            cornerRadius={8}
            activeIndex={activeIndex ?? undefined}
            activeShape={renderActiveSector}
            inactiveShape={renderInactiveSector}
            onMouseEnter={(_, idx) => {
              if (activeIndex !== idx) {
                tactile.tick(slices.length > 1 ? idx / (slices.length - 1) : 0.5, 32)
              }
              setActiveIndex(idx)
            }}
            onClick={(_, idx) => {
              tactile.tick(slices.length > 1 ? idx / (slices.length - 1) : 0.5, 32)
              setActiveIndex((prev) => (prev === idx ? null : idx))
            }}
            isAnimationActive={animate && !reducedMotion}
            animationDuration={animationDuration}
            animationEasing="ease-in-out"
          >
            {slices.map((slice, index) => (
              <Cell
                key={index}
                fill={slice.fill}
                fillOpacity={activeIndex !== null && activeIndex !== index ? 0.3 : 1}
              />
            ))}
            {innerRadius > 0 && (displayCenterValue || displayCenterLabel) ? (
              <Label
                content={({ viewBox }) => {
                  if (!viewBox || !("cx" in viewBox) || !("cy" in viewBox)) return null
                  const cx = Number(viewBox.cx)
                  const cy = Number(viewBox.cy) + (sweep < 360 ? 12 : 0)
                  return (
                    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan
                        x={cx}
                        y={cy - 4}
                        className="fill-foreground text-2xl font-semibold tabular-nums transition-opacity duration-150"
                      >
                        {displayCenterValue}
                      </tspan>
                      {displayCenterLabel ? (
                        <tspan
                          x={cx}
                          y={cy + 18}
                          className="fill-muted-foreground text-xs"
                        >
                          {displayCenterLabel}
                        </tspan>
                      ) : null}
                    </text>
                  )
                }}
              />
            ) : null}
          </Pie>
        </PieChart>
      </ChartContainer>

      {showLegend && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5">
          {slices.map((slice, idx) => {
            const hasFocus = activeIndex !== null
            const isFocused = activeIndex === idx
            return (
              <button
                key={slice.key}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onBlur={() => setActiveIndex(null)}
                onClick={() =>
                  setActiveIndex((prev) => (prev === idx ? null : idx))
                }
                className={`inline-flex cursor-pointer items-center gap-1.5 text-[11px] transition-all duration-200 ${
                  hasFocus && !isFocused
                    ? "opacity-35"
                    : "opacity-100"
                } ${isFocused ? "scale-[1.04] font-medium" : ""}`}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-[3px]"
                  style={{ background: slice.fill }}
                />
                <span className="text-zinc-600 dark:text-zinc-300">
                  {slice.name}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export { DonutChart }

export default DonutChart
