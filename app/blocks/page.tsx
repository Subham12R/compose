import type { Metadata } from "next";
import BlocksDirectory from "@/components/ui/blocks-directory";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Blocks",
  description:
    "Ready-to-ship two-tier application shells, AI chat workspaces, auth flows, telemetry panels, and marketing blocks built on ComposeUI primitives.",
  path: "/blocks",
  keywords: ["application shell", "workspace sidebar", "dashboard blocks", "React UI blocks"],
});

export default function BlocksPage() {
  return <BlocksDirectory />;
}
