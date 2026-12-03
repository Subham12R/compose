import type { Metadata } from "next";
import DocsContent from "@/components/ui/docs-content";

export const metadata: Metadata = {
  title: "Documentation — ComposeUI",
  description:
    "Installation, concentric bevel utilities, and palette reference for ComposeUI.",
};

export default function DocsPage() {
  return <DocsContent />;
}
