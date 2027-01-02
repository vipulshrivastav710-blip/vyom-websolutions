import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SERVICES, INDUSTRIES } from "@/config/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "VYOM Solutions — Custom Websites, Software & Enterprise Engineering",
  description:
    "Custom websites, e-commerce platforms, SaaS MVPs, AI integrations, and workflow automation built by VYOM Solutions for global businesses.",
  path: "/solutions",
});

export default function SolutionsPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Solutions", path: "/solutions" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <section className="bg-navy-grid pb-16 pt-32 text-white lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "VYOM Solutions" }]} />
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-accent">
              Division 03 · VYOM Solutions
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">
              Custom software, websites &amp; enterprise engineering
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              When off-the-shelf software falls short, our engineering practice
              designs fast, RLS-secured websites, SaaS MVPs, and operational portals.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <div key={service.slug} className="flex flex-col rounded-2xl border border-slate-200 bg-surface-light p-7">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-navy-950 text-cyan-accent">
                  <ServiceIcon icon={service.icon} className="h-5 w-5" />
                </span>
                <h2 className="mt-5 font-display text-xl font-bold text-navy-950">
                  {service.title}
                </h2>
                <p className="mt-2 flex-1 text-sm text-slate-600">{service.summary}</p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-700">
                  {service.deliverables.slice(0, 3).map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric-600" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/services/${service.slug}`}
                  prefetch={false}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 hover:underline"
                >
                  <span>Explore service</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-16 rounded-3xl border border-slate-200 bg-surface-light p-8">
            <h2 className="font-display text-2xl font-bold text-navy-950">
              Industries we serve
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {INDUSTRIES.map((ind) => (
                <Link
                  key={ind.slug}
                  href={`/industries/${ind.slug}`}
                  prefetch={false}
                  className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-electric-600/40"
                >
                  <h3 className="font-display text-lg font-bold text-navy-950">{ind.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600">{ind.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
