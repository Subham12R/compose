import type { Metadata } from "next";
import Link from "next/link";
import { IconExplorer } from "@/components/showcase/icon-explorer";
import { IconsInstallCard } from "@/components/showcase/icons-install-card";
import { ICON_NAMES } from "@/components/ui/compose-icons";
import { BRAND_NAMES } from "@/components/ui/brand-icons";
import { ArrowRightIcon } from "@/components/ui/icons";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Icons",
  description:
    "Hairline React icons on a 24px grid and brand marks with size, stroke and colour props. Click any icon to copy its JSX.",
  path: "/icons",
  keywords: ["React icons", "SVG icons", "brand icons", "icon library"],
});

export default function IconsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-12 pb-20 sm:pt-16">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="bevel-pill rounded-full px-2.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:text-zinc-300">
              {ICON_NAMES.length} icons · {BRAND_NAMES.length} brands
            </span>
            <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">5 styles · 24px grid · currentColor</span>
          </div>
          <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] text-zinc-950 sm:text-[34px] dark:text-zinc-50">
            Icons
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Animated icons in five styles — outline, filled, two-tone solid, duotone, and hand-drawn crayon — plus brand
            marks. Search, tune the controls, then click any icon to copy its JSX.
          </p>
        </div>

        <Link
          href="/components"
          className="bevel-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-zinc-800 dark:text-zinc-100"
        >
          <span>All components</span>
          <ArrowRightIcon className="h-3 w-3" />
        </Link>
      </header>

      <div className="mt-8">
        <IconExplorer />
      </div>

      <IconsInstallCard />
    </div>
  );
}
