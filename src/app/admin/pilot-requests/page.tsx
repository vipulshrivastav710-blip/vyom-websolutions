"use client";

import { useEffect, useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { PILOT_STATUSES, csvEscapeCell } from "@/lib/validation/schemas";
import type { PilotRequestRow, PilotStatus } from "@/types/database";

export default function AdminPilotRequestsPage() {
  const [rows, setRows] = useState<PilotRequestRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("pilot_requests")
      .select(
        "id, name, business_name, email, phone, business_category, requirements, consent_given, status, private_notes, created_at, updated_at",
      )
      .order("created_at", { ascending: false });
    setRows((data as PilotRequestRow[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase
      .from("pilot_requests")
      .select(
        "id, name, business_name, email, phone, business_category, requirements, consent_given, status, private_notes, created_at, updated_at",
      )
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setRows((data as PilotRequestRow[]) ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(id: string, status: PilotStatus) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.from("pilot_requests").update({ status }).eq("id", id);
    load();
  }

  async function remove(row: PilotRequestRow) {
    if (!window.confirm(`Delete pilot request from ${row.business_name}?`)) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.from("pilot_requests").delete().eq("id", row.id);
    load();
  }

  function exportCsv() {
    const headers = ["Name", "Business", "Email", "Phone", "Category", "Status", "Requirements", "Created At"];
    const body = rows.map((r) =>
      [r.name, r.business_name, r.email, r.phone, r.business_category, r.status, r.requirements, r.created_at]
        .map(csvEscapeCell)
        .join(","),
    );
    const blob = new Blob([[headers.map(csvEscapeCell).join(","), ...body].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vyom-pilot-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AdminShell
      title="BusinessOS Pilot Requests"
      subtitle="Early-access applications submitted via /products/businessos."
      actions={
        <button
          type="button"
          onClick={exportCsv}
          disabled={rows.length === 0}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-950 hover:bg-slate-50 disabled:opacity-50"
        >
          <Download className="h-4 w-4 text-electric-600" />
          <span>Export CSV</span>
        </button>
      }
    >
      <div className="space-y-4">
        {loading ? (
          <div className="h-40 animate-pulse rounded-2xl bg-white" />
        ) : rows.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No pilot access requests received yet.
          </p>
        ) : (
          rows.map((row) => (
            <div
              key={row.id}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <h3 className="font-display text-lg font-bold text-navy-950">
                    {row.business_name}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {row.name} ·{" "}
                    <a href={`mailto:${row.email}`} className="text-electric-600 hover:underline">
                      {row.email}
                    </a>
                    {row.phone ? ` · ${row.phone}` : ""}
                  </p>
                  <span className="mt-2 inline-block rounded-md bg-surface-light px-2 py-0.5 font-mono text-[11px] text-navy-950">
                    {row.business_category}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={row.status}
                    onChange={(e) => updateStatus(row.id, e.target.value as PilotStatus)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
                  >
                    {PILOT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => remove(row)}
                    className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                    aria-label="Delete request"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm text-slate-700">
                {row.requirements}
              </p>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
}
