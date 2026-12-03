import type { Metadata } from "next";
import ComponentsDirectory from "@/components/ui/components-directory";

export const metadata: Metadata = {
  title: "Components — ComposeUI",
  description:
    "Animated React components, AI-native traces, and sculpted charts crafted with tactile concentric bevels.",
};

export default function ComponentsPage() {
  return <ComponentsDirectory />;
}
