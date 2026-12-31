import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  Factory,
  ShieldCheck,
  Sparkles,
  Store,
  UserCheck,
  Zap,
} from "lucide-react";
import {
  DEVELOPMENT_PROCESS,
  HOME_FAQS,
  INDUSTRIES,
  SERVICES,
} from "@/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { HomeHero } from "@/components/sections/HomeHero";
import { BusinessOsShowcase } from "@/components/sections/BusinessOsShowcase";
import { PortfolioShowcase } from "@/components/sections/PortfolioShowcase";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { Reveal } from "@/components/ui/Reveal";
import { ServiceIcon } from "@/components/ui/ServiceIcon";

export const metadata = buildPageMetadata({
  title: "VYOM Websolutions — AI, SaaS & Software Development",
  description:
    "Technology that moves your business forward. VYOM Websolutions builds intelligent digital experiences, AI-powered solutions, workflow automation, and business software for Indian MSMEs and startups.",
  path: "/",
});

const WHY_VYOM = [
  {
    icon: ShieldCheck,
    title: "Security-first architecture",
    description:
      "PostgreSQL Row Level Security, role-based access, server-side validation, and strict secret hygiene are built in from day one.",
  },
  {
    icon: Zap,
    title: "Built for real MSME budgets",
    description:
      "Lean, free-tier friendly cloud foundations keep recurring overhead low while preserving performance and future scalability.",
  },
  {
    icon: Cpu,
    title: "Practical AI & automation",
    description:
      "We focus on narrow, grounded workflows that genuinely save time — never flashy buzzwords without operational value.",
  },
  {
    icon: CheckCircle2,
    title: "Honest engineering & transparency",
    description:
      "No fabricated metrics, no hidden lock-in, and clear labels for every planned or in-development product capability.",
  },
];

const INDUSTRY_ICONS = {
  retail: Store,
  manufacturing: Factory,
  "professional-services": Building2,
} as const;

