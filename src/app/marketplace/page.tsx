import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { MarketplaceCatalog } from "@/components/sections/MarketplaceCatalog";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "VYOM Marketplace — Global Digital Products & SaaS",
  description:
    "Discover, compare, and license AI agents, SaaS applications, CRM/ERP systems, cybersecurity tools, developer tools, templates, and automation workflows.",
  path: "/marketplace",
});

export default function MarketplacePage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Marketplace", path: "/marketplace" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <section className="bg-navy-grid pb-16 pt-32 text-white lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "Marketplace" }]} />
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-accent">
              Division 02 · Global Digital Product Marketplace
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">
              Production software, templates &amp; AI systems
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Separate from client portfolio repositories. Every product listed
              here is explicitly approved, versioned, documented, and transparently
              labeled for INR &amp; USD licensing.
            </p>
          </div>
        </div>
      </section>
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MarketplaceCatalog />
        </div>
      </section>
    </>
  );
}
