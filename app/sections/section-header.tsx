import Link from "next/link";
import FigmaFrame from "@/components/ui/figma-frame";

interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  href?: string;
  cta?: string;
  count?: string;
  /** Extra controls (e.g. filter tabs) shown under the header row. */
  children?: React.ReactNode;
}

export default function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  href,
  cta = "Explore more",
  count,
  children,
}: SectionHeaderProps) {
  return (
    <header className="mb-6">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
          {index}
        </span>
        <span className="h-px w-6 bg-zinc-300 dark:bg-zinc-700" />
        <span className="font-mono text-[11px] tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
          {eyebrow}
        </span>
        {count && (
          <span className="bevel-pill rounded-full px-2 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
            {count}
          </span>
        )}
      </div>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-lg">
          <h2 className="font-serif text-[30px] leading-[1.05] tracking-[-0.01em] text-zinc-950 sm:text-[36px] dark:text-zinc-50">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {description}
          </p>
        </div>

        {href && <Link
          href={href}
          className="bevel-btn group relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-[10px] px-3.5 py-2 text-xs font-medium text-zinc-800 sm:self-auto dark:text-zinc-100"
        >
          <FigmaFrame radiusLabel="R 10" showDimensions />
          <span>{cta}</span>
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
        </Link>}
      </div>

      {children && <div className="mt-5">{children}</div>}
    </header>
  );
}
