import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL || "https://compose.subham12r.dev"
).replace(/\/$/, "");

export const SITE_NAME = "ComposeUI";
export const SITE_CREATOR = "@subham12r";

export const DEFAULT_TITLE =
  "ComposeUI — Tactile React, Motion & AI-Native Components";

export const DEFAULT_DESCRIPTION =
  "Sculpted React 19 & Tailwind CSS v4 components, WebGL surfaces, macOS genie motion primitives, interactive charts, and AI-native blocks. Premium components that feel alive, ready to use. Install via CLI or MCP.";

export const DEFAULT_OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "ComposeUI — Tactile React, Motion, Charts & AI-Native Component Library",
  type: "image/jpeg",
} as const;

export const CORE_KEYWORDS = [
  "ComposeUI",
  "React components",
  "Tailwind CSS v4",
  "Next.js UI library",
  "component registry CLI",
  "AI-native UI components",
  "streaming citations UI",
  "macOS genie effect React",
  "liquid glass CSS WebGL",
  "premium React components",
  "interactive SVG charts",
  "MCP UI server",
];

export function buildPageMetadata({
  title,
  description,
  path,
  keywords = [],
}: {
  title: string;
  description: string;
  path: string;
  keywords?: readonly string[];
}): Metadata {
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} — ${SITE_NAME}`;

  return {
    title,
    description,
    keywords: [...CORE_KEYWORDS, ...keywords],
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_US",
      type: "website",
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      creator: SITE_CREATOR,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}
