import Link from "next/link";
import { FlipCalendarDemo, FloatingInputDemo, MotionButtonDemo, MotionSwitchDemo, RangeSelectorDemo } from "@/components/showcase/motion-primitives";
import { NotificationPillDemo } from "@/components/showcase/notification-pill";
import { RollingCounterDemo } from "@/components/ui/rolling-counter";

const previewColumns = [
  [
    { slug: "motion-button", title: "Motion Button", demo: <MotionButtonDemo initial="morph" /> },
    { slug: "notification-pill", title: "Notification Pill", demo: <NotificationPillDemo /> },
    { slug: "rolling-counter", title: "Rolling Counter", demo: <RollingCounterDemo bare /> },
    { slug: "floating-input", title: "Floating Input", demo: <FloatingInputDemo />, blurred: true },
  ],
  [
    { slug: "flip-calendar", title: "Flip Calendar", demo: <FlipCalendarDemo /> },
    { slug: "motion-switch", title: "Motion Switch", demo: <MotionSwitchDemo /> },
    { slug: "range-selector", title: "Range Selector", demo: <RangeSelectorDemo />, blurred: true },
  ],
];

export default function Explore() {
  return (
    <section id="components" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12">
      <h2 className="mb-6 font-serif text-3xl tracking-tight sm:text-4xl">Components you can feel</h2>
      <div className="relative">
        <div className="grid items-start gap-4 sm:grid-cols-2">
          {previewColumns.map((column) => (
            <div key={column[0].slug} className="grid min-w-0 content-start gap-4">
              {column.map(({ slug, title, demo, blurred }) => (
                <article key={slug} inert={blurred} className={`flat-card min-w-0 rounded-2xl p-3 ${blurred ? "max-h-44 overflow-hidden select-none [mask-image:linear-gradient(to_bottom,black_12%,#000b_42%,#0003_68%,transparent_92%)]" : ""}`}>
                  <div className="flat-well grid min-h-36 place-items-center rounded-xl px-3 py-5">{demo}</div>
                  <Link href={`/components/${slug}`} className="mt-3 inline-block text-sm font-medium hover:underline">{title}</Link>
                </article>
              ))}
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 backdrop-blur-md [mask-image:linear-gradient(to_bottom,transparent,black_45%,transparent_95%)]" />
        <div className="absolute inset-x-0 bottom-4 flex justify-center pointer-events-none">
          <Link href="/components" className="pointer-events-auto bevel-btn rounded-full px-5 py-2.5 text-sm font-medium">Explore more <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
}
