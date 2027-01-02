import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://vyom-websolutions.pages.dev"
).replace(/\/+$/, "");

export function absoluteUrl(path: string): string {
  if (!path || path === "/") return `${SITE_URL}/`;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized.endsWith("/") ? normalized : `${normalized}/`}`;
}

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const canonical = absoluteUrl(path);
  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: canonical,
      siteName: "VYOM Digital Products",
      title,
      description,
      images: [
        {
          url: `${SITE_URL}/images/og-default.svg`,
          width: 1200,
          height: 630,
          alt: "VYOM Digital Products — Build once. Deploy everywhere. Scale globally.",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${SITE_URL}/images/og-default.svg`],
    },
    robots: noIndex
      ? { index: false, follow: false, nocache: true }
      : { index: true, follow: true },
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "VYOM Digital Products",
    alternateName: "VYOM Websolutions",
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/icons/vyom-mark.svg`,
    description:
      "Global technology platform by VYOM Websolutions spanning SaaS products, a digital product marketplace, enterprise solutions, AI labs, and developer tooling.",
    slogan: "Build once. Deploy everywhere. Scale globally.",
    founder: {
      "@type": "Person",
      name: "Vipul Shrivastava",
      jobTitle: "Founder & CEO",
    },
    areaServed: "Worldwide",
    address: {
      "@type": "PostalAddress",
      addressCountry: "IN",
    },
  };
}

export function buildServiceJsonLd(opts: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    provider: {
      "@type": "Organization",
      name: "VYOM Digital Products",
      alternateName: "VYOM Websolutions",
      url: `${SITE_URL}/`,
    },
    areaServed: "Worldwide",
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
