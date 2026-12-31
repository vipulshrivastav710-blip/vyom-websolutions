import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { ServiceDetail } from "@/config/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { buildBreadcrumbJsonLd, buildServiceJsonLd } from "@/lib/seo/metadata";

export function ServiceDetailTemplate({ service }: { service: ServiceDetail }) {
  const path = `/services/${service.slug}`;
  const serviceLd = buildServiceJsonLd({
    name: service.title,
    description: service.summary,
    path,
  });
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: service.shortTitle, path },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd) }}
      />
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
              { label: "Services", href: "/services" },
              { label: service.shortTitle },
            ]}
          />
          <div className="max-w-3xl">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-accent/30 bg-cyan-accent/10 text-cyan-accent">
              <ServiceIcon icon={service.icon} className="h-6 w-6" />
            </span>
            <h1 className="mt-5 font-display text-3xl font-bold leading-tight text-white sm:text-5xl">
              {service.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              {service.tagline}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`/contact?service=${encodeURIComponent(service.enquiryServiceValue)}`}
                className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 focus-ring"
              >
                <span>Request a Proposal</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 focus-ring"
              >
                All Services
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-navy-950 sm:text-3xl">
              Overview
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {service.overview}
            </p>

            <h3 className="mt-10 font-display text-xl font-bold text-navy-950">
              Business benefits
            </h3>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {service.benefits.map((benefit) => (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-slate-200 bg-surface-light p-5"
                >
                  <h4 className="font-display text-base font-semibold text-navy-950">
                    {benefit.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-surface-light p-7">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-electric-600">
                What is included
              </h3>
              <ul className="mt-4 space-y-3">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-ink">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-electric-600"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={`/contact?service=${encodeURIComponent(service.enquiryServiceValue)}`}
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-950 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-900 focus-ring"
              >
                <span>Start this project</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="bg-surface-light py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-navy-950 sm:text-3xl">
            How we deliver it
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {service.workflow.map((step) => (
              <div
                key={step.step}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <span className="font-mono text-xs font-semibold text-electric-600">
                  STEP {step.step}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-navy-950">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-2xl font-bold text-navy-950 sm:text-3xl">
            Frequently asked questions
          </h2>
          <div className="mt-8">
            <FaqAccordion items={service.faqs} />
          </div>
        </div>
      </section>

      <section className="bg-navy-950 py-16 text-white">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Ready to plan your {service.shortTitle.toLowerCase()} scope?
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Share your goals and budget range for a clear, honest recommendation.
            </p>
          </div>
          <Link
            href={`/contact?service=${encodeURIComponent(service.enquiryServiceValue)}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-electric-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-500 focus-ring"
          >
            <span>Enquire Now</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
