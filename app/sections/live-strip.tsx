import { COMPONENTS_CATALOG } from "@/lib/components-catalog";
import HeroSearch from "@/components/ui/hero-search";
import LiveTicker from "@/components/ui/live-ticker";

const RECENTLY_ADDED = [
  { slug: "icons", name: "5-Style Icons", href: "/icons" },
  { slug: "wallet", name: "Wallet" },
  { slug: "live-orb", name: "Live Orb" },
  { slug: "book-3d", name: "3D Book" },
  { slug: "notification-pill", name: "Notification Pill" },
  { slug: "music-player", name: "Music Player" },
  { slug: "event-calendar", name: "Event Calendar" },
  { slug: "data-table", name: "Data Table" },
] as const;

/** Row under the hero: "Recently added" ticker on the left, component search on the right. */
export default function LiveStrip() {
  const searchItems = COMPONENTS_CATALOG.map((item) => ({
    slug: item.slug,
    name: item.name,
    group: item.subCategory,
  }));

  return (
    <section aria-label="Latest components and search" className="relative z-20 w-full px-4 sm:px-0">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 pb-6 sm:flex-row sm:justify-between sm:gap-10 sm:px-4 sm:pb-10">
        <LiveTicker latest={RECENTLY_ADDED} />
        <HeroSearch items={searchItems} />
      </div>
    </section>
  );
}
