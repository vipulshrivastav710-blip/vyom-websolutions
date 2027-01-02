"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AuthMode = "login" | "register" | "reset";

export default function PortalAuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) router.replace("/portal/dashboard");
    });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Authentication service is not configured.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });
        if (err) setError(err.message);
        else router.replace("/portal/dashboard");
      } else if (mode === "register") {
        if (password.length < 8) {
          setError("Choose a password with at least 8 characters.");
          setLoading(false);
          return;
        }
        const { error: err } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo:
              typeof window !== "undefined" ? `${window.location.origin}/portal/dashboard` : undefined,
          },
        });
        if (err) {
          setError(err.message);
        } else {
          setNotice(
            "Registration submitted. If email confirmation is enabled, check your inbox before signing in. (Note: public sign-ups may be disabled by the administrator.)",
          );
        }
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(
          email.trim().toLowerCase(),
          {
            redirectTo:
              typeof window !== "undefined" ? `${window.location.origin}/portal/dashboard` : undefined,
          },
        );
        if (err) setError(err.message);
        else setNotice("If that email exists, a password reset link has been sent.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo:
          typeof window !== "undefined" ? `${window.location.origin}/portal/dashboard` : undefined,
      },
    });
    if (err) {
      setError(`Google OAuth is not enabled in Supabase Auth yet (${err.message}).`);
    }
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-electric-600 focus:outline-none";

  return (
    <section className="flex min-h-screen items-center justify-center bg-surface-light px-4 pb-16 pt-28">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-electric-600">
          Customer Portal
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold text-navy-950">
          {mode === "login"
            ? "Sign in to VYOM"
            : mode === "register"
              ? "Create customer account"
              : "Reset password"}
        </h1>
        <p className="mt-1.5 text-xs text-slate-600">
          Access licenses, downloads, invoices, support tickets, and your
          multi-tenant MSME BusinessOS workspace.
        </p>

        <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-surface-light p-1 text-xs font-semibold">
          {(["login", "register", "reset"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
                setNotice(null);
              }}
              className={`rounded-lg py-2 capitalize ${
                mode === m ? "bg-white text-navy-950 shadow-xs" : "text-slate-500"
              }`}
            >
              {m === "login" ? "Sign In" : m === "register" ? "Register" : "Reset"}
            </button>
          ))}
        </div>

        {!isSupabaseConfigured() && (
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
            Supabase Auth is not configured in this build.
          </p>
        )}
        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {notice && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === "register" && (
            <div>
              <label className="text-xs font-medium text-navy-950">Full Name</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputClass} />
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-navy-950">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </div>
          {mode !== "reset" && (
            <div>
              <label className="text-xs font-medium text-navy-950">Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-950 px-5 py-3 text-sm font-semibold text-white hover:bg-electric-600 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {mode === "login" ? "Sign In" : mode === "register" ? "Create Account" : "Send Reset Link"}
            </span>
          </button>
        </form>

        {mode !== "reset" && (
          <button
            type="button"
            onClick={handleGoogle}
            className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-navy-950 hover:bg-slate-50"
          >
            Continue with Google OAuth
          </button>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-electric-600" />
            RLS isolated per customer
          </span>
          <Link href="/" prefetch={false} className="hover:underline">Back home</Link>
        </div>
      </div>
    </section>
  );
}
