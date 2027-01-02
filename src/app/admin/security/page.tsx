"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { ProfileRow } from "@/types/database";
import type { AuthEventRow } from "@/types/ecosystem";

export default function AdminSecurityPage() {
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [events, setEvents] = useState<AuthEventRow[]>([]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    Promise.all([
      supabase.from("profiles").select("*").in("role", ["admin", "super_admin"]),
      supabase.from("auth_events").select("*").order("created_at", { ascending: false }).limit(30),
    ]).then(([p, e]) => {
      setProfiles((p.data as ProfileRow[]) ?? []);
      setEvents((e.data as AuthEventRow[]) ?? []);
    });
  }, []);

  return (
    <AdminShell title="Security Command Center" subtitle="Authorized administrators, security events, and access posture.">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-electric-600" />
            <h2 className="font-display text-lg font-bold text-navy-950">Privileged Accounts</h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-xs">
            {profiles.map((p) => (
              <li key={p.id} className="flex items-center justify-between rounded-xl bg-surface-light px-4 py-3">
                <span className="font-semibold text-navy-950">{p.full_name || p.id.slice(0, 8)}</span>
                <span className="rounded-full bg-navy-950 px-2.5 py-0.5 font-mono text-[10px] uppercase text-cyan-accent">{p.role}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-navy-950">Security Events</h2>
          {events.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No security events logged yet.</p>
          ) : (
            <ul className="mt-4 space-y-2 text-xs">
              {events.map((ev) => (
                <li key={ev.id} className="rounded-xl border border-slate-100 bg-surface-light px-3.5 py-2.5">
                  <span className="font-mono font-bold text-navy-950">{ev.event_type}</span>
                  <span className="ml-2 text-slate-500">{ev.severity} · {new Date(ev.created_at).toLocaleString("en-IN")}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
