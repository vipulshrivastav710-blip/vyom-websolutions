import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PortfolioShowcase } from "@/components/sections/PortfolioShowcase";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Portfolio",
  description:
    "Explore authorized client projects and case studies built by VYOM Websolutions.",
  path: "/portfolio",
});

export default function PortfolioPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Portfolio", path: "/portfolio" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <section className="bg-navy-grid pb-16 pt-32 text-white lg:pb-20 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "Portfolio" }]} />
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-accent">
              Portfolio
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">
              Real builds, zero fabricated case studies
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Every project published here is managed directly from the VYOM Admin
              Portal and shared strictly with real screenshots and owner authorization.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PortfolioShowcase showFilters />
        </div>
      </section>
    </>
  );
}
