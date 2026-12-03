import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ComponentWorkbench from "@/components/ui/component-workbench";
import {
  COMPONENTS_CATALOG,
  getAdjacentComponents,
  getComponentBySlug,
  getRelatedComponents,
} from "@/lib/components-catalog";

export function generateStaticParams() {
  return COMPONENTS_CATALOG.map((item) => ({
    slug: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getComponentBySlug(slug);
  if (!item) {
    return {
      title: "Component Not Found — ComposeUI",
    };
  }
  return {
    title: `${item.name} — ComposeUI`,
    description: item.description,
  };
}

export default async function ComponentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getComponentBySlug(slug);
  if (!item) {
    notFound();
  }

  const related = getRelatedComponents(item);
  const { previous, next } = getAdjacentComponents(item.slug);

  return (
    <ComponentWorkbench
      item={item}
      related={related}
      previous={previous}
      next={next}
    />
  );
}
