"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Boxes, Loader2, Plus } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { BUSINESSOS_FOUNDATION_MODULES, formatMoneyMinor } from "@/config/ecosystem";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/validation/schemas";
import type { TenantRow } from "@/types/ecosystem";

type BosSection = "overview" | "customers" | "inventory" | "invoices" | "expenses" | "employees" | "workflows";

export default function BusinessOsWorkspacePage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [userId, setUserId] = useState("");
  const [tenants, setTenants] = useState<TenantRow[]>([]);
  const [activeTenant, setActiveTenant] = useState<TenantRow | null>(null);
  const [section, setSection] = useState<BosSection>("overview");
  const [newBizName, setNewBizName] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [counts, setCounts] = useState({ customers: 0, inventory: 0, invoices: 0, expenses: 0, employees: 0, workflows: 0 });
  const [customers, setCustomers] = useState<Array<{ id: string; name: string; email: string; phone: string }>>([]);
  const [custName, setCustName] = useState("");
  const [items, setItems] = useState<Array<{ id: string; sku: string; name: string; unit_price_minor: number; stock_qty: number }>>([]);
  const [sku, setSku] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemPrice, setItemPrice] = useState("");

  useEffect(() => {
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
      setUserId(user.id);
      const { data } = await supabase.from("tenants").select("*").order("created_at", { ascending: false });
      const list = (data as TenantRow[]) ?? [];
      setTenants(list);
      if (list[0]) setActiveTenant(list[0]);
      setChecking(false);
    });
  }, [router]);

  useEffect(() => {
    if (!activeTenant) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const tid = activeTenant.id;
    Promise.all([
      supabase.from("bos_customers").select("id,name,email,phone", { count: "exact" }).eq("tenant_id", tid).order("created_at", { ascending: false }),
      supabase.from("bos_inventory_items").select("id,sku,name,unit_price_minor,stock_qty", { count: "exact" }).eq("tenant_id", tid).order("created_at", { ascending: false }),
      supabase.from("bos_invoices").select("id", { count: "exact", head: true }).eq("tenant_id", tid),
      supabase.from("bos_expenses").select("id", { count: "exact", head: true }).eq("tenant_id", tid),
      supabase.from("bos_employees").select("id", { count: "exact", head: true }).eq("tenant_id", tid),
      supabase.from("bos_workflows").select("id", { count: "exact", head: true }).eq("tenant_id", tid),
    ]).then(([c, i, inv, exp, emp, wf]) => {
      setCustomers((c.data as Array<{ id: string; name: string; email: string; phone: string }>) ?? []);
      setItems((i.data as Array<{ id: string; sku: string; name: string; unit_price_minor: number; stock_qty: number }>) ?? []);
      setCounts({
        customers: c.count ?? 0,
        inventory: i.count ?? 0,
        invoices: inv.count ?? 0,
        expenses: exp.count ?? 0,
        employees: emp.count ?? 0,
        workflows: wf.count ?? 0,
      });
    });
  }, [activeTenant]);

  async function createWorkspace(e: React.FormEvent) {
    e.preventDefault();
    if (newBizName.trim().length < 2) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const slug = `${slugify(newBizName)}-${Date.now().toString(36).slice(-4)}`;
    const { data, error } = await supabase
      .from("tenants")
      .insert({ name: newBizName.trim(), slug, owner_user_id: userId, currency: "INR" })
      .select("*")
      .single();
    if (error) {
      setNotice(error.message);
      return;
    }
    const created = data as TenantRow;
    setTenants([created, ...tenants]);
    setActiveTenant(created);
    setNewBizName("");
    setNotice(`Isolated multi-tenant workspace "${created.name}" created.`);
  }

  async function addCustomer(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTenant || custName.trim().length < 2) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data, error } = await supabase
      .from("bos_customers")
      .insert({ tenant_id: activeTenant.id, name: custName.trim() })
      .select("id,name,email,phone")
      .single();
    if (error) {
      setNotice(error.message);
      return;
    }
    setCustomers([data as { id: string; name: string; email: string; phone: string }, ...customers]);
    setCounts({ ...counts, customers: counts.customers + 1 });
    setCustName("");
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    if (!activeTenant || !sku.trim() || itemName.trim().length < 2) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const priceMinor = Math.round((Number(itemPrice) || 0) * 100);
    const { data, error } = await supabase
      .from("bos_inventory_items")
      .insert({
        tenant_id: activeTenant.id,
        sku: sku.trim().toUpperCase(),
        name: itemName.trim(),
        unit_price_minor: priceMinor,
        stock_qty: 0,
      })
      .select("id,sku,name,unit_price_minor,stock_qty")
      .single();
    if (error) {
      setNotice(error.message);
      return;
    }
    setItems([data as { id: string; sku: string; name: string; unit_price_minor: number; stock_qty: number }, ...items]);
    setCounts({ ...counts, inventory: counts.inventory + 1 });
    setSku("");
    setItemName("");
    setItemPrice("");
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
      <header className="border-b border-slate-200 bg-navy-950 text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo variant="dark" compact />
            <div>
              <p className="font-display text-sm font-bold leading-none">MSME BusinessOS</p>
              <p className="font-mono text-[10px] text-cyan-accent">Multi-Tenant Foundation · Early Access</p>
            </div>
          </div>
          <Link
            href="/portal/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Customer Portal</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {notice && (
          <p className="mb-4 rounded-xl border border-electric-600/20 bg-blue-50 px-4 py-2.5 text-xs text-navy-950">
            {notice}
          </p>
        )}

        {!activeTenant ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8">
            <Boxes className="h-8 w-8 text-electric-600" />
            <h1 className="mt-4 font-display text-2xl font-bold text-navy-950">
              Create your BusinessOS workspace
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Each workspace is a completely isolated tenant in PostgreSQL with
              Row Level Security enforced by membership.
            </p>
            <form onSubmit={createWorkspace} className="mt-6 flex flex-col gap-3 sm:flex-row">
              <input
                required
                value={newBizName}
                onChange={(e) => setNewBizName(e.target.value)}
                placeholder="Your business name"
                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-electric-600"
              >
                <Plus className="h-4 w-4" />
                <span>Create Tenant</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  Active Tenant Workspace ({activeTenant.currency})
                </p>
                <h1 className="font-display text-2xl font-bold text-navy-950">
                  {activeTenant.name}
                </h1>
              </div>
              <div className="flex flex-wrap gap-2">
                {(["overview", "customers", "inventory", "invoices", "expenses", "employees", "workflows"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSection(s)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                      section === s ? "bg-navy-950 text-white" : "bg-surface-light text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {section === "overview" && (
              <>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                  {Object.entries(counts).map(([k, v]) => (
                    <div key={k} className="rounded-2xl border border-slate-200 bg-white p-5">
                      <p className="text-xs capitalize text-slate-500">{k}</p>
                      <p className="mt-1 font-display text-2xl font-bold text-navy-950">{v}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h2 className="font-display text-lg font-bold text-navy-950">Platform Module Status</h2>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {BUSINESSOS_FOUNDATION_MODULES.map((m) => (
                      <div key={m.key} className="flex items-center justify-between rounded-xl border border-slate-100 bg-surface-light px-4 py-3 text-xs">
                        <span className="font-semibold text-navy-950">{m.name}</span>
                        <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] text-electric-600">
                          {m.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {section === "customers" && (
              <div className="space-y-4">
                <form onSubmit={addCustomer} className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
                  <input required value={custName} onChange={(e) => setCustName(e.target.value)} placeholder="Customer name" className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm" />
                  <button type="submit" className="rounded-xl bg-electric-600 px-5 py-2 text-sm font-semibold text-white">Add Customer</button>
                </form>
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  {customers.length === 0 ? (
                    <p className="text-sm text-slate-500">No customers in this tenant yet.</p>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {customers.map((c) => (
                        <li key={c.id} className="py-3 text-sm font-medium text-navy-950">{c.name}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {section === "inventory" && (
              <div className="space-y-4">
                <form onSubmit={addItem} className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-4">
                  <input required value={sku} onChange={(e) => setSku(e.target.value)} placeholder="SKU" className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono" />
                  <input required value={itemName} onChange={(e) => setItemName(e.target.value)} placeholder="Item name" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  <input type="number" min="0" step="0.01" value={itemPrice} onChange={(e) => setItemPrice(e.target.value)} placeholder={`Price (${activeTenant.currency})`} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  <button type="submit" className="rounded-xl bg-electric-600 px-4 py-2 text-sm font-semibold text-white">Add Item</button>
                </form>
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  {items.length === 0 ? (
                    <p className="text-sm text-slate-500">No inventory items yet.</p>
                  ) : (
                    <ul className="divide-y divide-slate-100 text-sm">
                      {items.map((it) => (
                        <li key={it.id} className="flex justify-between py-3">
                          <span className="font-medium text-navy-950">{it.name} <span className="font-mono text-xs text-slate-500">({it.sku})</span></span>
                          <span className="font-semibold">{formatMoneyMinor(it.unit_price_minor, activeTenant.currency)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {(section === "invoices" || section === "expenses" || section === "employees" || section === "workflows") && (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                <h2 className="font-display text-xl font-bold capitalize text-navy-950">
                  {section} Module Ready at Schema Layer
                </h2>
                <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
                  PostgreSQL table <span className="font-mono">public.bos_{section}</span>{" "}
                  is provisioned with tenant-scoped RLS for{" "}
                  <strong>{activeTenant.name}</strong>. Records created via API or
                  upcoming UI forms stay strictly isolated to this workspace.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
