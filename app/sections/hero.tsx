import { Fragment } from "react";
import Link from "next/link";
import FigmaFrame from "@/components/ui/figma-frame";
import McpMetal from "@/components/ui/mcp-metal";

/* ------------------------------------------------------------------ */
/* Isometric cube                                                      */
/* ------------------------------------------------------------------ */

type CubeIcon = "grid" | "chart" | "terminal" | "spark" | "cursor" | "type";

// 24×24 stroke icons, projected onto the cube's right face.
const cubeIcons: Record<CubeIcon, React.ReactNode> = {
  grid: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="3.75" fill="currentColor" />
    </>
  ),
  chart: (
    <>
      <path d="M3 21h18" />
      <rect x="5" y="12" width="3.5" height="9" rx="0.75" />
      <rect x="10.25" y="6" width="3.5" height="15" rx="0.75" fill="currentColor" />
      <rect x="15.5" y="9" width="3.5" height="12" rx="0.75" />
    </>
  ),
  terminal: (
    <>
      <rect x="2.5" y="4" width="19" height="16" rx="2.5" />
      <path d="M7 10l3 2.5L7 15" />
      <path d="M12.5 15.5H17" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z" fill="currentColor" />
      <path d="M19 16.5c.25 1.6.9 2.25 2.5 2.5-1.6.25-2.25.9-2.5 2.5-.25-1.6-.9-2.25-2.5-2.5 1.6-.25 2.25-.9 2.5-2.5z" />
    </>
  ),
  cursor: (
    <>
      <path d="M5 3.5l13 6.2-5.6 1.7L10 17z" fill="currentColor" />
      <path d="M13 12.5l5 5" />
    </>
  ),
  type: (
    <>
      <rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="currentColor" />
      <path d="M7.5 8h9M12 8v9" className="stroke-white dark:stroke-zinc-950" />
    </>
  ),
};

function IsoCube({ icon, id }: { icon: CubeIcon; id: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 72"
      fill="none"
      className="h-full w-full overflow-visible text-zinc-800 drop-shadow-[0_10px_14px_rgba(0,0,0,0.08)] dark:text-zinc-200 dark:drop-shadow-[0_10px_14px_rgba(0,0,0,0.5)]"
    >
      <defs>
        <pattern
          id={`hatch-${id}`}
          width="3.2"
          height="3.2"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-30)"
        >
          <path d="M0 0v3.2" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.35" />
        </pattern>
      </defs>
      <g strokeWidth="1.1" strokeLinejoin="round" stroke="currentColor">
        {/* top */}
        <path d="M32 4L60 20L32 36L4 20Z" className="fill-white dark:fill-zinc-900" />
        {/* left (hatched) */}
        <path d="M4 20L32 36V68L4 52Z" className="fill-zinc-50 dark:fill-zinc-950" />
        <path d="M4 20L32 36V68L4 52Z" fill={`url(#hatch-${id})`} />
        {/* right */}
        <path d="M32 36L60 20V52L32 68Z" className="fill-white dark:fill-zinc-900" />
      </g>
      {/* hidden-edge hint */}
      <path
        d="M32 4V36"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="0.8"
        strokeDasharray="1.6 1.8"
      />
      {/* icon on the right face */}
      <g
        transform="matrix(0.8167 -0.4667 0 0.9333 36.2 38.4)"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {cubeIcons[icon]}
      </g>
    </svg>
  );
}

const cubes: {
  icon: CubeIcon;
  className: string;
  delay: string;
}[] = [
  { icon: "type", className: "left-[16%] top-[11%] hidden w-14 sm:block lg:w-16 -rotate-6", delay: "0s" },
  { icon: "chart", className: "right-[16%] top-[14%] hidden w-14 sm:block lg:w-16 rotate-3", delay: "-1.4s" },
  { icon: "grid", className: "left-[7%] top-[58%] hidden w-14 sm:block lg:w-16", delay: "-2.6s" },
  { icon: "spark", className: "right-[6%] top-[26%] hidden w-14 sm:block lg:w-16 -rotate-3", delay: "-0.8s" },
  { icon: "cursor", className: "left-[19%] bottom-[8%] hidden w-14 sm:block lg:w-16 rotate-6", delay: "-3.2s" },
  { icon: "terminal", className: "right-[17%] bottom-[10%] hidden w-14 sm:block lg:w-16", delay: "-2s" },
];

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

