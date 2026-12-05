import { COMPONENTS_CATALOG } from "@/lib/components-catalog";
import HeroSearch from "@/components/ui/hero-search";
import LiveTicker from "@/components/ui/live-ticker";
import LiveViewers from "@/components/ui/live-viewers";

/** Row under the hero: "Recently added" ticker and live viewer count on the left, component search on the right. */
export default function LiveStrip() {
  const latest = COMPONENTS_CATALOG.filter((item) => item.isNew)
    .slice(-6)
    .reverse()
    .map((item) => ({ slug: item.slug, name: item.name }));
  const searchItems = COMPONENTS_CATALOG.map((item) => ({
    slug: item.slug,
    name: item.name,
    group: item.subCategory,
  }));

  return (
    <section aria-label="Latest components and search" className="relative z-20 w-full px-4 sm:px-0">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 pb-6 sm:flex-row sm:justify-between sm:gap-10 sm:px-4 sm:pb-10">
        <div className="flex min-w-0 flex-col items-center gap-1.5 sm:items-start">
          <LiveTicker latest={latest} />
          <LiveViewers />
        </div>
        <HeroSearch items={searchItems} />
      </div>
    </section>
  );
}
