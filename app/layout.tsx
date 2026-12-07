import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import localFont from "next/font/local";
import "./globals.css";
import ClickSound from "@/components/ui/click-sound";
import Footer from "@/components/ui/footer";
import Navbar from "@/components/ui/navbar";
import ScrollReveal from "@/components/ui/scroll-reveal";
import StarPrompt from "@/components/ui/star-prompt";
import VisitTracker from "@/components/ui/visit-tracker";
import {
  CORE_KEYWORDS,
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  SITE_CREATOR,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

const satoshi = localFont({
  variable: "--font-satoshi",
  display: "swap",
  src: [
    { path: "./fonts/Satoshi-Variable.woff2", style: "normal", weight: "300 900" },
    { path: "./fonts/Satoshi-VariableItalic.woff2", style: "italic", weight: "300 900" },
  ],
});

const supreme = localFont({
  variable: "--font-supreme",
  display: "swap",
  src: [{ path: "./fonts/Supreme-Variable.woff2", style: "normal", weight: "100 800" }],
});

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("composeui-theme");var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: CORE_KEYWORDS,
  authors: [{ name: "Subham Karmakar", url: SITE_URL }],
  creator: "Subham Karmakar",
  publisher: SITE_NAME,
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    creator: SITE_CREATOR,
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
      description: DEFAULT_DESCRIPTION,
    },
    {
      "@type": "SoftwareApplication",
      name: SITE_NAME,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      url: SITE_URL,
      image: `${SITE_URL}${DEFAULT_OG_IMAGE.url}`,
      description: DEFAULT_DESCRIPTION,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} ${satoshi.variable} ${supreme.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <link rel="alternate" type="text/plain" href="/llms.txt" title="ComposeUI LLM Reference" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
      </head>
      <body className="relative min-h-full flex flex-col bg-background text-[#111113] font-sans dark:bg-[#0a0a0a] dark:text-[#f5f5f5]">
        <Navbar />
        <main className="relative z-10 flex-1 overflow-x-clip">{children}</main>
        <Footer />
        <ScrollReveal />
        <VisitTracker />
        <ClickSound />
        <StarPrompt />
      </body>
    </html>
  );
}
