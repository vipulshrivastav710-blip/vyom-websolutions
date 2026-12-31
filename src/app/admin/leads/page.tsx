"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Download, Search } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  LEAD_STATUSES,
  SERVICE_OPTIONS,
  csvEscapeCell,
} from "@/lib/validation/schemas";
import type { EnquiryRow } from "@/types/database";

function AdminLeadsInner() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("status");
  const validInitial =
    initialParam && (LEAD_STATUSES as readonly string[]).includes(initialParam)
      ? initialParam
      : "All";

  const [leads, setLeads] = useState<EnquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState(validInitial);
  const [serviceFilter, setServiceFilter] = useState("All");
  const [showArchived, setShowArchived] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    supabase
      .from("enquiries")
      .select(
        "id, name, business_name, email, phone, service, budget, message, consent_given, status, archived, private_notes, follow_up_at, created_at, updated_at",
      )
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setLeads((data as EnquiryRow[]) ?? []);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((lead) => {
      if (!showArchived && lead.archived) return false;
      if (statusFilter !== "All" && lead.status !== statusFilter) return false;
      if (serviceFilter !== "All" && lead.service !== serviceFilter) return false;
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.business_name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.service.toLowerCase().includes(q)
      );
    });
  }, [leads, query, statusFilter, serviceFilter, showArchived]);

  function exportCsv() {
    const headers = [
      "ID",
      "Name",
      "Business Name",
      "Email",
      "Phone",
      "Service",
      "Budget",
      "Status",
      "Archived",
      "Follow Up At",
      "Created At",
      "Message",
    ];
    const rows = filtered.map((l) =>
      [
        l.id,
        l.name,
        l.business_name,
        l.email,
        l.phone,
        l.service,
        l.budget,
        l.status,
        l.archived ? "Yes" : "No",
        l.follow_up_at ?? "",
        l.created_at,
        l.message,
      ]
        .map(csvEscapeCell)
        .join(","),
    );
    const csv = [headers.map(csvEscapeCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vyom-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AdminShell
      title="Leads & Enquiries"
      subtitle="Search, filter, update status, and export permitted enquiry records."
      actions={
        <button
          type="button"
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-950 hover:bg-slate-50 disabled:opacity-50 focus-ring"
        >
          <Download className="h-4 w-4 text-electric-600" aria-hidden="true" />
          <span>Export CSV ({filtered.length})</span>
        </button>
      }
    >
      <div className="mb-5 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, business, or email..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-electric-600 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm md:col-span-2"
        >
          <option value="All">All Statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm md:col-span-3"
        >
          <option value="All">All Services</option>
          {SERVICE_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-xs font-medium text-slate-600 md:col-span-2">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-electric-600"
          />
          <span>Show archived</span>
        </label>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <div className="h-48 animate-pulse bg-slate-50" />
        ) : filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            No matching enquiries found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-surface-light text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-5 py-3">Lead</th>
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Budget</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Follow-up</th>
                  <th className="px-5 py-3">Submitted</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-950">{lead.name}</p>
                      <p className="text-xs text-slate-500">
                        {lead.business_name ? `${lead.business_name} · ` : ""}
                        {lead.email}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-700">
                      {lead.service}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {lead.budget || "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded-full bg-surface-light px-2.5 py-0.5 font-mono text-[11px] font-medium text-navy-950">
                        {lead.status}
                        {lead.archived ? " (Archived)" : ""}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {lead.follow_up_at
                        ? new Date(lead.follow_up_at).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {new Date(lead.created_at).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/admin/leads/view?id=${encodeURIComponent(lead.id)}`}
                        className="rounded-lg bg-navy-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-900"
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}

export default function AdminLeadsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-light" />}>
      <AdminLeadsInner />
    </Suspense>
  );
}
