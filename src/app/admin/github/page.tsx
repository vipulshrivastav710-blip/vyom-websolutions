"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Loader2, RefreshCw, ShieldAlert } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ECOSYSTEM_BRAND } from "@/config/ecosystem";
import { getSupabaseBrowserClient, getSupabaseUrl } from "@/lib/supabase/client";
import { invalidateProjectsCache } from "@/components/sections/PortfolioShowcase";
import type { GitHubRepositoryRow, GitHubSyncRunRow, RepoCategory, RepoStatus } from "@/types/ecosystem";

export default function AdminGitHubPage() {
  const [repos, setRepos] = useState<GitHubRepositoryRow[]>([]);
  const [runs, setRuns] = useState<GitHubSyncRunRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const [rRes, sRes] = await Promise.all([
      supabase.from("github_repositories").select("*").order("pushed_at", { ascending: false }),
      supabase.from("github_sync_runs").select("*").order("created_at", { ascending: false }).limit(5),
    ]);
    setRepos((rRes.data as GitHubRepositoryRow[]) ?? []);
    setRuns((sRes.data as GitHubSyncRunRow[]) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    Promise.all([
      supabase.from("github_repositories").select("*").order("pushed_at", { ascending: false }),
      supabase.from("github_sync_runs").select("*").order("created_at", { ascending: false }).limit(5),
    ]).then(([rRes, sRes]) => {
      if (!active) return;
      setRepos((rRes.data as GitHubRepositoryRow[]) ?? []);
      setRuns((sRes.data as GitHubSyncRunRow[]) ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  async function syncGitHub() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setSyncing(true);
    setNotice(null);
    setError(null);
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setSyncing(false);
      setError("Admin session expired. Sign in again.");
      return;
    }

    try {
      const res = await fetch(`${getSupabaseUrl().replace(/\/+$/, "")}/functions/v1/github-sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ accountLogin: ECOSYSTEM_BRAND.githubAccount }),
      });
      const data = (await res.json()) as { ok?: boolean; reposFound?: number; reposUpserted?: number; mode?: string; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "GitHub sync failed.");
      } else {
        setNotice(`Synced ${data.reposUpserted}/${data.reposFound} repositories via ${data.mode}. Private repos require GITHUB_TOKEN Edge Function secret.`);
        await refresh();
      }
    } catch {
      setError("Could not reach github-sync Edge Function.");
    } finally {
      setSyncing(false);
    }
  }

  async function updateRepo(id: string, patch: Partial<GitHubRepositoryRow>) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: err } = await supabase.from("github_repositories").update(patch).eq("id", id);
    if (err) setError(err.message);
    else refresh();
  }

  async function approveToPortfolio(repo: GitHubRepositoryRow) {
    if (repo.visibility !== "public") {
      setError("Private repositories cannot be published to the public portfolio.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setError(null);
    setNotice(null);

    const { data: proj, error: pErr } = await supabase
      .from("projects")
      .upsert(
        {
          title: repo.name,
          slug: repo.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""),
          category:
            repo.repo_category === "client_project"
              ? "Client Project"
              : repo.repo_category === "internal_product"
                ? "Internal Product"
                : repo.repo_category === "template"
                  ? "Template"
                  : repo.primary_language || "Software",
          description: repo.description || `Public GitHub repository: ${repo.full_name}`,
          technologies: repo.technologies ?? [],
          project_url: repo.deployment_url || repo.html_url,
          case_study: `Repository: ${repo.html_url}\n\n${repo.readme_excerpt || repo.description}`,
          published: true,
        },
        { onConflict: "slug" },
      )
      .select("id")
      .single();

    if (pErr || !proj) {
      setError(pErr?.message ?? "Could not publish portfolio entry.");
      return;
    }

    await supabase
      .from("github_repositories")
      .update({
        approved_for_portfolio: true,
        project_status: "approved",
        linked_project_id: proj.id,
      })
      .eq("id", repo.id);

    invalidateProjectsCache();
    setNotice(`Approved "${repo.name}" for public /portfolio/ (NOT added to purchasable Marketplace).`);
    refresh();
  }

  return (
    <AdminShell
      title="GitHub Repository Intelligence"
      subtitle={`Connected account: ${ECOSYSTEM_BRAND.githubAccount}. Repositories never become purchasable products automatically.`}
      actions={
        <button
          type="button"
          onClick={syncGitHub}
          disabled={syncing}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white hover:bg-electric-600 disabled:opacity-60"
        >
          {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          <span>{syncing ? "Syncing…" : "Sync Repositories"}</span>
        </button>
      }
    >
      <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-electric-600" />
        <p>
          <strong>Privacy guard:</strong> Public repositories sync automatically via the GitHub API. Authorized private repository discovery requires setting{" "}
          <span className="font-mono">GITHUB_TOKEN</span> inside Supabase Edge Function Secrets (never in frontend code). Private source code is never exposed publicly.
        </p>
      </div>

      {notice && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <div className="h-48 animate-pulse bg-slate-50" />
        ) : repos.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-500">
            No repositories synced yet. Click <strong>Sync Repositories</strong> above to discover metadata from GitHub.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-surface-light font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-3">Repository</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Visibility</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Portfolio Gate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {repos.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3">
                      <a href={r.html_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-navy-950 hover:text-electric-600">
                        <span>{r.name}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                      <p className="text-[11px] text-slate-500">{r.primary_language || "—"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={r.repo_category}
                        onChange={(e) => updateRepo(r.id, { repo_category: e.target.value as RepoCategory })}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                      >
                        <option value="unclassified">Unclassified</option>
                        <option value="client_project">Client Project</option>
                        <option value="internal_product">Internal Product</option>
                        <option value="experiment">Experiment</option>
                        <option value="template">Template</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        defaultValue={r.client_name}
                        onBlur={(e) => updateRepo(r.id, { client_name: e.target.value })}
                        placeholder="Assign client…"
                        className="w-28 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase ${r.visibility === "public" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                        {r.visibility}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={r.project_status}
                        onChange={(e) => updateRepo(r.id, { project_status: e.target.value as RepoStatus })}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                      >
                        <option value="discovered">Discovered</option>
                        <option value="under_review">Under Review</option>
                        <option value="approved">Approved</option>
                        <option value="hidden">Hidden</option>
                        <option value="archived">Archived</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {r.pushed_at ? new Date(r.pushed_at).toLocaleDateString("en-IN") : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.visibility === "public" ? (
                        <button
                          type="button"
                          onClick={() => approveToPortfolio(r)}
                          className="rounded-lg bg-electric-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700"
                        >
                          {r.approved_for_portfolio ? "Re-sync Card" : "Approve Public"}
                        </button>
                      ) : (
                        <span className="font-mono text-[10px] text-slate-400">Private Locked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {runs.length > 0 && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-display text-sm font-bold text-navy-950">Recent Sync Runs</h2>
          <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
            {runs.map((run) => (
              <li key={run.id} className="font-mono">
                {new Date(run.created_at).toLocaleString("en-IN")} · {run.status} · {run.repos_upserted}/{run.repos_found} ({run.mode})
              </li>
            ))}
          </ul>
        </div>
      )}
    </AdminShell>
  );
}
