"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ClientRow } from "@/types/ecosystem";

export default function AdminClientsPage() {
  const [clients, setClients] = useState<ClientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [project, setProject] = useState("");
  const [email, setEmail] = useState("");

  async function load() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase.from("clients").select("*").order("created_at", { ascending: false });
    setClients((data as ClientRow[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase
      .from("clients")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setClients((data as ClientRow[]) ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function addClient(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase || name.trim().length < 2) return;
    await supabase.from("clients").insert({ name: name.trim(), company_name: company.trim(), project_name: project.trim(), email: email.trim() });
    setName("");
    setCompany("");
    setProject("");
    setEmail("");
    load();
  }

  async function remove(c: ClientRow) {
    if (!window.confirm(`Delete client record "${c.name}"?`)) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.from("clients").delete().eq("id", c.id);
    load();
  }

  return (
    <AdminShell title="Client Management" subtitle="Track client profiles, active delivery statuses, proposals, and invoices.">
      <form onSubmit={addClient} className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-5">
        <input required placeholder="Client name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        <input placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        <input placeholder="Project" value={project} onChange={(e) => setProject(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white">
          <Plus className="h-4 w-4" />
          <span>Add Client</span>
        </button>
      </form>
      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
        {loading ? (
          <div className="h-32 animate-pulse bg-slate-50" />
        ) : clients.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">No client records added yet.</p>
        ) : (
          clients.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <p className="font-display font-bold text-navy-950">{c.name} {c.company_name ? `· ${c.company_name}` : ""}</p>
                <p className="text-xs text-slate-500">{c.project_name || "No project"} · {c.email || "—"}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-surface-light px-2.5 py-0.5 font-mono text-[10px] uppercase">{c.delivery_status}</span>
                <button type="button" onClick={() => remove(c)} className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
}
