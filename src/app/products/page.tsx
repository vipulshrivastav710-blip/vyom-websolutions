import Link from "next/link";
import { ArrowRight, Layers, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { BusinessOsShowcase } from "@/components/sections/BusinessOsShowcase";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Products — VYOM BusinessOS",
  description:
    "Discover VYOM BusinessOS, our flagship AI-powered business management platform in development for Indian MSMEs.",
  path: "/products",
});

export default function ProductsPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <section className="bg-navy-grid pb-14 pt-32 text-white lg:pb-16 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "Products" }]} />
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-accent/30 bg-cyan-accent/10 px-3 py-1 font-mono text-xs text-cyan-accent">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Flagship SaaS Initiative</span>
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-5xl">
              Products crafted for real Indian business workflows
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              We label every module honestly by maturity so businesses always know
              what is available, in active development, or planned on our roadmap.
            </p>
          </div>
        </div>
      </section>

      <BusinessOsShowcase />

      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 rounded-3xl border border-slate-200 bg-surface-light p-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-8">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-electric-600">
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Custom Product Engineering</span>
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold text-navy-950">
                Need a tailored internal platform instead?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                We also partner with founders and MSMEs to architect focused SaaS
                MVPs, portals, and workflow systems scoped to your exact business rules.
              </p>
            </div>
            <div className="md:col-span-4 md:text-right">
              <Link
                href="/contact?service=SaaS+Product+Development"
                className="inline-flex items-center gap-2 rounded-xl bg-navy-950 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-900 focus-ring"
              >
                <span>Talk to us</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
