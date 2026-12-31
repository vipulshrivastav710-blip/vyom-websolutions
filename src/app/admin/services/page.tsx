"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { invalidateSiteSettingsCache } from "@/hooks/useSiteSettings";
import type { ServiceCatalogItem } from "@/types/database";

export default function AdminServicesPage() {
  const [items, setItems] = useState<ServiceCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase
      .from("site_settings")
      .select("setting_value")
      .eq("setting_key", "services_catalog")
      .maybeSingle()
      .then(({ data }) => {
        if (Array.isArray(data?.setting_value)) {
          setItems(data.setting_value as ServiceCatalogItem[]);
        }
        setLoading(false);
      });
  }, []);

  async function saveCatalog() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setSaving(true);
    setNotice(null);
    setError(null);

    const { error: updErr } = await supabase
      .from("site_settings")
      .upsert(
        { setting_key: "services_catalog", setting_value: items },
        { onConflict: "setting_key" },
      );

    setSaving(false);
    if (updErr) {
      setError(updErr.message);
      return;
    }
    invalidateSiteSettingsCache();
    setNotice("Services catalog saved to Supabase.");
  }

  return (
    <AdminShell
      title="Services Catalog"
      subtitle="Manage editable service titles, summaries, and visibility flags stored in site_settings."
      actions={
        <button
          type="button"
          onClick={saveCatalog}
          disabled={saving || loading}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Save Services</span>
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
        <div className="h-48 animate-pulse rounded-2xl bg-white" />
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div
              key={item.slug}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="mb-3 flex items-center justify-between gap-4">
                <span className="font-mono text-xs text-electric-600">
                  /services/{item.slug}
                </span>
                <label className="flex items-center gap-2 text-xs font-semibold text-navy-950">
                  <input
                    type="checkbox"
                    checked={item.enabled}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...item, enabled: e.target.checked };
                      setItems(next);
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-electric-600"
                  />
                  <span>Enabled</span>
                </label>
              </div>
              <input
                value={item.title}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, title: e.target.value };
                  setItems(next);
                }}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-navy-950"
              />
              <textarea
                rows={2}
                value={item.short_description}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, short_description: e.target.value };
                  setItems(next);
                }}
                className="mt-3 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-700"
              />
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
