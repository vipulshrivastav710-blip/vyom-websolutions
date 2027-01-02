"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  PackageOpen,
} from "lucide-react";
import {
  fetchPublicRestJson,
  isPublicSupabaseConfigured,
} from "@/lib/supabase/public-rest";
import { formatMoneyMinor } from "@/config/ecosystem";
import type { MarketplaceProductRow, ProductReviewRow } from "@/types/ecosystem";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

function resolveSlug(querySlug: string): string {
  if (querySlug) return querySlug;
  if (typeof window !== "undefined") {
    const match = window.location.pathname.match(/^\/marketplace\/([^/]+)\/?$/);
    if (match?.[1] && match[1] !== "view") return decodeURIComponent(match[1]);
  }
  return "";
}

function ProductDetailInner() {
  const searchParams = useSearchParams();
  const qSlug = searchParams.get("slug")?.trim() ?? "";
  const [product, setProduct] = useState<MarketplaceProductRow | null>(null);
  const [reviews, setReviews] = useState<ProductReviewRow[]>([]);
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [loading, setLoading] = useState<boolean>(() => isPublicSupabaseConfigured());
  const [tab, setTab] = useState<"overview" | "docs" | "changelog" | "faq" | "reviews">("overview");

  useEffect(() => {
    const slug = resolveSlug(qSlug);
    if (!isPublicSupabaseConfigured()) return;
    if (!slug) {
      const t = window.setTimeout(() => setLoading(false), 0);
      return () => window.clearTimeout(t);
    }

    let active = true;
    fetchPublicRestJson<MarketplaceProductRow[]>(
      `marketplace_detail_${slug}`,
      `marketplace_products?select=*&slug=eq.${encodeURIComponent(slug)}&published=eq.true&limit=1`,
      { ttlMs: 120_000, timeoutMs: 5000 },
    ).then(async (rows) => {
      if (!active) return;
      const p = rows?.[0] ?? null;
      setProduct(p);
      setLoading(false);
      if (p) {
        const rev = await fetchPublicRestJson<ProductReviewRow[]>(
          `marketplace_reviews_${p.id}`,
          `product_reviews?select=*&product_id=eq.${encodeURIComponent(p.id)}&approved=eq.true&order=created_at.desc`,
          { ttlMs: 120_000, timeoutMs: 4000 },
        );
        if (active && rev) setReviews(rev);
      }
    });

    return () => {
      active = false;
    };
  }, [qSlug]);

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-100" />
      </section>
    );
  }

  if (!product) {
    return (
      <section className="mx-auto max-w-xl px-4 pb-24 pt-36 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-950 text-cyan-accent">
          <PackageOpen className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-navy-950">Product not found</h1>
        <Link
          href="/marketplace"
          prefetch={false}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy-950 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Marketplace</span>
        </Link>
      </section>
    );
  }

  const priceText =
    product.pricing_model === "free"
      ? "Free"
      : product.pricing_model === "enterprise"
        ? "Custom / Enterprise"
        : formatMoneyMinor(
            currency === "INR" ? product.price_inr_paise : product.price_usd_cents,
            currency,
          );

  const schemaJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: product.name,
    applicationCategory: product.category,
    operatingSystem: (product.supported_platforms ?? []).join(", ") || "Web",
    softwareVersion: product.version,
    description: product.description,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJsonLd) }}
      />
      <section className="bg-navy-grid pb-16 pt-32 text-white lg:pt-36">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            dark
            items={[
              { label: "Home", href: "/" },
              { label: "Marketplace", href: "/marketplace" },
              { label: product.name },
            ]}
          />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-cyan-accent/15 px-3 py-1 font-mono text-[11px] font-semibold text-cyan-accent">
                  {product.category}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] text-slate-200">
                  {product.product_stage} · v{product.version}
                </span>
              </div>
              <h1 className="mt-4 font-display text-3xl font-bold sm:text-5xl">
                {product.name}
              </h1>
              <p className="mt-3 text-base text-slate-300 sm:text-lg">
                {product.tagline || product.description}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {product.demo_url && (
                  <a
                    href={product.demo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/8 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
                  >
                    <span>Live Demo</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-white/15 bg-navy-900/80 p-6 lg:col-span-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300">{product.license_type} License</span>
                <button
                  type="button"
                  onClick={() => setCurrency((c) => (c === "INR" ? "USD" : "INR"))}
                  className="rounded-md border border-white/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-cyan-accent"
                >
                  Switch to {currency === "INR" ? "USD" : "INR"}
                </button>
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-white">
                {priceText}
              </p>
              {product.purchasable ? (
                <div className="mt-4 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100">
                  <AlertCircle className="mb-1 h-4 w-4 text-amber-300" />
                  Online checkout activates once Razorpay / Stripe merchant credentials
                  are configured. No fake transactions are processed.
                </div>
              ) : (
                <Link
                  href={`/contact?service=${encodeURIComponent("SaaS Product Development")}`}
                  prefetch={false}
                  className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-electric-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  Request Access / Enquiry
                </Link>
              )}
              {product.support_info && (
                <p className="mt-4 text-xs text-slate-400">{product.support_info}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-12 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            {(["overview", "docs", "changelog", "faq", "reviews"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${
                  tab === t
                    ? "bg-navy-950 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === "overview" && (
            <div className="space-y-8">
              <p className="whitespace-pre-wrap text-base leading-relaxed text-slate-700">
                {product.description}
              </p>
              {product.features?.length > 0 && (
                <div>
                  <h2 className="font-display text-xl font-bold text-navy-950">Features</h2>
                  <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {product.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 rounded-xl border border-slate-200 bg-surface-light p-3.5 text-sm">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {product.technical_requirements && (
                <div>
                  <h2 className="font-display text-xl font-bold text-navy-950">Technical Requirements</h2>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                    {product.technical_requirements}
                  </p>
                </div>
              )}
            </div>
          )}

          {tab === "docs" && (
            <div className="rounded-2xl border border-slate-200 bg-surface-light p-6 whitespace-pre-wrap text-sm text-slate-700">
              {product.documentation_md || "Documentation will be published here with the release."}
            </div>
          )}

          {tab === "changelog" && (
            <div className="space-y-3">
              {(product.changelog ?? []).length === 0 ? (
                <p className="text-sm text-slate-500">No release changelog entries yet.</p>
              ) : (
                product.changelog.map((c, idx) => (
                  <div key={`${c.version}-${idx}`} className="rounded-2xl border border-slate-200 p-5">
                    <p className="font-mono text-xs font-bold text-electric-600">
                      v{c.version} · {c.date}
                    </p>
                    <p className="mt-1.5 text-sm text-slate-700">{c.notes}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "faq" && (
            <div className="space-y-3">
              {(product.faq_items ?? []).length === 0 ? (
                <p className="text-sm text-slate-500">No FAQs added yet.</p>
              ) : (
                product.faq_items.map((f) => (
                  <div key={f.question} className="rounded-2xl border border-slate-200 p-5">
                    <h3 className="font-display text-base font-bold text-navy-950">{f.question}</h3>
                    <p className="mt-1.5 text-sm text-slate-600">{f.answer}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === "reviews" && (
            <div className="space-y-3">
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No verified customer reviews yet. Only approved real reviews are displayed.
                </p>
              ) : (
                reviews.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-slate-200 p-5">
                    <p className="font-mono text-xs font-semibold text-electric-600">
                      {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}
                      {r.verified_purchase ? " · Verified Purchase" : ""}
                    </p>
                    {r.title && <h3 className="mt-1 font-display font-bold text-navy-950">{r.title}</h3>}
                    <p className="mt-1 text-sm text-slate-600">{r.body}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default function MarketplaceViewPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ProductDetailInner />
    </Suspense>
  );
}
