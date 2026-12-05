import type { Metadata } from "next";
import DocsContent from "@/components/ui/docs-content";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Documentation",
  description:
    "CLI installation, MCP server setup, concentric bevel geometry rules, and CSS token reference for ComposeUI.",
  path: "/docs",
  keywords: ["ComposeUI docs", "compose-ui-cli", "compose-ui-mcp", "design tokens"],
});

export default function DocsPage() {
  return <DocsContent />;
}
