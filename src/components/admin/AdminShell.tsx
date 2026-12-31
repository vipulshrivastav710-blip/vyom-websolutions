"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  FolderKanban,
  History,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Package,
  Settings,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import type { ProfileRow } from "@/types/database";
import { BrandLogo } from "@/components/ui/BrandLogo";

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Leads", href: "/admin/leads", icon: Inbox },
  { label: "Pilot Requests", href: "/admin/pilot-requests", icon: Sparkles },
  { label: "Messages", href: "/admin/messages", icon: Mail },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban },
  { label: "Services", href: "/admin/services", icon: Briefcase },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Settings", href: "/admin/settings", icon: Settings },
  { label: "Audit Logs", href: "/admin/audit-logs", icon: History },
] as const;

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [email, setEmail] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function verifyAdmin() {
      if (!isSupabaseConfigured()) {
        if (active) {
          setAuthError("Supabase credentials are not configured in this build.");
          setChecking(false);
        }
        return;
      }

      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      // Always verify identity against Auth server via getUser(), never trust cached storage alone
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.replace("/admin/login");
        return;
      }

      const { data: prof, error: profError } = await supabase
        .from("profiles")
        .select("id, full_name, role, created_at")
        .eq("id", user.id)
        .maybeSingle();

      if (
        profError ||
        !prof ||
        (prof.role !== "admin" && prof.role !== "super_admin")
      ) {
        await supabase.auth.signOut();
        if (active) {
          setAuthError(
            "This account is not authorized as an administrator. Only accounts with role 'admin' or 'super_admin' in public.profiles may enter.",
          );
          setChecking(false);
        }
        return;
      }

      if (active) {
        setProfile(prof as ProfileRow);
        setEmail(user.email ?? "");
        setChecking(false);
      }
    }

    verifyAdmin();
    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogout() {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace("/admin/login");
  }

  if (checking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-surface-light px-4">
        <Loader2 className="h-7 w-7 animate-spin text-electric-600" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium text-slate-600">
          Verifying administrator session…
        </p>
      </div>
    );
  }

  if (authError || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-light px-4">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-display text-xl font-bold text-navy-950">
            Access restricted
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {authError ?? "Please sign in with an authorized administrator account."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/admin/login"
              className="rounded-xl bg-navy-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 focus-ring"
            >
              Go to Admin Login
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-navy-950 hover:bg-slate-50 focus-ring"
            >
              Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-light lg:flex">
      {/* Mobile Header */}
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-navy-950 px-4 text-white lg:hidden">
        <BrandLogo variant="dark" />
        <button
          type="button"
          onClick={() => setDrawerOpen((p) => !p)}
          aria-label="Toggle admin menu"
          className="rounded-lg p-2 hover:bg-white/10 focus-ring"
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          drawerOpen ? "fixed inset-y-0 left-0 z-50 flex w-72" : "hidden"
        } shrink-0 flex-col justify-between bg-navy-950 p-5 text-slate-300 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64`}
      >
        <div>
          <div className="flex items-center justify-between pb-6">
            <BrandLogo variant="dark" />
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav aria-label="Admin navigation" className="space-y-1">
            {ADMIN_NAV.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/admin/dashboard" &&
                  pathname?.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus-ring ${
                    active
                      ? "bg-electric-600 text-white shadow-sm"
                      : "text-slate-300 hover:bg-white/8 hover:text-white"
                  }`}
                >
                  <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/10 pt-4">
          <div className="px-2 pb-3">
            <p className="truncate text-sm font-semibold text-white">
              {profile.full_name || "Administrator"}
            </p>
            <p className="truncate text-xs text-slate-400">{email}</p>
            <span className="mt-1.5 inline-block rounded-full bg-cyan-accent/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-accent">
              {profile.role}
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <Link
              href="/"
              className="rounded-xl border border-white/10 px-3 py-2 text-center text-xs font-medium text-slate-300 hover:bg-white/8 hover:text-white focus-ring"
            >
              View Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/8 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 focus-ring"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-w-0 flex-1">
        <div className="border-b border-slate-200 bg-white px-4 py-6 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-950 sm:text-3xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
              )}
            </div>
            {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
          </div>
        </div>
        <div className="p-4 sm:p-8">{children}</div>
      </div>
    </div>
  );
}
