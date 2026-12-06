"use client";

import type { Testimonial, TestimonialPlatform } from "@/lib/testimonials";
import { BrandIcon } from "@/components/ui/brand-icons";
import { Icon } from "@/components/ui/compose-icons";

const CARD_W = 320;
const GAP = 20;
const STEP = CARD_W + GAP;

/** Brand-coloured icon chips. */
const PLATFORM_CHIP: Record<TestimonialPlatform, string> = {
  x: "bg-black text-white ring-white/10 dark:bg-white dark:text-black dark:ring-black/10",
  linkedin: "bg-[#0A66C2] text-white ring-white/15",
  github: "bg-[#24292f] text-white ring-white/10 dark:bg-[#f0f6fc] dark:text-[#24292f]",
  website: "bg-gradient-to-b from-sky-400 to-indigo-500 text-white ring-white/20",
};

const PLATFORM_LABEL: Record<TestimonialPlatform, string> = {
  x: "X",
  linkedin: "LinkedIn",
  github: "GitHub",
  website: "Website",
};

function PlatformIcon({ platform }: { platform: TestimonialPlatform }) {
  const cls = "h-3.5 w-3.5";
  switch (platform) {
    case "x":
      return (
        <BrandIcon name="x" title="" className={cls} />
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden="true">
          <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
        </svg>
      );
    case "github":
      return (
        <BrandIcon name="github" title="" className={cls} />
      );
    default:
      return (
        <Icon name="globe" size="1em" strokeWidth={2} animate={false} className={cls} />
      );
  }
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function Card({ t, hidden }: { t: Testimonial; hidden?: boolean }) {
  return (
    <figure
      aria-hidden={hidden || undefined}
      className="flat-card shrink-0 rounded-[20px]"
      style={{ width: CARD_W }}
    >
      <div className="flex h-full min-h-[176px] flex-col justify-between px-5 pt-5 pb-4">
        <blockquote className="text-[14px] leading-[1.65] text-zinc-700 dark:text-zinc-300">
          <span aria-hidden="true" className="-mb-1 block h-6 font-serif text-[44px] leading-[0.9] text-zinc-300 dark:text-zinc-600">
            “
          </span>
          {t.quote}
        </blockquote>
        <figcaption className="mt-5 flex items-center justify-between gap-3 pt-1">
          <span className="flex min-w-0 items-center gap-2">
            <span className="bevel-btn flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
              {t.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={t.avatar} alt="" className="h-full w-full object-cover" loading="lazy" />
              ) : (
                initials(t.name)
              )}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[13px] font-medium text-zinc-900 dark:text-zinc-100">
                {t.name}
              </span>
              {t.role && (
                <span className="block truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                  {t.role}
                </span>
              )}
            </span>
          </span>
          <a
            href={t.href}
            target="_blank"
            rel="noreferrer"
            tabIndex={hidden ? -1 : undefined}
            aria-label={`${t.name} on ${PLATFORM_LABEL[t.platform]}`}
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full shadow-[0_2px_6px_-2px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-inset transition-transform duration-200 hover:scale-110 ${PLATFORM_CHIP[t.platform]}`}
          >
            <PlatformIcon platform={t.platform} />
          </a>
        </figcaption>
      </div>
    </figure>
  );
}

const MARQUEE_CSS = `
@keyframes testi-flow-left { from { transform: translate3d(0,0,0); } to { transform: translate3d(-50%,0,0); } }
@keyframes testi-flow-right { from { transform: translate3d(-50%,0,0); } to { transform: translate3d(0,0,0); } }
.testi-track { animation: var(--testi-anim) var(--testi-duration) linear infinite; will-change: transform; }
.testi-marquee:hover .testi-track, .testi-marquee:focus-within .testi-track { animation-play-state: paused; }
.testi-in { animation: testi-in 700ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes testi-in { from { opacity: 0; filter: blur(8px); transform: translate3d(0, 14px, 0); } to { opacity: 1; filter: blur(0); transform: none; } }
@media (prefers-reduced-motion: reduce) {
  .testi-track, .testi-in { animation: none; }
}
`;

/** One continuously flowing row. direction 1 = flows left, -1 = flows right. */
function Row({
  items,
  direction,
  pxPerSecond = 32,
}: {
  items: readonly Testimonial[];
  direction: 1 | -1;
  pxPerSecond?: number;
}) {
  // Repeat short lists so one copy is wider than the viewport (no gap at the loop seam).
  const base: Testimonial[] = [];
  while (base.length === 0 || base.length * STEP < 1400) base.push(...items);
  const n = base.length;
  const duration = Math.round((n * STEP) / pxPerSecond);
  return (
    <div
      className="testi-track flex w-max"
      style={
        {
          gap: GAP,
          paddingRight: GAP,
          "--testi-anim": direction === 1 ? "testi-flow-left" : "testi-flow-right",
          "--testi-duration": `${duration}s`,
        } as React.CSSProperties
      }
    >
      {[...base, ...base].map((t, i) => (
        <Card key={i} t={t} hidden={i >= items.length} />
      ))}
    </div>
  );
}

export default function TestimonialsMarquee({ items }: { items: readonly Testimonial[] }) {
  const rowA = items.filter((_, i) => i % 2 === 0);
  const rowB = items.filter((_, i) => i % 2 === 1);

  const edge =
    "pointer-events-none absolute inset-y-0 z-10 w-16 backdrop-blur-[6px] sm:w-28";

  return (
    <div
      className="testi-marquee testi-in relative overflow-hidden py-3"
      style={{
        maskImage: "linear-gradient(to right, transparent, black 9%, black 91%, transparent)",
        WebkitMaskImage: "linear-gradient(to right, transparent, black 9%, black 91%, transparent)",
      }}
    >
      <style href="testimonials-marquee" precedence="default">
        {MARQUEE_CSS}
      </style>
      {/* Blurred edges: a backdrop blur that fades in toward each side. */}
      <span
        aria-hidden="true"
        className={`${edge} left-0`}
        style={{
          maskImage: "linear-gradient(to right, black, transparent)",
          WebkitMaskImage: "linear-gradient(to right, black, transparent)",
        }}
      />
      <span
        aria-hidden="true"
        className={`${edge} right-0`}
        style={{
          maskImage: "linear-gradient(to left, black, transparent)",
          WebkitMaskImage: "linear-gradient(to left, black, transparent)",
        }}
      />
      <div className="flex flex-col" style={{ gap: GAP }}>
        <Row items={rowA} direction={1} />
        <div style={{ marginLeft: -STEP / 2 }}>
          <Row items={rowB} direction={-1} pxPerSecond={28} />
        </div>
      </div>
    </div>
  );
}
