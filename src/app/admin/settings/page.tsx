"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  DEFAULT_BRAND,
  DEFAULT_CONTACT,
  DEFAULT_HOMEPAGE,
  DEFAULT_SOCIAL,
} from "@/config/site";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { invalidateSiteSettingsCache } from "@/hooks/useSiteSettings";
import type {
  BrandSettings,
  ContactSettings,
  HomepageSettings,
  SeoSettings,
  SocialSettings,
} from "@/types/database";

const DEFAULT_SEO: SeoSettings = {
  title_template: "%s | VYOM Websolutions",
  default_title: "VYOM Websolutions — AI, SaaS & Software Development",
  default_description:
    "VYOM Websolutions builds intelligent digital experiences, AI-powered solutions, workflow automation, and business software for Indian MSMEs and startups.",
  default_og_image: "/images/og-default.svg",
};

export default function AdminSettingsPage() {
  const [brand, setBrand] = useState<BrandSettings>(DEFAULT_BRAND);
  const [contact, setContact] = useState<ContactSettings>(DEFAULT_CONTACT);
  const [social, setSocial] = useState<SocialSettings>(DEFAULT_SOCIAL);
  const [seo, setSeo] = useState<SeoSettings>(DEFAULT_SEO);
  const [homepage, setHomepage] = useState<HomepageSettings>(DEFAULT_HOMEPAGE);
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
      .in("setting_key", ["brand", "contact", "social", "seo", "homepage"])
      .then(({ data }) => {
        for (const row of data ?? []) {
          const val = row.setting_value as Record<string, unknown>;
          if (!val || typeof val !== "object") continue;
          if (row.setting_key === "brand") setBrand({ ...DEFAULT_BRAND, ...(val as Partial<BrandSettings>) });
          if (row.setting_key === "contact") setContact({ ...DEFAULT_CONTACT, ...(val as Partial<ContactSettings>) });
          if (row.setting_key === "social") setSocial({ ...DEFAULT_SOCIAL, ...(val as Partial<SocialSettings>) });
          if (row.setting_key === "seo") setSeo({ ...DEFAULT_SEO, ...(val as Partial<SeoSettings>) });
          if (row.setting_key === "homepage") setHomepage({ ...DEFAULT_HOMEPAGE, ...(val as Partial<HomepageSettings>) });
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

    const cleanContact: ContactSettings = {
      ...contact,
      whatsapp_number: contact.whatsapp_number.replace(/\D/g, ""),
    };

    const payload = [
      { setting_key: "brand", setting_value: brand },
      { setting_key: "contact", setting_value: cleanContact },
      { setting_key: "social", setting_value: social },
      { setting_key: "seo", setting_value: seo },
      { setting_key: "homepage", setting_value: homepage },
    ];

    const { error: updErr } = await supabase
      .from("site_settings")
      .upsert(payload, { onConflict: "setting_key" });

    setSaving(false);
    if (updErr) {
      setError(updErr.message);
      return;
    }
    setContact(cleanContact);
    invalidateSiteSettingsCache();
    setNotice("Settings saved. Public site updates immediately on next page load.");
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-electric-600 focus:outline-none";

  return (
    <AdminShell
      title="Site Settings"
      subtitle="Update brand identity, contact email, WhatsApp number, social links, SEO defaults, and homepage copy without code edits."
      actions={
        <button
          type="button"
          onClick={saveAll}
          disabled={saving || loading}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Save All Settings</span>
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
        <div className="h-80 animate-pulse rounded-2xl bg-white" />
      ) : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-navy-950">
              Business Contact &amp; WhatsApp
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Only enter verified contact details. Leave WhatsApp blank until your number is confirmed.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-slate-600">Business Email</label>
                <input
                  type="email"
                  value={contact.email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  placeholder="verified-email@domain.com"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">
                  WhatsApp Number (digits only, incl. country code e.g. 91XXXXXXXXXX)
                </label>
                <input
                  value={contact.whatsapp_number}
                  onChange={(e) => setContact({ ...contact, whatsapp_number: e.target.value })}
                  placeholder="91..."
                  className={`${inputClass} font-mono`}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Response Window</label>
                <input
                  value={contact.response_window}
                  onChange={(e) => setContact({ ...contact, response_window: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Availability Hours</label>
                <input
                  value={contact.availability}
                  onChange={(e) => setContact({ ...contact, availability: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-navy-950">Brand Identity</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-slate-600">Brand Name</label>
                <input
                  value={brand.name}
                  onChange={(e) => setBrand({ ...brand, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Tagline</label>
                <input
                  value={brand.tagline}
                  onChange={(e) => setBrand({ ...brand, tagline: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-slate-600">Office / Presence Note</label>
                <input
                  value={brand.office_note}
                  onChange={(e) => setBrand({ ...brand, office_note: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-slate-600">Legal Status Notice</label>
                <input
                  value={brand.legal_notice}
                  onChange={(e) => setBrand({ ...brand, legal_notice: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-navy-950">Homepage Content</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-600">Hero Heading</label>
                <input
                  value={homepage.hero_heading}
                  onChange={(e) => setHomepage({ ...homepage, hero_heading: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Hero Subheading</label>
                <textarea
                  rows={2}
                  value={homepage.hero_subheading}
                  onChange={(e) => setHomepage({ ...homepage, hero_subheading: e.target.value })}
                  className={inputClass}
                />
              </div>
              <label className="flex items-center gap-2 text-sm font-medium text-navy-950">
                <input
                  type="checkbox"
                  checked={homepage.announcement_enabled}
                  onChange={(e) =>
                    setHomepage({ ...homepage, announcement_enabled: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300 text-electric-600"
                />
                <span>Show top announcement bar</span>
              </label>
              {homepage.announcement_enabled && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    placeholder="Announcement text"
                    value={homepage.announcement_text}
                    onChange={(e) =>
                      setHomepage({ ...homepage, announcement_text: e.target.value })
                    }
                    className={inputClass}
                  />
                  <input
                    placeholder="/products/businessos"
                    value={homepage.announcement_href}
                    onChange={(e) =>
                      setHomepage({ ...homepage, announcement_href: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-navy-950">Social Links</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(["linkedin", "github", "x", "instagram", "youtube"] as const).map((k) => (
                <div key={k}>
                  <label className="text-xs font-medium uppercase text-slate-600">{k}</label>
                  <input
                    type="url"
                    value={social[k]}
                    onChange={(e) => setSocial({ ...social, [k]: e.target.value })}
                    placeholder="https://"
                    className={inputClass}
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-navy-950">SEO Defaults</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-600">Default Title</label>
                <input
                  value={seo.default_title}
                  onChange={(e) => setSeo({ ...seo, default_title: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Default Description</label>
                <textarea
                  rows={2}
                  value={seo.default_description}
                  onChange={(e) => setSeo({ ...seo, default_description: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          </section>
        </div>
      )}
    </AdminShell>
  );
}
