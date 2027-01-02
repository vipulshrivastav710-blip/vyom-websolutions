"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatMoneyMinor } from "@/config/ecosystem";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { CouponRow, LicenseRow, OrderRow, SubscriptionRow } from "@/types/ecosystem";

export default function AdminOrdersPage() {
  const [tab, setTab] = useState<"orders" | "licenses" | "subscriptions" | "coupons">("orders");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [licenses, setLicenses] = useState<LicenseRow[]>([]);
  const [subs, setSubs] = useState<SubscriptionRow[]>([]);
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [code, setCode] = useState("");
  const [percent, setPercent] = useState("10");

  async function load() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const [o, l, s, c] = await Promise.all([
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("licenses").select("*").order("created_at", { ascending: false }),
      supabase.from("subscriptions").select("*").order("created_at", { ascending: false }),
      supabase.from("coupons").select("*").order("created_at", { ascending: false }),
    ]);
    setOrders((o.data as OrderRow[]) ?? []);
    setLicenses((l.data as LicenseRow[]) ?? []);
    setSubs((s.data as SubscriptionRow[]) ?? []);
    setCoupons((c.data as CouponRow[]) ?? []);
  }

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    Promise.all([
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("licenses").select("*").order("created_at", { ascending: false }),
      supabase.from("subscriptions").select("*").order("created_at", { ascending: false }),
      supabase.from("coupons").select("*").order("created_at", { ascending: false }),
    ]).then(([o, l, s, c]) => {
      if (!active) return;
      setOrders((o.data as OrderRow[]) ?? []);
      setLicenses((l.data as LicenseRow[]) ?? []);
      setSubs((s.data as SubscriptionRow[]) ?? []);
      setCoupons((c.data as CouponRow[]) ?? []);
    });
    return () => {
      active = false;
    };
  }, []);

  async function addCoupon(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !code.trim()) return;
    await supabase.from("coupons").insert({
      code: code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, ""),
      discount_type: "percent",
      discount_value: Math.max(1, Math.min(100, Number(percent) || 10)),
      active: true,
    });
    setCode("");
    load();
  }

  return (
    <AdminShell title="Orders, Licenses & Billing" subtitle="Live marketplace commerce tables. Online checkout activates once Razorpay / Stripe secrets are configured.">
      <div className="mb-5 flex flex-wrap gap-2">
        {(["orders", "licenses", "subscriptions", "coupons"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize ${
              tab === t ? "bg-navy-950 text-white" : "border border-slate-200 bg-white text-slate-700"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "orders" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          {orders.length === 0 ? (
            <p className="text-sm text-slate-500">No marketplace orders yet (no fake transactions simulated).</p>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="flex justify-between border-b border-slate-100 py-3 text-xs last:border-0">
                <span className="font-mono font-bold">{o.order_number}</span>
                <span>{formatMoneyMinor(o.total_minor, o.currency)} · {o.status}</span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "licenses" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          {licenses.length === 0 ? (
            <p className="text-sm text-slate-500">No software licenses issued yet.</p>
          ) : (
            licenses.map((l) => (
              <div key={l.id} className="flex justify-between border-b border-slate-100 py-3 text-xs last:border-0">
                <span className="font-mono font-bold">{l.license_key}</span>
                <span>{l.license_type} · {l.status}</span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "subscriptions" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          {subs.length === 0 ? (
            <p className="text-sm text-slate-500">No active subscriptions yet.</p>
          ) : (
            subs.map((s) => (
              <div key={s.id} className="flex justify-between border-b border-slate-100 py-3 text-xs last:border-0">
                <span className="font-mono">{s.provider} · {s.provider_subscription_id}</span>
                <span>{formatMoneyMinor(s.amount_minor, s.currency)} · {s.status}</span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "coupons" && (
        <div className="space-y-4">
          <form onSubmit={addCoupon} className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-4">
            <input required placeholder="CODE (e.g. LAUNCH20)" value={code} onChange={(e) => setCode(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs uppercase" />
            <input type="number" min="1" max="100" value={percent} onChange={(e) => setPercent(e.target.value)} className="w-24 rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            <button type="submit" className="rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white">Create % Coupon</button>
          </form>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            {coupons.length === 0 ? (
              <p className="text-sm text-slate-500">No coupons configured yet.</p>
            ) : (
              coupons.map((c) => (
                <div key={c.id} className="flex justify-between border-b border-slate-100 py-2.5 text-xs last:border-0">
                  <span className="font-mono font-bold text-navy-950">{c.code}</span>
                  <span>{c.discount_value}% · {c.active ? "Active" : "Inactive"}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
