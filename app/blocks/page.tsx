import type { Metadata } from "next";
import BlocksDirectory from "@/components/ui/blocks-directory";

export const metadata: Metadata = {
  title: "Blocks — ComposeUI",
  description:
    "Ready-to-drop AI workflows, telemetry panels, and marketing blocks built on ComposeUI primitives.",
};

export default function BlocksPage() {
  return <BlocksDirectory />;
}
