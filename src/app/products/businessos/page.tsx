import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { BusinessOsShowcase } from "@/components/sections/BusinessOsShowcase";
import { PilotRequestForm } from "@/components/sections/PilotRequestForm";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "VYOM BusinessOS — AI Business Management Platform",
  description:
    "VYOM BusinessOS is an AI-powered business management platform for Indian MSMEs covering CRM, billing, inventory, analytics, AI assistant, and WhatsApp workflows. Currently in development.",
  path: "/products/businessos",
});

export default function BusinessOsPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: "VYOM BusinessOS", path: "/products/businessos" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <section className="bg-navy-grid pb-12 pt-32 text-white lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { label: "Home", href: "/" },
              { label: "Products", href: "/products" },
              { label: "VYOM BusinessOS" },
            ]}
          />
          <div className="max-w-3xl">
            <h1 className="font-display text-3xl font-bold leading-tight sm:text-5xl">
              VYOM BusinessOS
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Designed as a calm, AI-assisted operating workspace for Indian MSMEs —
              bringing customers, billing, inventory, analytics, and WhatsApp-ready
              workflows under one roof.
            </p>
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-cyan-accent/30 bg-cyan-accent/10 p-4 text-xs leading-relaxed text-cyan-100">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-cyan-accent" aria-hidden="true" />
              <span>
                <strong>Development status notice:</strong> VYOM BusinessOS is not
                yet generally available. Every unfinished capability is clearly
                marked as <em>In Development</em> or <em>Planned</em> below.
              </span>
            </div>
          </div>
        </div>
      </section>

      <BusinessOsShowcase />

      <section id="pilot" className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
              Early Pilot Cohort
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-navy-950">
              Register for pilot access
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Share your business type and the workflows that slow your team down.
              Pilot invitations are reviewed privately as modules become ready for
              real-world evaluation.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-ink">
              {[
                { icon: Clock, text: "Early evaluation before public launch" },
                { icon: CheckCircle2, text: "Shape module priorities around real MSME needs" },
                { icon: CheckCircle2, text: "No payment or commitment required to register" },
              ].map((item) => (
                <li key={item.text} className="flex items-start gap-2.5">
                  <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" aria-hidden="true" />
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-surface-light p-6 sm:p-8 lg:col-span-7">
            <PilotRequestForm />
          </div>
        </div>
      </section>
    </>
  );
}
