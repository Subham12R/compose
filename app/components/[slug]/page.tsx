import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ComponentWorkbench from "@/components/ui/component-workbench";
import {
  COMPONENTS_CATALOG,
  getAdjacentComponents,
  getComponentBySlug,
  getRelatedComponents,
} from "@/lib/components-catalog";
import { buildPageMetadata } from "@/lib/seo";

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
      title: "Component Not Found",
    };
  }
  return buildPageMetadata({
    title: item.name,
    description: item.description,
    path: `/components/${item.slug}`,
    keywords: [
      item.name,
      item.slug,
      item.category,
      item.subCategory,
      `npx compose-ui-cli add ${item.cliSlug}`,
    ],
  });
}

function ComponentDetailFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading component workbench"
      className="mx-auto max-w-4xl px-4 pt-6 pb-20 sm:pt-10"
    >
      <div className="flat-card rounded-[16px]">
        <div className="flex flex-col overflow-hidden rounded-[16px] md:flex-row">
          <div className="flat-well flex min-h-[380px] flex-1 items-center justify-center p-4 sm:min-h-[430px]">
            <div className="motion-shimmer-bar h-16 w-44 rounded-[10px]" />
          </div>
          <div className="flex w-full shrink-0 flex-col justify-between border-t border-black/[0.06] bg-zinc-50/75 p-3.5 md:w-[224px] md:border-t-0 md:border-l dark:border-white/[0.08] dark:bg-zinc-900/65">
            <div className="space-y-3">
              <div className="motion-shimmer-bar h-5 w-28 rounded-md" />
              <div className="motion-shimmer-bar h-10 w-full rounded-[10px]" />
              <div className="motion-shimmer-bar h-10 w-full rounded-[10px]" />
              <div className="motion-shimmer-bar h-10 w-full rounded-[10px]" />
              <div className="motion-shimmer-bar h-14 w-full rounded-[10px]" />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <div className="motion-shimmer-bar h-8 rounded-full" />
              <div className="motion-shimmer-bar h-8 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 space-y-3">
        <div className="motion-shimmer-bar h-7 w-48 rounded-lg" />
        <div className="motion-shimmer-bar h-4 w-80 rounded-md" />
      </div>
    </div>
  );
}

async function ComponentDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getComponentBySlug(slug);
  if (!item) {
    notFound();
  }

  const record = JSON.parse(await readFile(path.join(process.cwd(), "public/r", item.slug + ".json"), "utf8"));
  const related = getRelatedComponents(item);
  const { previous, next } = getAdjacentComponents(item.slug);

  return (
    <ComponentWorkbench
      item={{ ...item, sourceCode: record.files[0].content, usageCode: record.usageCode }}
      related={related}
      previous={previous}
      next={next}
    />
  );
}

export default function ComponentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ComponentDetailFallback />}>
      <ComponentDetailContent params={params} />
    </Suspense>
  );
}
