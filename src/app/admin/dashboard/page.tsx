"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  FolderKanban,
  GitBranch,
  Inbox,
  Plus,
  Receipt,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatMoneyMinor } from "@/config/ecosystem";
import type { AuditLogRow, EnquiryRow } from "@/types/database";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    revenueInr: 0,
    revenueUsd: 0,
    orders: 0,
    subscriptions: 0,
    customers: 0,
    products: 0,
    repos: 0,
    enquiries: 0,
    newEnquiries: 0,
    pilots: 0,
    projects: 0,
  });
  const [recentLeads, setRecentLeads] = useState<EnquiryRow[]>([]);
  const [recentActivity, setRecentActivity] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    Promise.all([
      supabase.from("orders").select("total_minor, currency, status").eq("status", "paid"),
      supabase.from("orders").select("id", { count: "exact", head: true }),
      supabase.from("subscriptions").select("id", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("clients").select("id", { count: "exact", head: true }),
      supabase.from("marketplace_products").select("id", { count: "exact", head: true }),
      supabase.from("github_repositories").select("id", { count: "exact", head: true }),
      supabase.from("enquiries").select("id", { count: "exact", head: true }),
      supabase.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "New").eq("archived", false),
      supabase.from("pilot_requests").select("id", { count: "exact", head: true }),
      supabase.from("projects").select("id", { count: "exact", head: true }).eq("published", true),
      supabase.from("enquiries").select("*").order("created_at", { ascending: false }).limit(5),
      supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(6),
    ]).then(([paidOrders, ord, sub, cli, prod, gh, enq, newEnq, pil, proj, leadsRes, auditRes]) => {
      if (!active) return;
      let revInr = 0;
      let revUsd = 0;
      for (const o of (paidOrders.data as Array<{ total_minor: number; currency: string }>) ?? []) {
        if (o.currency === "USD") revUsd += o.total_minor ?? 0;
        else revInr += o.total_minor ?? 0;
      }
      setStats({
        revenueInr: revInr,
        revenueUsd: revUsd,
        orders: ord.count ?? 0,
        subscriptions: sub.count ?? 0,
        customers: cli.count ?? 0,
        products: prod.count ?? 0,
        repos: gh.count ?? 0,
        enquiries: enq.count ?? 0,
        newEnquiries: newEnq.count ?? 0,
        pilots: pil.count ?? 0,
        projects: proj.count ?? 0,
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
    { label: "Verified Revenue (INR)", value: formatMoneyMinor(stats.revenueInr, "INR"), href: "/admin/orders", icon: Receipt },
    { label: "Verified Revenue (USD)", value: formatMoneyMinor(stats.revenueUsd, "USD"), href: "/admin/orders", icon: Receipt },
    { label: "Orders", value: stats.orders, href: "/admin/orders", icon: Receipt },
    { label: "Active Subscriptions", value: stats.subscriptions, href: "/admin/orders", icon: Store },
    { label: "Clients", value: stats.customers, href: "/admin/clients", icon: Users },
    { label: "Marketplace Products", value: stats.products, href: "/admin/marketplace", icon: Store },
    { label: "GitHub Repos Synced", value: stats.repos, href: "/admin/github", icon: GitBranch },
    { label: "Published Projects", value: stats.projects, href: "/admin/projects", icon: FolderKanban },
    { label: "Enquiries (New)", value: `${stats.enquiries} (${stats.newEnquiries})`, href: "/admin/leads", icon: Inbox },
    { label: "Pilot Requests", value: stats.pilots, href: "/admin/pilot-requests", icon: Sparkles },
  ];

  return (
    <AdminShell
      title="VYOM Command Center"
      subtitle="Live database metrics across revenue, marketplace, GitHub intelligence, clients, and pipeline — zero simulated numbers."
      actions={
        <>
          <Link href="/admin/github" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-950 hover:bg-slate-50">
            <GitBranch className="h-4 w-4 text-electric-600" />
            <span>Sync GitHub</span>
          </Link>
          <Link href="/admin/marketplace" className="inline-flex items-center gap-1.5 rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white hover:bg-electric-600">
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </Link>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-electric-600/40 hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium text-slate-500">{c.label}</p>
              <c.icon className="h-4 w-4 text-electric-600" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-navy-950">
              {loading ? "—" : c.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy-950">Recent Enquiries</h2>
            <Link href="/admin/leads" className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline">
              <span>All leads</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {loading ? (
            <div className="mt-4 h-32 animate-pulse rounded-xl bg-slate-100" />
          ) : recentLeads.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-surface-light p-6 text-center text-sm text-slate-500">
              No enquiries recorded yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {recentLeads.map((l) => (
                <Link key={l.id} href={`/admin/leads/view?id=${encodeURIComponent(l.id)}`} className="flex items-center justify-between py-3 px-2 rounded-lg hover:bg-slate-50 text-sm">
                  <div>
                    <p className="font-semibold text-navy-950">{l.name}</p>
                    <p className="text-xs text-slate-500">{l.service}</p>
                  </div>
                  <span className="rounded-full bg-surface-light px-2.5 py-0.5 font-mono text-[11px]">{l.status}</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-navy-950">Recent Audit Activity</h2>
            <Link href="/admin/audit-logs" className="text-xs font-semibold text-electric-600 hover:underline">View all</Link>
          </div>
          {recentActivity.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-surface-light p-6 text-center text-sm text-slate-500">
              No administrative actions logged yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {recentActivity.map((log) => (
                <li key={log.id} className="rounded-xl border border-slate-100 bg-surface-light px-3.5 py-2.5 text-xs">
                  <span className="font-mono font-semibold text-navy-950">{log.action}</span>
                  <span className="ml-2 text-slate-500">{log.resource_type}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
