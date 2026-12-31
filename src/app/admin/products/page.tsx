"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { DEFAULT_BUSINESSOS } from "@/config/site";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { invalidateSiteSettingsCache } from "@/hooks/useSiteSettings";
import type {
  BusinessOsSettings,
  BusinessOsUpdate,
  FeatureStatus,
} from "@/types/database";

const FEATURE_STATUSES: FeatureStatus[] = [
  "Available",
  "Pilot",
  "In Development",
  "Planned",
];

export default function AdminProductsPage() {
  const [product, setProduct] = useState<BusinessOsSettings>(DEFAULT_BUSINESSOS);
  const [updates, setUpdates] = useState<BusinessOsUpdate[]>([]);
  const [newUpdateTitle, setNewUpdateTitle] = useState("");
  const [newUpdateSummary, setNewUpdateSummary] = useState("");
  const [newUpdateTag, setNewUpdateTag] = useState<BusinessOsUpdate["tag"]>("Development");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase
      .from("site_settings")
      .select("setting_key, setting_value")
      .in("setting_key", ["businessos_product", "businessos_updates"])
      .then(({ data }) => {
        for (const row of data ?? []) {
          if (row.setting_key === "businessos_product" && row.setting_value) {
            setProduct({
              ...DEFAULT_BUSINESSOS,
              ...(row.setting_value as Partial<BusinessOsSettings>),
            });
          }
          if (row.setting_key === "businessos_updates" && Array.isArray(row.setting_value)) {
            setUpdates(row.setting_value as BusinessOsUpdate[]);
          }
        }
        setLoading(false);
      });
  }, []);

  async function saveAll() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setSaving(true);
    setNotice(null);
    setError(null);

    const [pRes, uRes] = await Promise.all([
      supabase
        .from("site_settings")
        .upsert(
          { setting_key: "businessos_product", setting_value: product },
          { onConflict: "setting_key" },
        ),
      supabase
        .from("site_settings")
        .upsert(
          { setting_key: "businessos_updates", setting_value: updates },
          { onConflict: "setting_key" },
        ),
    ]);

    setSaving(false);
    if (pRes.error || uRes.error) {
      setError(pRes.error?.message ?? uRes.error?.message ?? "Save failed.");
      return;
    }
    invalidateSiteSettingsCache();
    setNotice("VYOM BusinessOS configuration and updates saved.");
  }

  function addUpdate() {
    if (!newUpdateTitle.trim() || !newUpdateSummary.trim()) return;
    const item: BusinessOsUpdate = {
      id: `upd-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      title: newUpdateTitle.trim(),
      summary: newUpdateSummary.trim(),
      tag: newUpdateTag,
    };
    setUpdates([item, ...updates]);
    setNewUpdateTitle("");
    setNewUpdateSummary("");
  }

  return (
    <AdminShell
      title="Products — VYOM BusinessOS"
      subtitle="Update product messaging, pilot availability, module statuses, and release updates."
      actions={
        <button
          type="button"
          onClick={saveAll}
          disabled={saving || loading}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Save Changes</span>
        </button>
      }
    >
      {notice && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
          {error}
        </p>
      )}

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      ) : (
        <div className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-navy-950">
              Overview &amp; Pilot Access
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-slate-600">Product Stage Badge</label>
                <input
                  value={product.stage}
                  onChange={(e) => setProduct({ ...product, stage: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 pb-2 text-sm font-medium text-navy-950">
                  <input
                    type="checkbox"
                    checked={product.pilot_open}
                    onChange={(e) => setProduct({ ...product, pilot_open: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-electric-600"
                  />
                  <span>Pilot registration open</span>
                </label>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Tagline</label>
              <input
                value={product.tagline}
                onChange={(e) => setProduct({ ...product, tagline: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Summary</label>
              <textarea
                rows={3}
                value={product.summary}
                onChange={(e) => setProduct({ ...product, summary: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-navy-950">
              Module Status Matrix
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {product.modules.map((mod, idx) => (
                <div key={mod.key} className="rounded-xl border border-slate-200 bg-surface-light p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      value={mod.title}
                      onChange={(e) => {
                        const modules = [...product.modules];
                        modules[idx] = { ...mod, title: e.target.value };
                        setProduct({ ...product, modules });
                      }}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold"
                    />
                    <select
                      value={mod.status}
                      onChange={(e) => {
                        const modules = [...product.modules];
                        modules[idx] = { ...mod, status: e.target.value as FeatureStatus };
                        setProduct({ ...product, modules });
                      }}
                      className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                    >
                      {FEATURE_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    value={mod.description}
                    onChange={(e) => {
                      const modules = [...product.modules];
                      modules[idx] = { ...mod, description: e.target.value };
                      setProduct({ ...product, modules });
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-navy-950">
              Product Updates
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <input
                placeholder="Update title"
                value={newUpdateTitle}
                onChange={(e) => setNewUpdateTitle(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-5"
              />
              <select
                value={newUpdateTag}
                onChange={(e) => setNewUpdateTag(e.target.value as BusinessOsUpdate["tag"])}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-2"
              >
                <option value="Development">Development</option>
                <option value="Milestone">Milestone</option>
                <option value="Pilot">Pilot</option>
                <option value="Notice">Notice</option>
              </select>
              <input
                placeholder="Brief factual summary"
                value={newUpdateSummary}
                onChange={(e) => setNewUpdateSummary(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-4"
              />
              <button
                type="button"
                onClick={addUpdate}
                className="inline-flex items-center justify-center rounded-xl bg-electric-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 sm:col-span-1"
                aria-label="Add update"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Remember to click &ldquo;Save Changes&rdquo; above after adding or removing updates.
            </p>

            {updates.length > 0 && (
              <ul className="mt-4 space-y-2.5">
                {updates.map((upd) => (
                  <li
                    key={upd.id}
                    className="flex items-start justify-between gap-4 rounded-xl border border-slate-100 bg-surface-light px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-navy-950">
                        {upd.title}{" "}
                        <span className="ml-1 font-mono text-[10px] text-electric-600">
                          [{upd.tag} · {upd.date}]
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">{upd.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setUpdates(updates.filter((u) => u.id !== upd.id))}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      aria-label="Remove update"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </AdminShell>
  );
}
