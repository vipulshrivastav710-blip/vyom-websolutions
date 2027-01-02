"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  GitCompareArrows,
  PackageOpen,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  MARKETPLACE_CATEGORIES,
  type MarketplaceProductRow,
} from "@/types/ecosystem";
import { formatMoneyMinor } from "@/config/ecosystem";
import {
  fetchPublicRestJson,
  invalidatePublicCache,
  isPublicSupabaseConfigured,
  readCachedValue,
} from "@/lib/supabase/public-rest";

export const MARKETPLACE_CACHE_KEY = "marketplace_products_list";

export function invalidateMarketplaceCache() {
  invalidatePublicCache("marketplace_");
}

function priceLabel(p: MarketplaceProductRow, currency: "INR" | "USD"): string {
  if (p.pricing_model === "free") return "Free";
  if (p.pricing_model === "enterprise") return "Custom / Enterprise";
  const minor = currency === "INR" ? p.price_inr_paise : p.price_usd_cents;
  if (minor <= 0) return "Pricing TBD";
  const formatted = formatMoneyMinor(minor, currency);
  if (p.pricing_model === "subscription") {
    return `${formatted}/${p.billing_interval === "yearly" ? "yr" : "mo"}`;
  }
  return p.pricing_model === "lifetime" ? `${formatted} lifetime` : formatted;
}

