"use client";

import Link from "next/link";
import { ArrowUpRight, Lock, Mail, Phone } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const FOOTER_DIVISIONS = [
  { label: "VYOM Products", href: "/products" },
  { label: "MSME BusinessOS", href: "/products/businessos" },
  { label: "Marketplace", href: "/marketplace" },
  { label: "Solutions", href: "/solutions" },
  { label: "AI Labs", href: "/ai-labs" },
  { label: "Developer Hub", href: "/developers" },
];

const FOOTER_COMPANY = [
  { label: "About VYOM", href: "/about" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Services", href: "/services" },
  { label: "Industries", href: "/industries" },
  { label: "Customer Portal", href: "/portal" },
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
    <footer className="border-t border-slate-200 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandLogo variant="dark" />
            <p className="mt-4 max-w-sm text-sm font-medium text-white">
              Build once. Deploy everywhere. Scale globally.
            </p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-400">
              A global technology ecosystem by VYOM Websolutions, originating in
              India — spanning SaaS products, a digital marketplace, enterprise
              solutions, AI labs, and developer tooling.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {contact.email && (
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
                >
                  <Mail className="h-3.5 w-3.5 text-cyan-accent" />
                  <span>{contact.email}</span>
                </a>
              )}
              {contact.phone_display && (
                <a
                  href={`tel:${contact.phone_display.replace(/[^0-9+]/g, "")}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
                >
                  <Phone className="h-3.5 w-3.5 text-cyan-accent" />
                  <span>{contact.phone_display}</span>
                </a>
              )}
              <WhatsAppButton
                variant="subtle"
                label="WhatsApp"
                className="!border-emerald-400/30 !bg-emerald-500/15 !px-3 !py-2 !text-xs !text-emerald-200 hover:!bg-emerald-500/25"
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
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-cyan-accent"
                  >
                    <span>{s.label}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan-accent">
              Divisions
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_DIVISIONS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} prefetch={false} className="text-slate-300 hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan-accent">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_COMPANY.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} prefetch={false} className="text-slate-300 hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan-accent">
              Trust &amp; Legal
            </h3>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              {brand.office_note}
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
              {brand.legal_notice}
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {FOOTER_LEGAL.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} prefetch={false} className="text-slate-300 hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>
            © {year} VYOM Digital Products · Operated by VYOM Websolutions · Led by Vipul Shrivastava, Founder &amp; CEO.
          </p>
          <Link
            href="/admin/login"
            prefetch={false}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-slate-400 hover:bg-white/5 hover:text-slate-200"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Command Center</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
