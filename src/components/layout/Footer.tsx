"use client";

import Link from "next/link";
import { ArrowUpRight, Lock, Mail } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const FOOTER_SERVICES = [
  { label: "Web Development", href: "/services/web-development" },
  { label: "AI Solutions", href: "/services/ai-solutions" },
  { label: "Business Automation", href: "/services/business-automation" },
  { label: "Software Development", href: "/services/software-development" },
  { label: "E-commerce", href: "/services/ecommerce" },
];

const FOOTER_COMPANY = [
  { label: "About VYOM", href: "/about" },
  { label: "VYOM BusinessOS", href: "/products/businessos" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Industries", href: "/industries" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];

const FOOTER_LEGAL = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-and-conditions" },
  { label: "Refund Policy", href: "/refund-policy" },
];

export function Footer() {
  const { brand, contact, social } = useSiteSettings();
  const year = new Date().getFullYear();

  const socialEntries = [
    { label: "LinkedIn", href: social.linkedin },
    { label: "GitHub", href: social.github },
    { label: "X", href: social.x },
    { label: "Instagram", href: social.instagram },
    { label: "YouTube", href: social.youtube },
  ].filter((item) => item.href && /^https?:\/\//i.test(item.href));

  return (
    <footer className="bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandLogo variant="dark" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">
              {brand.tagline} Building dependable websites, AI workflows, SaaS
              products, and digital automation for Indian MSMEs and startups.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {contact.email ? (
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10 focus-ring"
                >
                  <Mail className="h-3.5 w-3.5 text-cyan-accent" aria-hidden="true" />
                  <span>{contact.email}</span>
                </a>
              ) : (
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10 focus-ring"
                >
                  <Mail className="h-3.5 w-3.5 text-cyan-accent" aria-hidden="true" />
                  <span>Send an Enquiry</span>
                </Link>
              )}
              <WhatsAppButton
                variant="subtle"
                label="WhatsApp"
                className="!border-emerald-400/30 !bg-emerald-500/15 !px-3.5 !py-2 !text-xs !text-emerald-200 hover:!bg-emerald-500/25"
              />
            </div>

            {socialEntries.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-3">
                {socialEntries.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-cyan-accent focus-ring rounded"
                  >
                    <span>{s.label}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan-accent">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_SERVICES.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="text-slate-300 transition-colors hover:text-white focus-ring rounded"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan-accent">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_COMPANY.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="text-slate-300 transition-colors hover:text-white focus-ring rounded"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan-accent">
              Transparency &amp; Legal
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              {brand.office_note}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              {brand.legal_notice}
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {FOOTER_LEGAL.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="text-slate-300 transition-colors hover:text-white focus-ring rounded"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            © {year} {brand.name}. All rights reserved. Led by{" "}
            {brand.founder_name}, {brand.founder_role}.
          </p>
          <Link
            href="/admin/login"
            prefetch={false}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-200 focus-ring"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Admin Portal</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
