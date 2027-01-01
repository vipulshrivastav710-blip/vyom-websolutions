"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EnquiryForm } from "@/components/sections/EnquiryForm";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { useSiteSettings } from "@/hooks/useSiteSettings";

function ContactEnquiryContainer() {
  const params = useSearchParams();
  const initialService = params.get("service") ?? "Business Website Development";
  return <EnquiryForm defaultService={initialService} />;
}

export function ContactClient() {
  const { brand, contact } = useSiteSettings();

  return (
    <>
      <section className="bg-navy-grid pb-16 pt-32 text-white lg:pb-20 lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-accent">
              Contact VYOM Websolutions
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">
              Start a project or ask a question
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Share your goals, service area, and rough budget. Every enquiry is
              validated server-side and stored privately — never displayed publicly.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-slate-200 bg-surface-light p-6">
              <h2 className="font-display text-lg font-bold text-navy-950">
                Contact details
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Use the project enquiry form for the fastest, tracked response.
              </p>

              <div className="mt-5 space-y-4 text-sm text-ink">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-navy-950">Business Email</p>
                    {contact.email ? (
                      <a
                        href={`mailto:${contact.email}`}
                        className="text-electric-600 hover:underline focus-ring rounded"
                      >
                        {contact.email}
                      </a>
                    ) : (
                      <p className="text-xs text-slate-500">
                        Reach us via the project enquiry form — our verified
                        direct email will be listed here once published.
                      </p>
                    )}
                  </div>
                </div>

                {contact.phone_display && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-navy-950">Phone</p>
                      <a
                        href={`tel:${contact.phone_display.replace(/[^0-9+]/g, "")}`}
                        className="text-electric-600 hover:underline focus-ring rounded"
                      >
                        {contact.phone_display}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-navy-950">Response Window</p>
                    <p className="text-xs text-slate-600">{contact.response_window}</p>
                    <p className="text-xs text-slate-500">{contact.availability}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-navy-950">Operating Presence</p>
                    <p className="text-xs text-slate-600">{brand.office_note}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <WhatsAppButton
                  variant="primary"
                  className="w-full"
                  showUnconfiguredNote
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-navy-950">
                <ShieldCheck className="h-4 w-4 text-electric-600" aria-hidden="true" />
                <span>Private &amp; spam-protected</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Form submissions pass through a Supabase Edge Function with
                honeypot detection, field validation, Postgres-backed rate
                limiting, and strict Row Level Security.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-surface-light p-6 sm:p-9 lg:col-span-8">
            <h2 className="mb-6 font-display text-2xl font-bold text-navy-950">
              Project Enquiry
            </h2>
            <Suspense
              fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" />}
            >
              <ContactEnquiryContainer />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