export default function HomePage() {
  return (
    <>
      {/* 2. Hero */}
      <HomeHero />

      {/* 3. Services Overview */}
      <section className="bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
                Core Capabilities
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-navy-950 sm:text-4xl">
                Services built to modernize every layer of your business
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 hover:text-blue-700 focus-ring rounded"
            >
              <span>View all services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service, idx) => (
              <Reveal key={service.slug} delay={idx * 0.04}>
                <Link
                  href={`/services/${service.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-7 transition-all hover:border-electric-600/40 hover:shadow-[0_14px_34px_rgba(7,20,38,0.06)] focus-ring"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-surface-light text-electric-600 transition-colors group-hover:bg-electric-600 group-hover:text-white">
                    <ServiceIcon icon={service.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold text-navy-950 group-hover:text-electric-600">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                    {service.summary}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-navy-950 group-hover:text-electric-600">
                    <span>Learn more</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </Reveal>
            ))}

            <Reveal delay={0.2}>
              <Link
                href="/contact"
                className="flex h-full flex-col justify-between rounded-2xl bg-navy-grid p-7 text-white transition-transform hover:-translate-y-0.5 focus-ring"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-accent">
                    Custom Scope
                  </span>
                  <h3 className="mt-3 font-display text-xl font-bold">
                    Website maintenance, portals &amp; tailored software
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    Need help upgrading an existing site, automating spreadsheets, or scoping an MVP? Let&apos;s map a lean plan.
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-accent">
                  <span>Start a conversation</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. Why Choose VYOM */}
      <section className="bg-light-grid py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
              Why VYOM
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-navy-950 sm:text-4xl">
              International design standards, grounded startup discipline
            </h2>
            <p className="mt-3 text-base text-slate-600">
              We pair clean product thinking with security and cost awareness so technology stays an asset, not a burden.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_VYOM.map((item, idx) => (
              <Reveal key={item.title} delay={idx * 0.05}>
                <div className="glass-light h-full rounded-2xl p-6 shadow-xs">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-950 text-cyan-accent">
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-navy-950">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Featured Product: VYOM BusinessOS */}
      <BusinessOsShowcase compact />

      {/* 6. Industries Served */}
      <section className="bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
                Industries Served
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-navy-950 sm:text-4xl">
                Focused solutions for growing Indian businesses
              </h2>
            </div>
            <Link
              href="/industries"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 hover:text-blue-700 focus-ring rounded"
            >
              <span>Explore industries</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {INDUSTRIES.map((industry) => {
              const Icon =
                INDUSTRY_ICONS[industry.slug as keyof typeof INDUSTRY_ICONS] ??
                Building2;
              return (
                <Link
                  key={industry.slug}
                  href={`/industries/${industry.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-surface-light p-7 transition-all hover:border-electric-600/40 hover:bg-white hover:shadow-md focus-ring"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white text-electric-600 shadow-xs ring-1 ring-slate-200/80 group-hover:bg-electric-600 group-hover:text-white group-hover:ring-electric-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold text-navy-950">
                    {industry.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {industry.summary}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-electric-600">
                    <span>See industry solutions</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Development Process */}
      <section className="bg-surface-light py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
              How We Work
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-navy-950 sm:text-4xl">
              Clear process from concept to launch
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DEVELOPMENT_PROCESS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-200 bg-white p-6"
              >
                <span className="font-mono text-xs font-bold text-electric-600">
                  {item.step}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-navy-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Selected Project Portfolio */}
      <section className="bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
                Selected Work
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-navy-950 sm:text-4xl">
                Portfolio
              </h2>
            </div>
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 hover:text-blue-700 focus-ring rounded"
            >
              <span>View full portfolio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <PortfolioShowcase limit={3} showFilters={false} />
        </div>
      </section>

      {/* 9. Founder Introduction */}
      <section className="bg-surface-light py-20 lg:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-xs md:grid-cols-12 md:p-10">
            <div className="md:col-span-4">
              <div className="flex aspect-square max-w-[220px] flex-col items-center justify-center rounded-2xl bg-navy-grid p-6 text-center text-white mx-auto md:mx-0">
                <UserCheck className="h-10 w-10 text-cyan-accent" aria-hidden="true" />
                <p className="mt-4 font-display text-lg font-bold">
                  Vipul Shrivastava
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-cyan-accent">
                  Founder &amp; CEO
                </p>
              </div>
            </div>
            <div className="md:col-span-8">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
                Founder&apos;s Note
              </p>
              <h2 className="mt-3 font-display text-2xl font-bold text-navy-950 sm:text-3xl">
                Building thoughtful technology for ambitious Indian businesses
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                VYOM Websolutions was founded with a straightforward goal: help
                Indian MSMEs and startups access reliable websites, practical AI
                automation, and modern business software without bloated agency
                overhead or confusing technical jargon.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 hover:text-blue-700 focus-ring rounded"
                >
                  <span>Read our story &amp; values</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. FAQ */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
              FAQ
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-navy-950 sm:text-4xl">
              Clear answers upfront
            </h2>
          </div>
          <div className="mt-10">
            <FaqAccordion items={HOME_FAQS} />
          </div>
        </div>
      </section>

      {/* 11. Contact CTA */}
      <section className="bg-navy-grid py-20 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-accent/30 bg-cyan-accent/10 px-3.5 py-1 font-mono text-xs font-medium text-cyan-accent">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Let&apos;s Build Together</span>
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold leading-tight sm:text-4xl">
            Have a project, workflow bottleneck, or SaaS idea in mind?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300">
            Share a concise brief through our protected enquiry form. We respond
            with honest scope options designed around your business stage.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_32px_rgba(37,99,235,0.4)] hover:bg-blue-500 focus-ring"
            >
              <span>Start a Project</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/products/businessos"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/6 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/12 focus-ring"
            >
              <span>Explore VYOM BusinessOS</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
