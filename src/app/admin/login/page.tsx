"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Lock, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validation/schemas";

type Mode = "login" | "reset" | "update-password";

export default function AdminLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setMode("update-password");
        setNotice("Recovery link verified. Choose a strong new password below.");
      }
    });

    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      const { data: prof } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      if (prof && (prof.role === "admin" || prof.role === "super_admin")) {
        if (typeof window !== "undefined" && !window.location.hash.includes("type=recovery")) {
          router.replace("/admin/dashboard");
        }
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [router]);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your email and password.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase environment variables are not configured.");
      return;
    }

    setLoading(true);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (signInError || !data.user) {
      setLoading(false);
      setError("Invalid credentials or sign-in unavailable.");
      return;
    }

    const { data: prof, error: profError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle();

    if (profError || !prof || (prof.role !== "admin" && prof.role !== "super_admin")) {
      await supabase.auth.signOut();
      setLoading(false);
      setError("This account does not have administrator permissions.");
      return;
    }

    router.replace("/admin/dashboard");
  }

  async function handlePasswordReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured.");
      return;
    }
    if (!email.trim()) {
      setError("Enter your administrator email address.");
      return;
    }

    setLoading(true);
    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/admin/login`
        : undefined;
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo },
    );
    setLoading(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setNotice(
      "If that email belongs to an authorized account, a password reset link has been sent via Supabase Auth.",
    );
  }

  async function handleUpdatePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (newPassword.length < 10) {
      setError("Choose a password with at least 10 characters.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setLoading(true);
    const { error: updError } = await supabase.auth.updateUser({
      password: newPassword,
    });
    setLoading(false);

    if (updError) {
      setError(updError.message);
      return;
    }

    setNotice("Password updated. Redirecting to dashboard…");
    setTimeout(() => router.replace("/admin/dashboard"), 1000);
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-navy-950 focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-600/20";

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-grid px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-white p-8 shadow-2xl">
        <div className="flex items-center justify-between">
          <BrandLogo variant="light" />
          <span className="inline-flex items-center gap-1 rounded-full bg-navy-950 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-accent">
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>Admin</span>
          </span>
        </div>

        <h1 className="mt-7 font-display text-2xl font-bold text-navy-950">
          {mode === "login"
            ? "Administrator sign in"
            : mode === "reset"
              ? "Reset admin password"
              : "Set new password"}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          {mode === "login"
            ? "Protected portal. Public registration is disabled — only provisioned admin accounts can sign in."
            : mode === "reset"
              ? "Enter your administrator email to receive a password reset link."
              : "Save a strong new password for your administrator account."}
        </p>

        {!configured && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <strong>Setup required:</strong> Configure{" "}
            <span className="font-mono">NEXT_PUBLIC_SUPABASE_URL</span> and{" "}
            <span className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</span> to
            activate admin authentication.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {notice && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{notice}</span>
          </div>
        )}

        {mode === "login" && (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="text-sm font-medium text-navy-950">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="text-sm font-medium text-navy-950">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !configured}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-950 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-60 focus-ring"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Sign In</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("reset");
                setError(null);
                setNotice(null);
              }}
              className="w-full text-center text-xs font-medium text-electric-600 hover:underline"
            >
              Forgot password?
            </button>
          </form>
        )}

        {mode === "reset" && (
          <form onSubmit={handlePasswordReset} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reset-email" className="text-sm font-medium text-navy-950">
                Admin email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={loading || !configured}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-950 px-5 py-3 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-60 focus-ring"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Send Reset Link</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
                setNotice(null);
              }}
              className="w-full text-center text-xs font-medium text-slate-600 hover:underline"
            >
              Back to sign in
            </button>
          </form>
        )}

        {mode === "update-password" && (
          <form onSubmit={handleUpdatePassword} className="mt-6 space-y-4">
            <div>
              <label htmlFor="new-password" className="text-sm font-medium text-navy-950">
                New password (min 10 characters)
              </label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-electric-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 focus-ring"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Save New Password</span>
            </button>
          </form>
        )}

        <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-electric-600" />
            <span>RLS protected</span>
          </span>
          <Link href="/" className="hover:text-navy-950 hover:underline">
            Return to website
          </Link>
        </div>
      </div>
    </div>
  );
}
