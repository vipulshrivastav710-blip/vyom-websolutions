"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  FolderKanban,
  Inbox,
  Mail,
  Plus,
  Sparkles,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AuditLogRow, EnquiryRow } from "@/types/database";

interface DashboardMetrics {
  totalEnquiries: number;
  newEnquiries: number;
  pendingFollowUps: number;
  contactMessages: number;
  pilotRequests: number;
  publishedProjects: number;
}

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalEnquiries: 0,
    newEnquiries: 0,
    pendingFollowUps: 0,
    contactMessages: 0,
    pilotRequests: 0,
    publishedProjects: 0,
  });
  const [recentLeads, setRecentLeads] = useState<EnquiryRow[]>([]);
  const [recentActivity, setRecentActivity] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    Promise.all([
      supabase.from("enquiries").select("id", { count: "exact", head: true }),
      supabase
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .eq("status", "New")
        .eq("archived", false),
      supabase
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .not("follow_up_at", "is", null)
        .eq("archived", false)
        .not("status", "in", '("Converted","Lost")'),
      supabase.from("messages").select("id", { count: "exact", head: true }),
      supabase.from("pilot_requests").select("id", { count: "exact", head: true }),
      supabase
        .from("projects")
        .select("id", { count: "exact", head: true })
        .eq("published", true),
      supabase
        .from("enquiries")
        .select(
          "id, name, business_name, email, phone, service, budget, message, consent_given, status, archived, private_notes, follow_up_at, created_at, updated_at",
        )
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("audit_logs")
        .select("id, actor_id, action, resource_type, resource_id, metadata, created_at")
        .order("created_at", { ascending: false })
        .limit(8),
    ]).then(([tot, nw, fu, msgs, pilots, projs, leadsRes, auditRes]) => {
      if (!active) return;
      setMetrics({
        totalEnquiries: tot.count ?? 0,
        newEnquiries: nw.count ?? 0,
        pendingFollowUps: fu.count ?? 0,
        contactMessages: msgs.count ?? 0,
        pilotRequests: pilots.count ?? 0,
        publishedProjects: projs.count ?? 0,
      });
      setRecentLeads((leadsRes.data as EnquiryRow[]) ?? []);
      setRecentActivity((auditRes.data as AuditLogRow[]) ?? []);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const cards = [
    { label: "Total Enquiries", value: metrics.totalEnquiries, href: "/admin/leads", icon: Inbox },
    { label: "New Enquiries", value: metrics.newEnquiries, href: "/admin/leads?status=New", icon: Inbox },
    { label: "Pending Follow-ups", value: metrics.pendingFollowUps, href: "/admin/leads", icon: CalendarClock },
    { label: "Contact Messages", value: metrics.contactMessages, href: "/admin/messages", icon: Mail },
    { label: "Pilot Requests", value: metrics.pilotRequests, href: "/admin/pilot-requests", icon: Sparkles },
    { label: "Published Projects", value: metrics.publishedProjects, href: "/admin/projects", icon: FolderKanban },
  ];

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Live database counts — no simulated metrics."
      actions={
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900 focus-ring"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Project</span>
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-electric-600/40 hover:shadow-sm focus-ring"
          >
            <div>
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 font-display text-3xl font-bold text-navy-950">
                {loading ? "—" : card.value}
              </p>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-light text-electric-600">
              <card.icon className="h-5 w-5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy-950">
              Recent Enquiries
            </h2>
            <Link
              href="/admin/leads"
              className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline"
            >
              <span>Manage all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {loading ? (
            <div className="mt-4 h-36 animate-pulse rounded-xl bg-slate-100" />
          ) : recentLeads.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-surface-light p-6 text-center text-sm text-slate-500">
              No enquiries recorded yet. Submissions from /contact will appear here.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {recentLeads.map((lead) => (
                <Link
                  key={lead.id}
                  href={`/admin/leads/view?id=${encodeURIComponent(lead.id)}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm hover:bg-slate-50 px-2 rounded-lg"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-navy-950">{lead.name}</p>
                    <p className="truncate text-xs text-slate-500">
                      {lead.service} · {lead.business_name || lead.email}
                    </p>
                  </div>
                  <span className="rounded-full bg-surface-light px-2.5 py-0.5 font-mono text-[11px] font-medium text-navy-950">
                    {lead.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy-950">
              Recent Activity
            </h2>
            <Link
              href="/admin/audit-logs"
              className="text-xs font-semibold text-electric-600 hover:underline"
            >
              Audit log
            </Link>
          </div>
          {loading ? (
            <div className="mt-4 h-36 animate-pulse rounded-xl bg-slate-100" />
          ) : recentActivity.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-surface-light p-6 text-center text-sm text-slate-500">
              No admin actions logged yet. Updates to leads, projects, and settings are logged automatically.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {recentActivity.map((log) => (
                <li
                  key={log.id}
                  className="rounded-xl border border-slate-100 bg-surface-light px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-navy-950">
                      {log.action}
                    </span>
                    <span className="text-slate-500">
                      {new Date(log.created_at).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <p className="mt-0.5 text-slate-600">
                    {log.resource_type} {log.resource_id ? `· ${log.resource_id.slice(0, 8)}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
