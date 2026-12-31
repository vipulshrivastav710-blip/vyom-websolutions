import { Briefcase, Code2, Sparkles } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { MessageForm } from "@/components/sections/MessageForm";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Careers",
  description:
    "Connect with VYOM Websolutions for future engineering, product design, AI automation, and collaborator opportunities.",
  path: "/careers",
});

export default function CareersPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Careers", path: "/careers" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      <section className="bg-navy-grid pb-16 pt-32 text-white lg:pb-20 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "Careers" }]} />
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-accent">
              Careers &amp; Collaboration
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">
              Build practical software with us
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              We are an early-stage independent venture. While we do not currently
              list formal full-time vacancies, we welcome introductions from builders
              who care about clean code and Indian MSME problems.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-4 lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-navy-950">
              Skills we value over time
            </h2>
            {[
              {
                icon: Code2,
                title: "Full-Stack TypeScript & Postgres",
                desc: "Next.js, React, SQL schema design, Row Level Security, and clean APIs.",
              },
              {
                icon: Sparkles,
                title: "Applied AI & Automation",
                desc: "Reliable LLM integrations, workflow design, and evaluation hygiene.",
              },
              {
                icon: Briefcase,
                title: "Product Design & Growth",
                desc: "Clear UX writing, responsive UI craft, and honest MSME customer discovery.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-surface-light p-5"
              >
                <item.icon className="h-5 w-5 text-electric-600" aria-hidden="true" />
                <h3 className="mt-3 font-display text-base font-bold text-navy-950">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-surface-light p-6 sm:p-8 lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-navy-950">
              Open introduction
            </h2>
            <p className="mt-2 mb-6 text-sm text-slate-600">
              Share links to real work, GitHub repositories, or areas you enjoy
              working on. Messages are stored privately for review.
            </p>
            <MessageForm defaultSubject="Open Talent / Collaboration Interest" />
          </div>
        </div>
      </section>
    </>
  );
}
