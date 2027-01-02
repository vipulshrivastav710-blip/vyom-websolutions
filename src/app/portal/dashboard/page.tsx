"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Boxes,
  KeyRound,
  LifeBuoy,
  Loader2,
  LogOut,
  Plus,
  Receipt,
  Shield,
  User,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatMoneyMinor } from "@/config/ecosystem";
import type {
  LicenseRow,
  OrderRow,
  SubscriptionRow,
  SupportTicketRow,
} from "@/types/ecosystem";

export default function PortalDashboardPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [tab, setTab] = useState<"overview" | "licenses" | "orders" | "tickets" | "security">("overview");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [licenses, setLicenses] = useState<LicenseRow[]>([]);
  const [subs, setSubs] = useState<SubscriptionRow[]>([]);
  const [tickets, setTickets] = useState<SupportTicketRow[]>([]);
  const [newSubject, setNewSubject] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      router.replace("/portal");
      return;
    }

    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        router.replace("/portal");
        return;
      }
      if (!active) return;
      setUserId(user.id);
      setEmail(user.email ?? "");

      const [ord, lic, sub, tkt] = await Promise.all([
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("licenses").select("*").order("created_at", { ascending: false }),
        supabase.from("subscriptions").select("*").order("created_at", { ascending: false }),
        supabase.from("support_tickets").select("*").order("created_at", { ascending: false }),
      ]);

      if (!active) return;
      setOrders((ord.data as OrderRow[]) ?? []);
      setLicenses((lic.data as LicenseRow[]) ?? []);
      setSubs((sub.data as SubscriptionRow[]) ?? []);
      setTickets((tkt.data as SupportTicketRow[]) ?? []);
      setChecking(false);
    });

    return () => {
      active = false;
    };
  }, [router]);

  async function createTicket(e: React.FormEvent) {
    e.preventDefault();
    if (newSubject.trim().length < 4) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const ticketNo = `VYM-${Date.now().toString().slice(-6)}`;
    const { data, error } = await supabase
      .from("support_tickets")
      .insert({ ticket_number: ticketNo, user_id: userId, subject: newSubject.trim(), status: "open" })
      .select("*")
      .single();
    if (error) {
      setNotice(error.message);
      return;
    }
    setTickets([data as SupportTicketRow, ...tickets]);
    setNewSubject("");
    setNotice(`Support ticket ${ticketNo} created.`);
  }

  async function signOutAll() {
    const supabase = getSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut({ scope: "global" });
    router.replace("/portal");
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-light">
        <Loader2 className="h-6 w-6 animate-spin text-electric-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-light">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo variant="light" />
          <div className="flex items-center gap-3 text-xs">
            <Link href="/portal/businessos" className="inline-flex items-center gap-1.5 rounded-lg bg-navy-950 px-3 py-1.5 font-semibold text-white">
              <Boxes className="h-3.5 w-3.5 text-cyan-accent" />
              <span>BusinessOS</span>
            </Link>
            <button
              type="button"
              onClick={signOutAll}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-electric-600">
              Customer Dashboard
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-navy-950">
              Welcome back
            </h1>
            <p className="text-sm text-slate-600">{email}</p>
          </div>
          <Link
            href="/marketplace"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-950 hover:bg-slate-50"
          >
            Browse Marketplace
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {([
            ["overview", "Overview", User],
            ["licenses", "Licenses & Downloads", KeyRound],
            ["orders", "Orders & Invoices", Receipt],
            ["tickets", "Support Tickets", LifeBuoy],
            ["security", "Account Security", Shield],
          ] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold ${
                tab === key
                  ? "bg-navy-950 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {notice && (
          <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
            {notice}
          </p>
        )}

        <div className="mt-6">
          {tab === "overview" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Orders", val: orders.length },
                { label: "Active Licenses", val: licenses.filter((l) => l.status === "active").length },
                { label: "Subscriptions", val: subs.filter((s) => s.status === "active").length },
                { label: "Open Tickets", val: tickets.filter((t) => t.status !== "closed").length },
              ].map((card) => (
                <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-6">
                  <p className="text-xs font-medium text-slate-500">{card.label}</p>
                  <p className="mt-2 font-display text-3xl font-bold text-navy-950">{card.val}</p>
                </div>
              ))}
            </div>
          )}

          {tab === "licenses" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              {licenses.length === 0 ? (
                <p className="text-sm text-slate-500">No software licenses issued to your account yet.</p>
              ) : (
                <div className="space-y-3">
                  {licenses.map((l) => (
                    <div key={l.id} className="rounded-xl border border-slate-200 bg-surface-light p-4 flex flex-wrap justify-between gap-2 text-xs">
                      <div>
                        <p className="font-mono font-bold text-navy-950">{l.license_key}</p>
                        <p className="text-slate-600">{l.license_type} · {l.activations_count}/{l.max_activations} activations</p>
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-1 font-mono uppercase text-electric-600">{l.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "orders" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              {orders.length === 0 ? (
                <p className="text-sm text-slate-500">No orders or invoices on your account yet.</p>
              ) : (
                <div className="space-y-3">
                  {orders.map((o) => (
                    <div key={o.id} className="flex flex-wrap justify-between gap-2 rounded-xl border border-slate-200 p-4 text-xs">
                      <div>
                        <p className="font-mono font-bold text-navy-950">{o.order_number}</p>
                        <p className="text-slate-500">{new Date(o.created_at).toLocaleDateString("en-IN")}</p>
                      </div>
                      <p className="font-bold text-navy-950">{formatMoneyMinor(o.total_minor, o.currency)} · {o.status}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "tickets" && (
            <div className="space-y-4">
              <form onSubmit={createTicket} className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row">
                <input
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="Describe your support request subject…"
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-950 px-5 py-2 text-sm font-semibold text-white hover:bg-electric-600"
                >
                  <Plus className="h-4 w-4" />
                  <span>Open Ticket</span>
                </button>
              </form>
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                {tickets.length === 0 ? (
                  <p className="text-sm text-slate-500">No support tickets yet.</p>
                ) : (
                  <div className="space-y-3">
                    {tickets.map((t) => (
                      <div key={t.id} className="flex flex-wrap justify-between gap-2 rounded-xl border border-slate-100 bg-surface-light p-4 text-xs">
                        <div>
                          <p className="font-semibold text-navy-950">{t.subject}</p>
                          <p className="font-mono text-slate-500">{t.ticket_number}</p>
                        </div>
                        <span className="rounded-full bg-white px-2.5 py-1 font-mono uppercase text-navy-950">{t.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "security" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-navy-950">Session &amp; Security</h2>
              <p className="text-sm text-slate-600">
                Your data is strictly isolated by PostgreSQL Row Level Security. Only your authenticated account can read your orders, licenses, tickets, and BusinessOS workspace.
              </p>
              <button
                type="button"
                onClick={signOutAll}
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                Sign out from all devices
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
