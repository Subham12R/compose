import Link from "next/link";
import CopyButton from "@/components/ui/copy-button";
import FigmaFrame from "@/components/ui/figma-frame";

const navItems = [
  {
    index: "01",
    title: "Components",
    description: "Interactive UI primitives",
    href: "/components",
  },
  {
    index: "02",
    title: "Blocks",
    description: "Composable page sections",
    href: "/blocks",
  },
  {
    index: "03",
    title: "Documentation",
    description: "Setup & usage guides",
    href: "/docs",
  },
] as const;

const capabilities = [
  "Tailwind v4",
  "Copy & Paste",
  "Light & Dark",
  "Accessible",
] as const;

export default function Hero() {
  return (
    <section
      id="hero"
      className="w-full px-4 pt-16 pb-14 sm:px-0 sm:pt-20 sm:pb-16"
    >
      <div className="mx-auto max-w-4xl px-0 sm:px-4">
        <div>
          <h1 className="text-[28px] leading-[1.14] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[36px] lg:text-[40px] dark:text-zinc-50">
            <span className="hero-accent">The modern era of sophisticated components.</span>
          </h1>
          <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-[15.5px] dark:text-zinc-400">
            The design taste that feels professional and premium.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <Link
              href="/components"
              className="bevel-btn-primary group relative inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] px-4 py-2 text-xs font-medium"
            >
              <FigmaFrame radiusLabel="R 10" showDimensions />
              <span>Explore Components</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3 w-3 transition-transform duration-200 ease-out group-hover:translate-x-0.5"
              >
                <path
                  d="M6 3.5L10.5 8L6 12.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>

            <Link
              href="/docs"
              className="bevel-btn group relative inline-flex cursor-pointer items-center rounded-[10px] px-3.5 py-2 text-xs font-medium text-zinc-800 dark:text-zinc-100"
            >
              <FigmaFrame radiusLabel="R 10" showDimensions />
              <span>Documentation</span>
            </Link>

            <CopyButton text="npx compose-ui-cli init" showFigmaFrame />
          </div>
        </div>

        <nav
          aria-label="Page sections"
          className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="bevel-frame-outer bevel-frame-interactive group relative block cursor-pointer rounded-[12px] p-1"
            >
              <FigmaFrame radiusLabel="R 12" showDimensions />
              <div className="bevel-frame-inner flex h-full flex-col justify-between rounded-[8px] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="bevel-well inline-flex h-6 w-7 items-center justify-center rounded-md font-mono text-[11px] font-medium text-zinc-600 transition-colors duration-200 group-hover:text-zinc-950 dark:text-zinc-400 dark:group-hover:text-zinc-100">
                    {item.index}
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    className="h-3.5 w-3.5 text-zinc-400 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-zinc-950 dark:text-zinc-500 dark:group-hover:text-zinc-100"
                  >
                    <path
                      d="M6 3.5L10.5 8L6 12.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div className="mt-4">
                  <h2 className="text-[13px] font-medium tracking-tight text-zinc-950 transition-colors duration-200 dark:text-zinc-50">
                    {item.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-500 transition-colors duration-200 group-hover:text-zinc-700 dark:text-zinc-400 dark:group-hover:text-zinc-300">
                    {item.description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </nav>

        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
          {capabilities.map((label, idx) => (
            <span key={label} className="inline-flex items-center gap-3">
              {idx > 0 && (
                <span
                  aria-hidden="true"
                  className="h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-700"
                />
              )}
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
