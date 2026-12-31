import Link from "next/link";
import { ArrowRight, Compass, Cpu, HeartHandshake, Shield, Target, UserCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "About Us",
  description:
    "Learn about VYOM Websolutions, our vision, mission, core values, technology philosophy, and Founder & CEO Vipul Shrivastava.",
  path: "/about",
});

const VALUES = [
  {
    icon: Shield,
    title: "Trust & honesty first",
    description:
      "We never fabricate client logos, testimonials, credentials, or incorporation status. Progress is communicated plainly.",
  },
  {
    icon: Cpu,
    title: "Practical engineering",
    description:
      "Technology choices serve real operational outcomes — favoring fast, maintainable systems over hype.",
  },
  {
    icon: HeartHandshake,
    title: "MSME empathy",
    description:
      "Indian startups and MSMEs need software that respects tight budgets, mobile users, and everyday team habits.",
  },
  {
    icon: Compass,
    title: "Security by architecture",
    description:
      "Least-privilege access, database Row Level Security, and server-side secret isolation guide every build.",
  },
];

export default function AboutPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <section className="bg-navy-grid pb-16 pt-32 text-white lg:pb-20 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "About Us" }]} />
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-accent">
              About VYOM Websolutions
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">
              Technology that moves your business forward.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
              VYOM Websolutions is an independent technology venture focused on AI,
              SaaS, software development, and practical digital transformation for
              Indian MSMEs and startups.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-surface-light p-8">
            <Target className="h-7 w-7 text-electric-600" aria-hidden="true" />
            <h2 className="mt-4 font-display text-2xl font-bold text-navy-950">
              Our Vision
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              To make modern, intelligent, and secure digital infrastructure
              accessible to every ambitious MSME and emerging startup across India
              — leveling the operational playing field against far larger enterprises.
            </p>
          </div>

          <div className="rounded-3xl border border-electric-600/20 bg-blue-50/40 p-8">
            <Compass className="h-7 w-7 text-electric-600" aria-hidden="true" />
            <h2 className="mt-4 font-display text-2xl font-bold text-navy-950">
              Our Mission
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
              To design dependable websites, custom software, workflow automation,
              and our flagship platform — VYOM BusinessOS — with disciplined
              engineering, transparent pricing boundaries, and genuine long-term care.
            </p>
          </div>
        </div>

        <div className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-navy-950 sm:text-3xl">
            Core values
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div
                key={v.title}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-950 text-cyan-accent">
                  <v.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-navy-950">
                  {v.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {v.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-surface-light py-16 lg:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-slate-200 bg-white p-8 md:grid-cols-12 md:p-10">
            <div className="md:col-span-4">
              <div className="flex aspect-square max-w-[230px] flex-col items-center justify-center rounded-2xl bg-navy-grid p-6 text-center text-white mx-auto md:mx-0">
                <UserCheck className="h-11 w-11 text-cyan-accent" aria-hidden="true" />
                <p className="mt-4 font-display text-xl font-bold">
                  Vipul Shrivastava
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-cyan-accent">
                  Founder &amp; CEO
                </p>
              </div>
            </div>
            <div className="md:col-span-8">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
                Leadership
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-navy-950 sm:text-3xl">
                Vipul Shrivastava
              </h2>
              <p className="mt-1 text-sm font-medium text-slate-500">
                Founder &amp; CEO, VYOM Websolutions
              </p>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                Leading VYOM Websolutions with a focus on practical software
                craftsmanship, ethical AI adoption, and building products tailored
                to how Indian MSMEs actually operate day to day — starting with
                digital foundations and the ongoing development of VYOM BusinessOS.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
              Technology Philosophy
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold text-navy-950 sm:text-3xl">
              Simple, secure, cost-disciplined foundations
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              We prefer proven modern web standards — TypeScript, React, Next.js,
              PostgreSQL, Row Level Security, edge delivery, and isolated server
              functions — so small teams enjoy enterprise-grade reliability without
              enterprise cloud bills.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-electric-600">
              Long-Term Vision &amp; Legal Transparency
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold text-navy-950 sm:text-3xl">
              Growing step by step, publicly and honestly
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              As VYOM Websolutions grows from service engagements toward a mature
              multi-module SaaS ecosystem around VYOM BusinessOS, we maintain
              strict honesty: no incorporation registration is claimed until
              formally confirmed, and no unverified registered office address is
              published.
            </p>
            <Link
              href="/contact"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy-950 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-900 focus-ring"
            >
              <span>Connect with us</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
