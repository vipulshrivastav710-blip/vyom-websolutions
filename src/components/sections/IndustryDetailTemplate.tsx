import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { SERVICES, type IndustryDetail } from "@/config/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { buildBreadcrumbJsonLd } from "@/lib/seo/metadata";

export function IndustryDetailTemplate({ industry }: { industry: IndustryDetail }) {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Industries", path: "/industries" },
    { name: industry.title, path: `/industries/${industry.slug}` },
  ]);

  const relatedServices = SERVICES.filter((s) =>
    industry.recommendedServices.includes(s.slug),
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <section className="bg-navy-grid pb-16 pt-32 text-white lg:pb-20 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { label: "Home", href: "/" },
              { label: "Industries", href: "/industries" },
              { label: industry.title },
            ]}
          />
          <div className="max-w-3xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-accent">
              Industry Focus
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-white sm:text-5xl">
              {industry.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              {industry.summary}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 focus-ring"
              >
                <span>Discuss Your Operations</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/products/businessos"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 focus-ring"
              >
                <Sparkles className="h-4 w-4 text-cyan-accent" aria-hidden="true" />
                <span>BusinessOS Pilot</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-surface-light p-7 sm:p-8">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold text-navy-950">
              Common bottlenecks
            </h2>
            <ul className="mt-5 space-y-3.5">
              {industry.challenges.map((c) => (
                <li key={c} className="text-sm leading-relaxed text-slate-600">
                  • {c}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-electric-600/20 bg-blue-50/40 p-7 sm:p-8">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-electric-600 text-white">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold text-navy-950">
              How VYOM helps
            </h2>
            <ul className="mt-5 space-y-3.5">
              {industry.solutions.map((s) => (
                <li key={s} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" aria-hidden="true" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-navy-950 p-8 text-white">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-accent">
              VYOM BusinessOS Alignment
            </span>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {industry.businessOsFit}
            </p>
            <Link
              href="/products/businessos"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-accent hover:underline focus-ring rounded"
            >
              <span>Learn about pilot access</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <h2 className="mt-14 font-display text-2xl font-bold text-navy-950">
            Recommended services
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {relatedServices.map((service) => (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-electric-600/40 hover:shadow-md focus-ring"
              >
                <h3 className="font-display text-lg font-bold text-navy-950 group-hover:text-electric-600">
                  {service.shortTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {service.summary}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-electric-600">
                  Explore <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
