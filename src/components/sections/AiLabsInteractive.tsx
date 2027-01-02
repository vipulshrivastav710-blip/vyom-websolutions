"use client";

import { useState } from "react";
import { AlertCircle, Bot, Loader2, Send, ShieldCheck } from "lucide-react";
import { AI_LABS_MODULES } from "@/config/ecosystem";
import {
  getPublicSupabaseAnonKey,
  getPublicSupabaseUrl,
  isPublicSupabaseConfigured,
} from "@/lib/supabase/public-rest";

export function AiLabsInteractive() {
  const [selected, setSelected] = useState<string>(AI_LABS_MODULES[0].key);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    configured?: boolean;
    message?: string;
    output?: string;
    provider?: string;
    error?: string;
  } | null>(null);

  async function runSandbox(e: React.FormEvent) {
    e.preventDefault();
    if (prompt.trim().length < 4) {
      setResult({ error: "Enter at least 4 characters to test the AI gateway." });
      return;
    }
    if (!isPublicSupabaseConfigured()) {
      setResult({
        configured: false,
        message: "Supabase Edge Function endpoint is not configured in this environment.",
      });
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`${getPublicSupabaseUrl()}/functions/v1/ai-gateway`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: getPublicSupabaseAnonKey(),
        },
        body: JSON.stringify({ module: selected, prompt: prompt.trim() }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ error: "Unable to reach the AI gateway Edge Function right now." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {AI_LABS_MODULES.map((mod) => {
          const active = selected === mod.key;
          return (
            <button
              key={mod.key}
              type="button"
              onClick={() => {
                setSelected(mod.key);
                setResult(null);
              }}
              className={`text-left rounded-2xl border p-6 transition-all focus-ring ${
                active
                  ? "border-electric-600 bg-blue-50/50 shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-950 text-cyan-accent">
                  <Bot className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-surface-light px-2.5 py-0.5 font-mono text-[10px] font-semibold text-navy-950">
                  {mod.status}
                </span>
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-navy-950">
                {mod.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {mod.description}
              </p>
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl border border-slate-200 bg-surface-light p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-electric-600">
              Live Edge Function Gateway
            </p>
            <h3 className="mt-1 font-display text-2xl font-bold text-navy-950">
              Test module:{" "}
              {AI_LABS_MODULES.find((m) => m.key === selected)?.title}
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
            <ShieldCheck className="h-3.5 w-3.5 text-electric-600" />
            <span>Rate-limited · Zero client keys</span>
          </span>
        </div>

        <form onSubmit={runSandbox} className="mt-5 space-y-4">
          <textarea
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe a workflow, documentation outline, or product question to send through /functions/v1/ai-gateway…"
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-navy-950 focus:border-electric-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-electric-600 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            <span>Send to AI Gateway</span>
          </button>
        </form>

        {result && (
          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-700">
            {result.error ? (
              <div className="flex items-start gap-2 text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{result.error}</span>
              </div>
            ) : result.configured === false ? (
              <div className="flex items-start gap-2 text-amber-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-semibold">AI provider not configured yet</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {result.message}
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <p className="mb-2 font-mono text-[11px] font-semibold uppercase text-electric-600">
                  Response via {result.provider}
                </p>
                <div className="whitespace-pre-wrap">{result.output}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