const headlineWords: { text: string; accent?: boolean; breakBefore?: boolean }[] = [
  { text: "Compose" },
  { text: "interfaces" },
  { text: "with", breakBefore: true },
  { text: "uncommon", accent: true },
  { text: "taste" },
];

function SelectionHandle({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`hero-handle absolute h-[7px] w-[7px] border border-[#0d99ff] bg-white dark:bg-zinc-950 ${className}`}
    />
  );
}

export default function Hero() {
  return (
    <section id="hero" className="w-full px-4 pt-10 pb-12 sm:px-0 sm:pt-14 sm:pb-16">
      <div className="mx-auto max-w-4xl px-0 sm:px-4">
        <div className="relative isolate">
          {/* background guides: fade into the page, no frame */}
          <div aria-hidden="true" className="hero-bg-fade pointer-events-none absolute inset-0 -z-10">
            <div className="hero-rail absolute inset-y-0 left-0 hidden w-9 sm:block" />
            <div className="hero-rail absolute inset-y-0 right-0 hidden w-9 sm:block" />
            <div className="absolute inset-y-0 left-9 hidden w-px bg-zinc-200 sm:block dark:bg-zinc-800" />
            <div className="absolute inset-y-0 right-9 hidden w-px bg-zinc-200 sm:block dark:bg-zinc-800" />
            <div className="absolute top-[-62%] left-1/2 aspect-square w-[118%] -translate-x-1/2 rounded-full border border-zinc-300/60 sm:w-[86%] dark:border-zinc-700/50" />
            <div className="absolute top-[-30%] left-1/2 aspect-square w-[80%] -translate-x-1/2 rounded-full border border-dashed border-zinc-300/50 sm:w-[58%] dark:border-zinc-700/40" />
          </div>

          {/* floating cubes */}
          {cubes.map((cube, i) => (
            <div
              key={cube.icon}
              aria-hidden="true"
              className={`pointer-events-none absolute ${cube.className}`}
            >
              <div
                className="hero-cube-in"
                style={
                  {
                    animationDelay: `${0.55 + i * 0.09}s`,
                    "--from-x": cube.className.includes("left-") ? "36px" : "-36px",
                    "--from-y": i < 2 ? "28px" : i > 3 ? "-28px" : "0px",
                  } as React.CSSProperties
                }
              >
                <div
                  className="hero-cube"
                  style={{ animationDelay: cube.delay, animationDuration: `${5.5 + (i % 3) * 0.9}s` }}
                >
                  <IsoCube icon={cube.icon} id={`c${i}`} />
                </div>
              </div>
            </div>
          ))}

          {/* content */}
          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-5 pt-14 pb-14 text-center sm:px-8 sm:pt-20 sm:pb-20">
            <Link
              href="/docs#mcp"
              style={{ animationDelay: "0.05s" }}
              className="hero-fade-up group bevel-btn relative mb-7 inline-flex items-center gap-2 rounded-full py-1 pr-2.5 pl-1 text-[11.5px] font-medium text-zinc-700 dark:text-zinc-300"
            >
              <span aria-hidden="true" className="mcp-pill-rim" />
              <span className="relative isolate inline-flex shrink-0 items-center gap-1 overflow-hidden rounded-full bg-linear-to-b from-zinc-700 to-zinc-950 px-2 py-0.5 font-mono text-[10px] text-white ring-1 ring-white/20 ring-inset">
                <McpMetal />
                <svg aria-hidden="true" viewBox="0 0 24 24" className="relative size-3 fill-current">
                  <path d="M15.688 2.343a2.588 2.588 0 0 0-3.61 0l-9.626 9.44a.863.863 0 0 1-1.203 0 .823.823 0 0 1 0-1.18l9.626-9.44a4.313 4.313 0 0 1 6.016 0 4.116 4.116 0 0 1 1.204 3.54 4.3 4.3 0 0 1 3.609 1.18l.05.05a4.115 4.115 0 0 1 0 5.9l-8.706 8.537a.274.274 0 0 0 0 .393l1.788 1.754a.823.823 0 0 1 0 1.18.863.863 0 0 1-1.203 0l-1.788-1.753a1.92 1.92 0 0 1 0-2.754l8.706-8.538a2.47 2.47 0 0 0 0-3.54l-.05-.049a2.588 2.588 0 0 0-3.607-.003l-7.172 7.034-.002.002-.098.097a.863.863 0 0 1-1.204 0 .823.823 0 0 1 0-1.18l7.273-7.133a2.47 2.47 0 0 0-.003-3.537z" />
                </svg>
                <span className="relative">MCP</span>
              </span>
              <span>Your agent can compose<span className="hidden sm:inline"> with ComposeUI</span> now</span>
              <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3 text-zinc-400 transition-transform duration-200 group-hover:translate-x-0.5">
                <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>

            <div className="relative px-3 py-1.5 sm:px-5 sm:py-2">
              {/* figma-style selection box */}
              <span aria-hidden="true" className="hero-select pointer-events-none absolute inset-0 border border-[#0d99ff]/80" />
              <SelectionHandle className="-top-[3.5px] -left-[3.5px]" />
              <SelectionHandle className="-top-[3.5px] -right-[3.5px]" />
              <SelectionHandle className="-bottom-[3.5px] -left-[3.5px]" />
              <SelectionHandle className="-right-[3.5px] -bottom-[3.5px]" />

              {/* redline guides: from the selection box out to the rails */}
              <div aria-hidden="true" className="hero-guide hero-guide-left pointer-events-none absolute top-1/2 right-full hidden h-px w-[max(0px,calc((min(100vw,896px)-32px)/2-50%-36px))] sm:block">
                <span className="absolute inset-0 bg-[#f2555a]/60" />
                <span className="absolute top-1/2 left-0 h-2 w-px -translate-y-1/2 bg-[#f2555a]" />
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[3px] bg-[#f2555a] px-1 py-[1.5px] font-mono text-[9px] leading-none font-medium whitespace-nowrap text-white">
                  672 px
                </span>
              </div>
              <div aria-hidden="true" className="hero-guide hero-guide-right pointer-events-none absolute top-1/2 left-full hidden h-px w-[max(0px,calc((min(100vw,896px)-32px)/2-50%-36px))] sm:block">
                <span className="absolute inset-0 bg-[#f2555a]/60" />
                <span className="absolute top-1/2 right-0 h-2 w-px -translate-y-1/2 bg-[#f2555a]" />
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[3px] bg-[#f2555a] px-1 py-[1.5px] font-mono text-[9px] leading-none font-medium whitespace-nowrap text-white">
                  max-w-2xl
                </span>
              </div>

              <h1 className="font-serif text-[34px] leading-[1.04] min-[400px]:text-[40px] tracking-[-0.02em] text-zinc-950 sm:text-[60px] lg:text-[66px] dark:text-zinc-50">
                <span className="sr-only">Compose interfaces with uncommon taste</span>
                <span aria-hidden="true">
                  {headlineWords.map((w, i) => (
                    <Fragment key={w.text}>
                      {w.breakBefore && <br />}
                      {i > 0 && !w.breakBefore && " "}
                      <span className="hero-word inline-block" style={{ animationDelay: `${0.18 + i * 0.08}s` }}>
                        {w.accent ? <em className="hero-accent pr-1">{w.text}</em> : w.text}
                      </span>
                    </Fragment>
                  ))}
                </span>
              </h1>
            </div>

            <p style={{ animationDelay: "0.6s" }} className="hero-fade-up mt-6 max-w-lg text-[14.5px] leading-relaxed text-zinc-600 sm:text-[15.5px] dark:text-zinc-400">
              Sculpted React components, charts and blocks. Paste them in yourself,
              or let Claude Code, Codex and friends pull them over MCP.
            </p>

            <div style={{ animationDelay: "0.72s" }} className="hero-fade-up mt-8 flex flex-wrap items-center justify-center gap-2.5">
              <Link
                href="/components"
                className="bevel-btn-primary group relative inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] px-4 py-2 text-xs font-medium"
              >
                <FigmaFrame radiusLabel="R 10" showDimensions />
                <span>Browse components</span>
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3 w-3 transition-transform duration-200 ease-out group-hover:translate-x-0.5">
                  <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>

              <Link
                href="/docs"
                className="bevel-btn group relative inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-xs font-medium text-zinc-800 dark:text-zinc-100"
              >
                <FigmaFrame radiusLabel="R 10" showDimensions />
                <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400">
                  <path d="M5.5 2.5v3M10.5 2.5v3M4 5.5h8v2.5a4 4 0 01-8 0V5.5zM8 12v1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Connect your agent</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
