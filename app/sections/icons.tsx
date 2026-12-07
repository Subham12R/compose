import { IconExplorer } from "@/components/showcase/icon-explorer";
import { ICON_NAMES } from "@/components/ui/compose-icons";
import { BRAND_NAMES } from "@/components/ui/brand-icons";
import SectionHeader from "./section-header";

export default function Icons() {
  return (
    <section id="icons" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-12">
      <SectionHeader
        index="05"
        eyebrow="Icons"
        count={`${ICON_NAMES.length + BRAND_NAMES.length} icons`}
        title="Icons on one grid"
        description={`${ICON_NAMES.length} animated icons in outline, filled, two-tone solid, duotone, and hand-crayon styles on a 24px grid plus ${BRAND_NAMES.length} brand marks. Click one to copy it.`}
        href="/icons"
        cta="All icons"
      />
      <IconExplorer limit={36} />
    </section>
  );
}
