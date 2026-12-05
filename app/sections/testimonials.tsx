import TestimonialsMarquee from "@/components/ui/testimonials-marquee";
import { TESTIMONIALS } from "@/lib/testimonials";

export default function Testimonials() {
  if (TESTIMONIALS.length === 0) return null;
  return (
    <section id="testimonials" className="w-full scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-[11px] tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
              Testimonials
            </span>
            <h2 className="mt-2 text-[28px] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[32px] dark:text-zinc-50">
              Kind words.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-zinc-600 sm:text-right dark:text-zinc-400">
            What builders have said since launch.
          </p>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-4xl px-4">
        <TestimonialsMarquee items={TESTIMONIALS} />
      </div>
    </section>
  );
}
