import Link from "next/link";
import { ArrowRight, Code2, FileCode2, KeyRound, Layers, Shield, Webhook } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "VYOM Developer Hub — APIs, Edge Functions & Blueprints",
  description:
    "Developer documentation, API references, Edge Function endpoints, security patterns, and starter blueprints for VYOM Digital Products.",
  path: "/developers",
});

const ENDPOINTS = [
  {
    method: "POST",
    path: "/functions/v1/submit-public-form",
    auth: "Public (rate-limited + Turnstile)",
    purpose: "Validated submission gateway for project enquiries, BusinessOS pilots, and messages.",
  },
  {
    method: "POST",
    path: "/functions/v1/github-sync",
    auth: "Admin Bearer JWT",
    purpose: "Synchronize authorized GitHub repositories, READMEs, languages, and deployment links.",
  },
  {
    method: "POST",
    path: "/functions/v1/ai-gateway",
    auth: "Public (rate-limited)",
    purpose: "Provider-independent AI inference endpoint with graceful fallback when unconfigured.",
  },
  {
    method: "POST",
    path: "/functions/v1/payment-webhook?provider=razorpay|stripe",
    auth: "HMAC-SHA256 Signature",
    purpose: "Signature-verified webhook receiver for INR (Razorpay) and USD (Stripe) billing.",
  },
];

export default function DevelopersPage() {
  const breadcrumbLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Developer Hub", path: "/developers" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <section className="bg-navy-grid pb-16 pt-32 text-white lg:pt-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs dark items={[{ label: "Home", href: "/" }, { label: "Developer Hub" }]} />
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-accent">
              Division 05 · VYOM Developer Hub
            </p>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-5xl">
              APIs, edge blueprints &amp; architecture standards
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              Reference documentation for the VYOM Digital Products edge layer,
              multi-tenant PostgreSQL RLS model, and open GitHub repositories.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy-950">
              Edge Function Endpoints
            </h2>
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-surface-light text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <tr>
                      <th className="px-5 py-3">Method</th>
                      <th className="px-5 py-3">Endpoint</th>
                      <th className="px-5 py-3">Auth Model</th>
                      <th className="px-5 py-3">Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ENDPOINTS.map((ep) => (
                      <tr key={ep.path}>
                        <td className="px-5 py-4 font-mono text-xs font-bold text-electric-600">
                          {ep.method}
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-navy-950">
                          {ep.path}
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-700">{ep.auth}</td>
                        <td className="px-5 py-4 text-xs text-slate-600">{ep.purpose}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              { icon: Shield, title: "Row Level Security", desc: "Separate anon and authenticated SELECT policies plus non-exposed private helper schemas." },
              { icon: Webhook, title: "Payment Webhooks", desc: "Constant-time HMAC-SHA256 verification prepared for Razorpay (INR) and Stripe (USD)." },
              { icon: Layers, title: "Multi-Tenant Isolation", desc: "Every MSME BusinessOS record is scoped by tenant_id membership inside PostgreSQL." },
              { icon: KeyRound, title: "Zero Exposed Secrets", desc: "AI, GitHub OAuth, and payment secrets live exclusively in Edge Function runtime secrets." },
              { icon: FileCode2, title: "Static Edge Delivery", desc: "Next.js static export + Cloudflare Pages Functions + zero-SDK public REST caching." },
              { icon: Code2, title: "Open Source Repos", desc: "Inspect approved public templates, demos, and apps directly on GitHub." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-surface-light p-6">
                <item.icon className="h-5 w-5 text-electric-600" />
                <h3 className="mt-3 font-display text-lg font-bold text-navy-950">{item.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="https://github.com/vipulshrivastav710-blip/vyom-websolutions"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-navy-950 px-5 py-3 text-sm font-semibold text-white hover:bg-electric-600"
            >
              <span>View GitHub Repository</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/marketplace"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-navy-950 hover:bg-surface-light"
            >
              <span>Browse Developer Tools</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
