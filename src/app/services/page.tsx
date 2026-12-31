import Link from "next/link";
import { ArrowRight, CheckCircle2, Wrench } from "lucide-react";
import { SERVICES } from "@/config/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Services — Web, AI, Automation & Software",
  description:
    "Explore VYOM Websolutions services: business websites, e-commerce, custom web applications, AI chatbot integrations, workflow automation, SaaS development, and maintenance.",
  path: "/services",
});

const ADDITIONAL_OFFERINGS = [
  {
    title: "Custom Web Applications",
    description: "Client portals, operational dashboards, quotation tools, and database-backed internal apps.",
    href: "/services/software-development",
  },
  {
    title: "AI Workflow Automation",
    description: "Lead enrichment, enquiry summarization, intelligent routing, and structured reporting automations.",
    href: "/services/business-automation",
  },
  {
    title: "Website Maintenance",
    description: "Dependency upgrades, security header checks, content edits, uptime checks, and incremental improvements.",
    href: "/services/web-development",
  },
];

export default function ServicesPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <section className="bg-navy-grid pb-16 pt-32 text-white lg:pb-20 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "Services" }]} />
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-accent">
              Services
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">
              Focused digital capabilities for ambitious businesses
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Every service is built around speed, security, maintainability, and
              practical operating costs — tailored for Indian MSMEs and startups.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            {SERVICES.map((service) => (
              <div
                key={service.slug}
                className="grid grid-cols-1 gap-6 rounded-3xl border border-slate-200 bg-surface-light p-7 transition-colors hover:border-electric-600/35 lg:grid-cols-12 lg:p-9"
              >
                <div className="lg:col-span-7">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-navy-950 text-cyan-accent">
                    <ServiceIcon icon={service.icon} className="h-5 w-5" />
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-bold text-navy-950">
                    {service.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {service.overview}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-navy-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 focus-ring"
                    >
                      <span>View details &amp; FAQs</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href={`/contact?service=${encodeURIComponent(service.enquiryServiceValue)}`}
                      className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-slate-50 focus-ring"
                    >
                      Enquire
                    </Link>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-electric-600">
                    Key deliverables
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {service.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2.5 text-sm text-ink">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" aria-hidden="true" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
            {ADDITIONAL_OFFERINGS.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-electric-600/40 hover:shadow-sm focus-ring"
              >
                <Wrench className="h-5 w-5 text-electric-600" aria-hidden="true" />
                <h3 className="mt-3 font-display text-lg font-bold text-navy-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{item.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
