import { FaqAccordion } from "@/components/ui/faq-section";
import { CalendarIcon } from "@/components/ui/icons";

export default function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              FAQ
            </h2>
            <span className="bevel-pill rounded-full px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
              answers
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Quick answers on tokens, optics, and shipping ComposeUI in production.
          </p>
        </div>

        <button
          type="button"
          data-cal-namespace="composeui"
          data-cal-link="subham12r/composeui"
          data-cal-config='{"layout":"month_view","useSlotsViewOnSmallScreen":"true"}'
          className="bevel-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
        >
          <CalendarIcon className="h-3.5 w-3.5" />
          <span>Ask in a quick chat</span>
        </button>
      </div>

      <FaqAccordion />
    </section>
  );
}
