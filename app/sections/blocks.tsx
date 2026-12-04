import Link from "next/link";
import { BarChart } from "@/components/ui/charts";
import {
  HatchedRevenueChart,
  SalesGoalGauge,
  SegmentedMetricsChart,
} from "@/components/ui/extra-charts";
import FigmaFrame from "@/components/ui/figma-frame";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui/icons";
import DonutChartDemo from "./donut-demo";
import VisitorArea from "./visitor-area";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const week = (values: number[]) =>
  values.map((value, i) => ({ label: days[i], value }));

export default function Blocks() {
  return (
    <section id="blocks" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-10">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              Charts
            </h2>
            <span className="bevel-pill rounded-full px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
              6 interactive
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Animated data visualizations sculpted in concentric bevels.
          </p>
        </div>

        <Link
          href="/charts"
          className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-zinc-600 underline decoration-zinc-400/80 decoration-dotted underline-offset-[4px] transition-colors hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <span>Browse all</span>
          <ArrowRightIcon className="h-3 w-3" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&>*]:min-w-0">
        <VisitorArea href="/components/visitor-traffic" />
        <BarChart
          title="Daily sessions"
          data={week([42, 58, 46, 81, 62, 71, 54])}
          href="/components/daily-sessions"
        />
        <article className="group relative flex h-full flex-col justify-between rounded-[16px] border border-black/[0.06] bg-white/95 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-black/[0.11] hover:shadow-[0_10px_28px_-14px_rgba(0,0,0,0.1)] dark:border-white/[0.08] dark:bg-zinc-900/80 dark:hover:border-white/[0.14]">
          <FigmaFrame radiusLabel="R 16" showDimensions />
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
      </div>
    </section>
  );
}
