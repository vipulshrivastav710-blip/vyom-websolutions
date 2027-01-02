"use client";

import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { invalidateMarketplaceCache } from "@/components/sections/MarketplaceCatalog";
import { formatMoneyMinor } from "@/config/ecosystem";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/validation/schemas";
import {
  MARKETPLACE_CATEGORIES,
  type MarketplaceCategory,
  type MarketplaceProductRow,
  type PricingModel,
  type ProductStage,
} from "@/types/ecosystem";

export default function AdminMarketplacePage() {
  const [products, setProducts] = useState<MarketplaceProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<MarketplaceCategory>(MARKETPLACE_CATEGORIES[0]);
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [pricingModel, setPricingModel] = useState<PricingModel>("free");
  const [priceInr, setPriceInr] = useState("0");
  const [priceUsd, setPriceUsd] = useState("0");
  const [version, setVersion] = useState("0.1.0");
  const [stage, setStage] = useState<ProductStage>("In Development");
  const [published, setPublished] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase.from("marketplace_products").select("*").order("created_at", { ascending: false });
    setProducts((data as MarketplaceProductRow[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase
      .from("marketplace_products")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setProducts((data as MarketplaceProductRow[]) ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function createProduct(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: err } = await supabase.from("marketplace_products").insert({
      name: name.trim(),
      slug: slugify(slug || name),
      category,
      tagline: tagline.trim(),
      description: description.trim(),
      pricing_model: pricingModel,
      price_inr_paise: Math.round((Number(priceInr) || 0) * 100),
      price_usd_cents: Math.round((Number(priceUsd) || 0) * 100),
      version: version.trim() || "0.1.0",
      product_stage: stage,
      published,
      purchasable: false, // Merchant credentials must be configured first
    });
    if (err) {
      setError(err.message);
      return;
    }
    invalidateMarketplaceCache();
    setShowForm(false);
    setName("");
    setSlug("");
    setTagline("");
    setDescription("");
    load();
  }

  async function togglePublish(p: MarketplaceProductRow) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.from("marketplace_products").update({ published: !p.published }).eq("id", p.id);
    invalidateMarketplaceCache();
    load();
  }

  async function remove(p: MarketplaceProductRow) {
    if (!window.confirm(`Delete marketplace product "${p.name}"?`)) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.from("marketplace_products").delete().eq("id", p.id);
    invalidateMarketplaceCache();
    load();
  }

  return (
    <AdminShell
      title="Marketplace Products"
      subtitle="Manage commercial & free digital products separately from GitHub portfolio projects."
      actions={
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white hover:bg-electric-600"
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? "Cancel" : "New Product"}</span>
        </button>
      }
    >
      {error && <p className="mb-4 rounded-xl bg-rose-50 px-4 py-2.5 text-xs text-rose-800">{error}</p>}

      {showForm && (
        <form onSubmit={createProduct} className="mb-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input required placeholder="Product name" value={name} onChange={(e) => { setName(e.target.value); setSlug(slugify(e.target.value)); }} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <input required placeholder="url-slug" value={slug} onChange={(e) => setSlug(slugify(e.target.value))} className="rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm" />
            <select value={category} onChange={(e) => setCategory(e.target.value as MarketplaceCategory)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {MARKETPLACE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <input placeholder="Tagline" value={tagline} onChange={(e) => setTagline(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <textarea required rows={3} placeholder="Detailed product description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <select value={pricingModel} onChange={(e) => setPricingModel(e.target.value as PricingModel)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs">
              <option value="free">Free</option>
              <option value="paid">Paid</option>
              <option value="subscription">Subscription</option>
              <option value="lifetime">Lifetime</option>
              <option value="enterprise">Enterprise</option>
            </select>
            <input type="number" min="0" value={priceInr} onChange={(e) => setPriceInr(e.target.value)} placeholder="INR ₹" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            <input type="number" min="0" value={priceUsd} onChange={(e) => setPriceUsd(e.target.value)} placeholder="USD $" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            <input value={version} onChange={(e) => setVersion(e.target.value)} placeholder="0.1.0" className="rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs" />
            <select value={stage} onChange={(e) => setStage(e.target.value as ProductStage)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs">
              <option value="Available">Available</option>
              <option value="Beta">Beta</option>
              <option value="Pilot">Pilot</option>
              <option value="In Development">In Development</option>
              <option value="Planned">Planned</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-navy-950">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <span>Publish on /marketplace</span>
          </label>
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white">
            <Save className="h-4 w-4" />
            <span>Save Product</span>
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
        {loading ? (
          <div className="h-36 animate-pulse bg-slate-50" />
        ) : products.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">No marketplace products published yet.</p>
        ) : (
          products.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="font-display text-lg font-bold text-navy-950">{p.name} <span className="font-mono text-xs text-slate-400">v{p.version}</span></p>
                <p className="text-xs text-slate-500">{p.category} · {formatMoneyMinor(p.price_inr_paise, "INR")} / {formatMoneyMinor(p.price_usd_cents, "USD")} · {p.product_stage}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => togglePublish(p)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold">
                  {p.published ? "Unpublish" : "Publish"}
                </button>
                <button type="button" onClick={() => remove(p)} className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
}
