import Link from "next/link";
import { BarChart } from "@/components/ui/charts";
import {
  HatchedRevenueChart,
  SalesGoalGauge,
  SegmentedMetricsChart,
} from "@/components/ui/extra-charts";
import { ContributionsSkyline } from "@/components/ui/contributions-skyline";
import { ArrowUpRightIcon } from "@/components/ui/icons";
import DonutChartDemo from "./donut-demo";
import SectionHeader from "./section-header";
import VisitorArea from "./visitor-area";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const week = (values: number[]) =>
  values.map((value, i) => ({ label: days[i], value }));

export default function Charts() {
  return (
    <section id="charts" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12">
      <SectionHeader
        index="03"
        eyebrow="Charts"
        count="7 interactive"
        title="Charts with a pulse"
        description="Animated data visualizations sculpted in concentric bevels: areas, bars, donuts, gauges and more."
        href="/charts"
        cta="Explore all charts"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 [&>*]:min-w-0">
        <VisitorArea href="/components/visitor-traffic" />
        <BarChart
          title="Daily sessions"
          data={week([42, 58, 46, 81, 62, 71, 54])}
          href="/components/daily-sessions"
        />
        <article className="flat-card group relative flex h-full flex-col justify-between rounded-[16px] p-5">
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
      </div>
    </section>
  );
}
