"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Archive, ArrowLeft, CheckCircle2, Loader2, Save, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { LEAD_STATUSES } from "@/lib/validation/schemas";
import type { EnquiryRow, LeadStatus } from "@/types/database";

function resolveLeadId(qId: string): string {
  if (qId) return qId;
  if (typeof window !== "undefined") {
    const match = window.location.pathname.match(/^\/admin\/leads\/([^/]+)\/?$/);
    if (match?.[1] && match[1] !== "view") {
      return decodeURIComponent(match[1]);
    }
  }
  return "";
}

function LeadDetailInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const qId = searchParams.get("id")?.trim() ?? "";
  const [lead, setLead] = useState<EnquiryRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<LeadStatus>("New");
  const [privateNotes, setPrivateNotes] = useState("");
  const [followUpAt, setFollowUpAt] = useState("");
  const [archived, setArchived] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const targetId = resolveLeadId(qId);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    if (!targetId) {
      const t = window.setTimeout(() => setLoading(false), 0);
      return () => window.clearTimeout(t);
    }

    let active = true;
    supabase
      .from("enquiries")
      .select(
        "id, name, business_name, email, phone, service, budget, message, consent_given, status, archived, private_notes, follow_up_at, created_at, updated_at",
      )
      .eq("id", targetId)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        const row = data as EnquiryRow | null;
        setLead(row);
        if (row) {
          setStatus(row.status);
          setPrivateNotes(row.private_notes ?? "");
          setArchived(Boolean(row.archived));
          setFollowUpAt(
            row.follow_up_at ? new Date(row.follow_up_at).toISOString().slice(0, 10) : "",
          );
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [qId]);

  async function saveChanges() {
    if (!lead) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setSaving(true);
    setError(null);
    setNotice(null);

    const { error: updErr } = await supabase
      .from("enquiries")
      .update({
        status,
        private_notes: privateNotes,
        archived,
        follow_up_at: followUpAt ? new Date(`${followUpAt}T10:00:00+05:30`).toISOString() : null,
      })
      .eq("id", lead.id);

    setSaving(false);
    if (updErr) {
      setError(updErr.message);
      return;
    }
    setNotice("Lead updated and recorded in audit log.");
  }

  async function deleteLead() {
    if (!lead) return;
    if (!window.confirm(`Permanently delete enquiry from ${lead.name}?`)) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: delErr } = await supabase.from("enquiries").delete().eq("id", lead.id);
    if (delErr) {
      setError(delErr.message);
      return;
    }
    router.replace("/admin/leads");
  }

  return (
    <AdminShell
      title={lead ? lead.name : "Lead Details"}
      subtitle={lead ? `${lead.service} · Submitted ${new Date(lead.created_at).toLocaleString("en-IN")}` : undefined}
      actions={
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-950 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Leads</span>
        </Link>
      }
    >
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      ) : !lead ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          Enquiry record not found.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Full Name</p>
                <p className="font-semibold text-navy-950">{lead.name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Business Name</p>
                <p className="font-semibold text-navy-950">{lead.business_name || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <a href={`mailto:${lead.email}`} className="font-medium text-electric-600 hover:underline">
                  {lead.email}
                </a>
              </div>
              <div>
                <p className="text-xs text-slate-500">Phone</p>
                <p className="font-medium text-navy-950">{lead.phone || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Service</p>
                <p className="font-medium text-navy-950">{lead.service}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Budget Range</p>
                <p className="font-medium text-navy-950">{lead.budget || "—"}</p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Project Description
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                {lead.message}
              </p>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-bold text-navy-950">
              Pipeline &amp; Follow-up
            </h2>

            {notice && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>{notice}</span>
              </div>
            )}
            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                {error}
              </p>
            )}

            <div>
              <label htmlFor="lead-status" className="text-xs font-medium text-slate-600">
                Lead Status
              </label>
              <select
                id="lead-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as LeadStatus)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="lead-followup" className="text-xs font-medium text-slate-600">
                Follow-up Date
              </label>
              <input
                id="lead-followup"
                type="date"
                value={followUpAt}
                onChange={(e) => setFollowUpAt(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="lead-notes" className="text-xs font-medium text-slate-600">
                Private Admin Notes
              </label>
              <textarea
                id="lead-notes"
                rows={5}
                value={privateNotes}
                onChange={(e) => setPrivateNotes(e.target.value)}
                placeholder="Internal call notes, proposal links, or next steps..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={archived}
                onChange={(e) => setArchived(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-electric-600"
              />
              <Archive className="h-3.5 w-3.5 text-slate-500" />
              <span>Archive this lead</span>
            </label>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={saveChanges}
                disabled={saving}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-navy-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-60"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span>Save Changes</span>
              </button>
              <button
                type="button"
                onClick={deleteLead}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

export default function AdminLeadViewPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-light" />}>
      <LeadDetailInner />
    </Suspense>
  );
}