export function MarketplaceCatalog() {
  const [products, setProducts] = useState<MarketplaceProductRow[]>([]);
  const [loading, setLoading] = useState<boolean>(() => isPublicSupabaseConfigured());
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [pricingFilter, setPricingFilter] = useState("All");
  const [sortBy, setSortBy] = useState<"featured" | "newest" | "price_asc">("featured");
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const cached = readCachedValue<MarketplaceProductRow[]>(MARKETPLACE_CACHE_KEY);
    if (cached?.data) {
      const t = window.setTimeout(() => {
        if (!active) return;
        setProducts(cached.data);
        setLoading(false);
      }, 0);
      if (Date.now() - cached.timestamp < 120_000) {
        return () => {
          active = false;
          window.clearTimeout(t);
        };
      }
    }

    fetchPublicRestJson<MarketplaceProductRow[]>(
      MARKETPLACE_CACHE_KEY,
      "marketplace_products?select=id,name,slug,tagline,description,category,logo_url,screenshot_urls,features,supported_platforms,version,pricing_model,license_type,price_inr_paise,price_usd_cents,billing_interval,product_stage,purchasable,featured,created_at&published=eq.true&order=featured.desc,created_at.desc",
      { ttlMs: 120_000, timeoutMs: 4500 },
    ).then((rows) => {
      if (!active) return;
      if (rows) setProducts(rows);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (pricingFilter !== "All" && p.pricing_model !== pricingFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
    if (sortBy === "newest") {
      return [...list].sort((a, b) => b.created_at.localeCompare(a.created_at));
    }
    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => {
        const av = currency === "INR" ? a.price_inr_paise : a.price_usd_cents;
        const bv = currency === "INR" ? b.price_inr_paise : b.price_usd_cents;
        return av - bv;
      });
    }
    return list;
  }, [products, query, category, pricingFilter, sortBy, currency]);

  const compareItems = useMemo(
    () => products.filter((p) => compareIds.includes(p.id)),
    [products, compareIds],
  );

  function toggleCompare(id: string) {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length >= 3
          ? [...prev.slice(1), id]
          : [...prev, id],
    );
  }

  return (
    <div className="space-y-8">
      {/* Search, Currency, Filters */}
      <div className="rounded-2xl border border-slate-200 bg-surface-light p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, AI agents, templates…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-electric-600 focus:outline-none"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm md:col-span-3"
          >
            <option value="All">All 12 Categories</option>
            {MARKETPLACE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={pricingFilter}
            onChange={(e) => setPricingFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm md:col-span-2"
          >
            <option value="All">All Licenses</option>
            <option value="free">Free</option>
            <option value="paid">One-time Paid</option>
            <option value="subscription">Subscription</option>
            <option value="lifetime">Lifetime</option>
            <option value="enterprise">Enterprise</option>
          </select>
          <div className="flex gap-2 md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "featured" | "newest" | "price_asc")}
              className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price_asc">Price ↑</option>
            </select>
            <button
              type="button"
              onClick={() => setCurrency((c) => (c === "INR" ? "USD" : "INR"))}
              className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-bold text-navy-950 hover:bg-slate-50"
            >
              {currency}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["All", ...MARKETPLACE_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                category === cat
                  ? "bg-navy-950 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid or Honest Empty State */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-surface-light p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-950 text-cyan-accent">
            <PackageOpen className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-2xl font-bold text-navy-950">
            {products.length === 0
              ? "Marketplace listings launching soon"
              : "No matching products found"}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
            {products.length === 0
              ? "We never populate fake products, fake reviews, or simulated checkouts. Commercial releases published from the VYOM Command Center will appear here once ready for evaluation and verified licensing."
              : "Try clearing your search or selecting another category."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/products/businessos"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-electric-600"
            >
              <Sparkles className="h-4 w-4 text-cyan-accent" />
              <span>Preview MSME BusinessOS</span>
            </Link>
            <Link
              href="/portfolio"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-slate-50"
            >
              <span>View GitHub Portfolio</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => {
            const comparing = compareIds.includes(product.id);
            return (
              <article
                key={product.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-md bg-surface-light px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-electric-600">
                    {product.category}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] font-medium text-slate-700">
                    {product.product_stage}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-navy-950">
                  {product.name}
                </h3>
                <p className="mt-1.5 flex-1 text-sm text-slate-600">
                  {product.tagline || product.description.slice(0, 140)}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="font-display text-lg font-bold text-navy-950">
                      {priceLabel(product, currency)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      v{product.version} · {product.license_type}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCompare(product.id)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                        comparing
                          ? "border-electric-600 bg-blue-50 text-electric-600"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {comparing ? <Check className="h-3.5 w-3.5" /> : "Compare"}
                    </button>
                    <Link
                      href={`/marketplace/view?slug=${encodeURIComponent(product.slug)}`}
                      prefetch={false}
                      className="inline-flex items-center gap-1 rounded-lg bg-navy-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-electric-600"
                    >
                      <span>View</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Compare floating bar */}
      {compareItems.length >= 2 && (
        <div className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-navy-950 px-5 py-3 text-white shadow-2xl">
          <GitCompareArrows className="h-4 w-4 text-cyan-accent" />
          <span className="text-xs font-medium">{compareItems.length} selected</span>
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="rounded-lg bg-electric-600 px-3 py-1.5 text-xs font-semibold hover:bg-blue-500"
          >
            Compare
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            className="rounded-lg p-1 text-slate-300 hover:bg-white/10"
            aria-label="Clear comparison"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Comparison Modal */}
      {compareOpen && compareItems.length >= 2 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-4xl overflow-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-navy-950">
                Product Comparison ({currency})
              </h2>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="py-2 pr-4 text-slate-500">Attribute</th>
                  {compareItems.map((p) => (
                    <th key={p.id} className="py-2 px-3 font-display text-sm font-bold text-navy-950">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-slate-600">Category</td>
                  {compareItems.map((p) => <td key={p.id} className="py-2.5 px-3">{p.category}</td>)}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-slate-600">Price</td>
                  {compareItems.map((p) => <td key={p.id} className="py-2.5 px-3 font-semibold">{priceLabel(p, currency)}</td>)}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-slate-600">License</td>
                  {compareItems.map((p) => <td key={p.id} className="py-2.5 px-3">{p.license_type}</td>)}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-slate-600">Stage / Version</td>
                  {compareItems.map((p) => <td key={p.id} className="py-2.5 px-3">{p.product_stage} (v{p.version})</td>)}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-slate-600">Key Features</td>
                  {compareItems.map((p) => (
                    <td key={p.id} className="py-2.5 px-3">
                      {(p.features ?? []).slice(0, 4).join(" · ") || "—"}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
