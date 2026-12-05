import type { Metadata } from "next";
import ComponentsDirectory from "@/components/ui/components-directory";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Components",
  description:
    "Browse 127+ animated React components, macOS genie primitives, AI-native streaming citations, and sculpted charts crafted with tactile concentric bevels.",
  path: "/components",
  keywords: ["React primitives", "motion components", "AI citations UI", "genie effect"],
});

export default function ComponentsPage() {
  return <ComponentsDirectory />;
}
