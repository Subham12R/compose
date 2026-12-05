import type { Metadata } from "next";
import Link from "next/link";
import DonutChartDemo from "@/app/sections/donut-demo";
import VisitorArea from "@/app/sections/visitor-area";
import { BarChart } from "@/components/ui/charts";
import {
  HatchedRevenueChart,
  SalesGoalGauge,
  SegmentedMetricsChart,
} from "@/components/ui/extra-charts";
import { ContributionsSkyline } from "@/components/ui/contributions-skyline";
import { HairlineBarChart3D } from "@/components/showcase/hairline-bar-chart-3d";
import { AutoFit } from "@/components/showcase/mockup-kit";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui/icons";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Charts",
  description:
    "Animated React & SVG data visualizations sculpted in ComposeUI concentric bevels with scrubbing tooltips and live metrics.",
  path: "/charts",
  keywords: ["React charts", "SVG data visualization", "donut chart", "area chart"],
});

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const week = (values: number[]) =>
  values.map((value, i) => ({ label: days[i], value }));

export default function ChartsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-12 pb-20 sm:pt-16">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="bevel-pill rounded-full px-2.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
              8 interactive
            </span>
            <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
              recharts + sculpted svg
            </span>
          </div>
          <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[34px] dark:text-zinc-50">
            Charts
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Animated data visualizations with sculpted 3D bevels, scrubbing
            tooltips, and ComposeUI chart tokens.
          </p>
        </div>

        <Link
          href="/components"
          className="bevel-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
        >
          <span>All components</span>
          <ArrowRightIcon className="h-3 w-3" />
        </Link>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <VisitorArea href="/components/visitor-traffic" />
        <BarChart
          title="Daily sessions"
          data={week([42, 58, 46, 81, 62, 71, 54])}
          href="/components/daily-sessions"
        />
        <article className="group relative flex h-full flex-col justify-between flat-card rounded-[16px] p-5">
          <header className="mb-3 flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Visitors by browser
            </h3>
            <Link
              href="/components/visitors-donut"
              className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500 underline decoration-zinc-400/70 decoration-dotted underline-offset-[4px] transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <span>Donut</span>
              <ArrowUpRightIcon className="h-3 w-3" />
            </Link>
          </header>
          <DonutChartDemo />
        </article>
        <SalesGoalGauge href="/components/sales-goal-gauge" />
        <HatchedRevenueChart href="/components/hatched-revenue" />
        <SegmentedMetricsChart href="/components/segmented-metrics" />
        <ContributionsSkyline href="/components/contributions-skyline" />
        <div className="flex flex-col items-center gap-2 sm:col-span-2">
          <AutoFit>
            <HairlineBarChart3D width={600} height={320} />
          </AutoFit>
          <Link
            href="/components/hairline-bar-chart-3d"
            className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500 underline decoration-zinc-400/70 decoration-dotted underline-offset-[4px] transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <span>Hairline Bar Chart 3D</span>
            <ArrowUpRightIcon className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
