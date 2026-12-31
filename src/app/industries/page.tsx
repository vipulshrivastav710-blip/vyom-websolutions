import Link from "next/link";
import { ArrowRight, Building2, Factory, Store } from "lucide-react";
import { INDUSTRIES } from "@/config/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Industries",
  description:
    "Digital platforms, AI automation, and BusinessOS workflows designed for retail, manufacturing, and professional services in India.",
  path: "/industries",
});

const ICONS = {
  retail: Store,
  manufacturing: Factory,
  "professional-services": Building2,
} as const;

export default function IndustriesPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Industries", path: "/industries" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <section className="bg-navy-grid pb-16 pt-32 text-white lg:pb-20 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "Industries" }]} />
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-accent">
              Industries
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">
              Tailored digital solutions for Indian MSMEs
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Every industry runs on different operational habits. We adapt websites,
              automation, and software directly to the workflows your team handles daily.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          {INDUSTRIES.map((industry) => {
            const Icon = ICONS[industry.slug as keyof typeof ICONS] ?? Building2;
            return (
              <div
                key={industry.slug}
                className="flex flex-col rounded-3xl border border-slate-200 bg-surface-light p-7"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-950 text-cyan-accent">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="mt-5 font-display text-2xl font-bold text-navy-950">
                  {industry.title}
                </h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                  {industry.summary}
                </p>
                <ul className="mt-5 space-y-2 border-t border-slate-200 pt-5 text-xs text-slate-600">
                  {industry.solutions.slice(0, 3).map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
                <Link
                  href={`/industries/${industry.slug}`}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 hover:text-blue-700 focus-ring rounded"
                >
                  <span>Explore {industry.title}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
