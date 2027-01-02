import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Boxes,
  Code2,
  Cpu,
  Globe,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Store,
  Terminal,
  Workflow,
  Zap,
} from "lucide-react";
import { DIVISIONS, ECOSYSTEM_BRAND } from "@/config/ecosystem";
import { DEVELOPMENT_PROCESS, HOME_FAQS } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { PortfolioShowcase } from "@/components/sections/PortfolioShowcase";
import { BusinessOsShowcase } from "@/components/sections/BusinessOsShowcase";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { Reveal } from "@/components/ui/Reveal";

export const metadata = buildPageMetadata({
  title: "VYOM Digital Products — Build once. Deploy everywhere. Scale globally.",
  description:
    "VYOM Digital Products by VYOM Websolutions unites proprietary SaaS products, a global digital marketplace, enterprise solutions, AI Labs, and developer tooling.",
  path: "/",
});

const DIVISION_ICONS = {
  products: Boxes,
  marketplace: Store,
  solutions: Globe,
  "ai-labs": Bot,
  developers: Terminal,
} as const;

const ARCHITECTURE_PILLARS = [
  {
    icon: ShieldCheck,
    title: "Database-enforced security",
    description:
      "Every table uses PostgreSQL Row Level Security, role-based access, and server-verified Edge Functions.",
  },
  {
    icon: Zap,
    title: "Edge-first global performance",
    description:
      "Static assets and API caching on Cloudflare's global edge keep loads fast from India to anywhere worldwide.",
  },
  {
    icon: Cpu,
    title: "Provider-independent AI",
    description:
      "Connect Gemini, OpenAI, or future providers strictly behind server-side secrets with graceful fallback.",
  },
  {
    icon: Lock,
    title: "Zero fake commerce or hype",
    description:
      "Honest product maturity labels, real GitHub-sourced portfolio projects, and zero simulated payments or reviews.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* 1. Crisp White + Deep Navy Global Technology Hero */}
      <section className="relative overflow-hidden bg-white pb-20 pt-28 sm:pt-36 lg:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[560px] bg-[radial-gradient(ellipse_65%_55%_at_75%_20%,rgba(37,99,235,0.10),transparent_65%),radial-gradient(ellipse_55%_45%_at_18%_12%,rgba(34,211,238,0.10),transparent_60%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-surface-light px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-navy-950">
                <Sparkles className="h-3.5 w-3.5 text-electric-600" aria-hidden="true" />
                <span>Origin: India · Built for Global Scale</span>
              </div>

              <h1 className="mt-6 font-display text-4xl font-bold leading-[1.06] tracking-tight text-black sm:text-5xl lg:text-[60px]">
                Build once. Deploy everywhere.{" "}
                <span className="text-electric-600">Scale globally.</span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                <strong className="font-semibold text-navy-950">
                  {ECOSYSTEM_BRAND.platformName}
                </strong>{" "}
                (by {ECOSYSTEM_BRAND.companyName}) unites proprietary SaaS platforms,
                a global digital product marketplace, enterprise client engineering,
                AI automation labs, and developer tooling in one secure ecosystem.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/marketplace"
                  prefetch={false}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-950 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(7,20,38,0.18)] transition-colors hover:bg-electric-600 focus-ring"
                >
                  <span>Explore Marketplace</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/products/businessos"
                  prefetch={false}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-navy-950 transition-colors hover:border-navy-950 hover:bg-surface-light focus-ring"
                >
                  <span>MSME BusinessOS</span>
                </Link>
                <Link
                  href="/solutions"
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-semibold text-electric-600 hover:underline focus-ring rounded"
                >
                  <span>Custom Solutions</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-navy-grid p-6 text-white shadow-[0_24px_60px_rgba(7,20,38,0.16)] sm:p-7">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-accent">
                    Ecosystem Stack
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 font-mono text-[10px] text-slate-200">
                    5 Divisions
                  </span>
                </div>
                <div className="mt-5 space-y-2.5">
                  {DIVISIONS.map((div) => {
                    const Icon = DIVISION_ICONS[div.key];
                    return (
                      <Link
                        key={div.key}
                        href={div.href}
                        prefetch={false}
                        className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-navy-900/60 px-4 py-3 transition-colors hover:border-cyan-accent/45 hover:bg-navy-900"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/8 text-cyan-accent">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div>
                            <p className="font-display text-sm font-semibold text-white">
                              {div.name}
                            </p>
                            <p className="font-mono text-[10px] text-slate-400">
                              {div.eyebrow}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-accent" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Five Divisions Overview */}
      <section className="border-y border-slate-200 bg-surface-light py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
              Unified Platform
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-black sm:text-4xl">
              Five specialized divisions, one cohesive platform
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {DIVISIONS.map((div, idx) => {
              const Icon = DIVISION_ICONS[div.key];
              return (
                <Reveal key={div.key} delay={idx * 0.04}>
                  <Link
                    href={div.href}
                    prefetch={false}
                    className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-7 transition-all hover:border-electric-600/40 hover:shadow-[0_12px_32px_rgba(7,20,38,0.06)] focus-ring"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-navy-950 text-cyan-accent">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[11px] font-medium text-slate-400">
                        {div.eyebrow}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-navy-950 group-hover:text-electric-600">
                      {div.name}
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                      {div.summary}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-navy-950 group-hover:text-electric-600">
                      <span>Open division</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}

            <Reveal delay={0.2}>
              <Link
                href="/portal"
                prefetch={false}
                className="flex h-full flex-col justify-between rounded-2xl border border-navy-950 bg-navy-950 p-7 text-white hover:bg-navy-900 focus-ring"
              >
                <div>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-cyan-accent">
                    <Layers className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold">
                    Customer Portal &amp; BusinessOS
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    Manage licenses, downloads, invoices, support tickets, and
                    your isolated MSME BusinessOS workspace in one secure dashboard.
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-accent">
                  <span>Sign in or register</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Architecture Pillars */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
              Engineering Standards
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-black sm:text-4xl">
              Engineered like a serious global software company
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {ARCHITECTURE_PILLARS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-surface-light p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-electric-600 shadow-xs ring-1 ring-slate-200/80">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-navy-950">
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

      {/* 4. Flagship Product: MSME BusinessOS */}
      <BusinessOsShowcase compact />

      {/* 5. Featured Real GitHub-Backed Portfolio */}
      <section className="bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
                Real Shipped Work
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-black sm:text-4xl">
                Selected Portfolio
              </h2>
              <p className="mt-2 max-w-xl text-sm text-slate-600">
                Live platforms and approved public repositories curated directly
                through our GitHub Repository Intelligence system.
              </p>
            </div>
            <Link
              href="/portfolio"
              prefetch={false}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-600 hover:text-blue-700"
            >
              <span>View all 10 projects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <PortfolioShowcase limit={3} showFilters={false} />
        </div>
      </section>

      {/* 6. Delivery Process */}
      <section className="border-t border-slate-200 bg-surface-light py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
              Delivery Process
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-black sm:text-4xl">
              From discovery to global edge deployment
            </h2>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DEVELOPMENT_PROCESS.map((item) => (
              <div key={item.step} className="rounded-2xl border border-slate-200 bg-white p-6">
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

      {/* 7. FAQ & Quick Capabilities Bar */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
              FAQ
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold text-black sm:text-4xl">
              Clear answers upfront
            </h2>
          </div>
          <div className="mt-10">
            <FaqAccordion items={HOME_FAQS} />
          </div>
        </div>
      </section>

      {/* 8. Global CTA */}
      <section className="bg-navy-grid py-20 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-3 text-xs font-mono text-cyan-accent">
            <span className="inline-flex items-center gap-1"><Code2 className="h-3.5 w-3.5" /> SaaS Products</span>
            <span className="inline-flex items-center gap-1"><Workflow className="h-3.5 w-3.5" /> AI Automation</span>
            <span className="inline-flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> Global Ready</span>
          </div>
          <h2 className="mt-5 font-display text-3xl font-bold leading-tight sm:text-4xl">
            Build with VYOM Digital Products
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300">
            Explore our digital marketplace, join the MSME BusinessOS early-access
            cohort, or commission custom software tailored to your team.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-blue-500"
            >
              <span>Start a Project</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/portal"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/8 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/14"
            >
              <span>Open Customer Portal</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
