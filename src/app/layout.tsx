import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "@/styles/globals.css";
import { SiteFrame } from "@/components/layout/SiteFrame";
import { buildOrganizationJsonLd, SITE_URL } from "@/lib/seo/metadata";
import { getPublicSupabaseOrigin } from "@/lib/supabase/public-rest";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#071426",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: {
    default: "VYOM Digital Products — Build once. Deploy everywhere. Scale globally.",
    template: "%s | VYOM Digital Products",
  },
  description:
    "VYOM Digital Products by VYOM Websolutions builds proprietary SaaS, digital products, AI labs systems, developer tools, and enterprise software for global businesses.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "VYOM Digital Products",
    images: [
      {
        url: "/images/og-default.svg",
        width: 1200,
        height: 630,
        alt: "VYOM Digital Products — Build once. Deploy everywhere. Scale globally.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/og-default.svg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const orgJsonLd = buildOrganizationJsonLd();
  const supabaseOrigin = getPublicSupabaseOrigin();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        {supabaseOrigin && (
          <>
            <link rel="preconnect" href={supabaseOrigin} crossOrigin="anonymous" />
            <link rel="dns-prefetch" href={supabaseOrigin} />
          </>
        )}
      </head>
      <body className="font-sans text-ink antialiased selection:bg-electric-600/20 selection:text-navy-950">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <SiteFrame>{children}</SiteFrame>
      </body>
    </html>
  );
}
