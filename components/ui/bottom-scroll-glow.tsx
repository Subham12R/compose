"use client";

const REVERSE_CURVE_MASK = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cdefs%3E%3Cfilter id='b' x='-20%25' y='-20%25' width='140%25' height='140%25'%3E%3CfeGaussianBlur stdDeviation='8'/%3E%3C/filter%3E%3ClinearGradient id='g' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0%25' stop-color='white' stop-opacity='0'/%3E%3Cstop offset='34%25' stop-color='white' stop-opacity='0.28'/%3E%3Cstop offset='72%25' stop-color='white' stop-opacity='0.82'/%3E%3Cstop offset='100%25' stop-color='white' stop-opacity='1'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath d='M-12 24 Q50 86 112 24 L112 118 L-12 118 Z' fill='url(%23g)' filter='url(%23b)'/%3E%3C/svg%3E")`;

const EMBERS = [
  { left: "44%", delay: "0s", dur: "3.1s" },
  { left: "48%", delay: "0.9s", dur: "3.8s" },
  { left: "51%", delay: "1.6s", dur: "2.9s" },
  { left: "55%", delay: "0.4s", dur: "3.5s" },
] as const;

export default function BottomScrollGlow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-32 overflow-hidden select-none"
      style={{
        maskImage:
          "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.68) 32%, rgba(0,0,0,0.18) 68%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.68) 32%, rgba(0,0,0,0.18) 68%, transparent 100%)",
      }}
    >
      {/* Feathered reverse concave horizon mask across full bottom width */}
      <div
        className="relative h-full w-full"
        style={{
          maskImage: REVERSE_CURVE_MASK,
          WebkitMaskImage: REVERSE_CURVE_MASK,
          maskSize: "100% 100%",
          WebkitMaskSize: "100% 100%",
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
        }}
      >
        {/* Seamless warm ambient horizon along bottom edges */}
        <div
          className="absolute inset-0 opacity-60 dark:opacity-95"
          style={{
            background:
              "radial-gradient(90% 95% at 50% 115%, rgba(249, 115, 22, 0.14) 0%, rgba(251, 146, 60, 0.06) 46%, transparent 78%)",
          }}
        />

        {/* Animated small hearth fire core beneath the reverse curve */}
        <div
          className="fire-glow-main absolute -bottom-10 left-1/2 h-28 w-[440px] max-w-[92vw] rounded-full blur-2xl sm:w-[560px]"
          style={{
            background:
              "radial-gradient(closest-side, rgba(251, 191, 36, 0.38) 0%, rgba(249, 115, 22, 0.3) 44%, rgba(234, 88, 12, 0.12) 74%, transparent 100%)",
          }}
        />

        {/* Left & right swaying warm flame plumes */}
        <div
          className="fire-glow-lick-a absolute -bottom-8 left-1/2 h-24 w-[280px] rounded-full blur-xl"
          style={{
            background:
              "radial-gradient(closest-side, rgba(253, 186, 116, 0.32) 0%, rgba(249, 115, 22, 0.2) 55%, transparent 100%)",
          }}
        />
        <div
          className="fire-glow-lick-b absolute -bottom-8 left-1/2 h-24 w-[280px] rounded-full blur-xl"
          style={{
            background:
              "radial-gradient(closest-side, rgba(251, 146, 60, 0.32) 0%, rgba(220, 38, 38, 0.15) 58%, transparent 100%)",
          }}
        />

        {/* Drifting fractal noise heat grain smoothly dissolved at its own perimeter */}
        <div
          className="fire-noise-rise absolute inset-0 opacity-40 dark:opacity-60"
          style={{
            backgroundImage: "var(--bevel-noise)",
            backgroundSize: "96px 96px",
            maskImage:
              "radial-gradient(85% 95% at 50% 108%, black 0%, rgba(0,0,0,0.45) 45%, transparent 80%)",
            WebkitMaskImage:
              "radial-gradient(85% 95% at 50% 108%, black 0%, rgba(0,0,0,0.45) 45%, transparent 80%)",
          }}
        />

        {/* Soft rising ember specks */}
        {EMBERS.map((ember) => (
          <span
            key={ember.left}
            className="fire-ember-dot absolute bottom-2 h-1 w-1 rounded-full bg-amber-400/75 shadow-[0_0_6px_rgba(251,146,60,0.75)] dark:bg-amber-300/80"
            style={{
              left: ember.left,
              animationDelay: ember.delay,
              animationDuration: ember.dur,
            }}
          />
        ))}
      </div>
    </div>
  );
}
