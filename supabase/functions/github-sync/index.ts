import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * VYOM Digital Products — GitHub Repository Intelligence Sync Edge Function
 * Strictly requires an authenticated admin/super_admin JWT.
 * Uses optional server-side GITHUB_TOKEN secret for authorized private repo discovery
 * (never exposed to browser). Without GITHUB_TOKEN, syncs public repositories only.
 * Never publishes private source code or client projects without explicit admin approval.
 */

const DEFAULT_LOGIN = "vipulshrivastav710-blip";

function getAllowedOrigin(reqOrigin: string | null): string {
  const defaults = [
    "https://vyom-websolutions.pages.dev",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ];
  if (!reqOrigin) return defaults[0];
  if (defaults.includes(reqOrigin)) return reqOrigin;
  if (/^https:\/\/[a-z0-9-]+\.vyom-websolutions\.pages\.dev$/i.test(reqOrigin)) {
    return reqOrigin;
  }
  return defaults[0];
}

function corsHeaders(origin: string): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Content-Type": "application/json",
    "Vary": "Origin",
  };
}

function json(status: number, body: Record<string, unknown>, origin: string) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders(origin) });
}

interface GitHubRepoApi {
  id: number;
  name: string;
  full_name: string;
  owner: { login: string };
  description: string | null;
  language: string | null;
  topics?: string[];
  html_url: string;
  homepage: string | null;
  private: boolean;
  visibility?: string;
  archived: boolean;
  fork: boolean;
  pushed_at: string | null;
}

Deno.serve(async (req: Request) => {
  const origin = getAllowedOrigin(req.headers.get("origin"));
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  if (req.method !== "POST") {
    return json(405, { ok: false, error: "Method not allowed." }, origin);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !serviceRoleKey || !anonKey) {
    return json(503, { ok: false, error: "Supabase runtime env not configured." }, origin);
  }

  const authHeader = req.headers.get("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return json(401, { ok: false, error: "Administrator bearer token required." }, origin);
  }

  const callerClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: userData, error: userErr } = await callerClient.auth.getUser();
  if (userErr || !userData.user) {
    return json(401, { ok: false, error: "Invalid or expired session." }, origin);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: profile } = await adminClient
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (!profile || (profile.role !== "admin" && profile.role !== "super_admin")) {
    return json(403, { ok: false, error: "Administrator role required." }, origin);
  }

  let accountLogin = DEFAULT_LOGIN;
  try {
    const body = (await req.json().catch(() => ({}))) as { accountLogin?: string };
    if (body.accountLogin && /^[a-z0-9-]+$/i.test(body.accountLogin)) {
      accountLogin = body.accountLogin;
    }
  } catch {
    // default login
  }

  const githubToken = Deno.env.get("GITHUB_TOKEN")?.trim() ?? "";
  const ghHeaders: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "VYOM-Digital-Products-Sync",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (githubToken) {
    ghHeaders.Authorization = `Bearer ${githubToken}`;
  }

  const endpoint = githubToken
    ? `https://api.github.com/user/repos?per_page=100&sort=pushed&affiliation=owner`
    : `https://api.github.com/users/${encodeURIComponent(accountLogin)}/repos?per_page=100&sort=pushed&type=owner`;

  try {
    const ghRes = await fetch(endpoint, { headers: ghHeaders });
    if (!ghRes.ok) {
      await adminClient.from("github_sync_runs").insert({
        triggered_by: userData.user.id,
        account_login: accountLogin,
        mode: githubToken ? "oauth_token" : "public_api",
        status: "failed",
        error_summary: `GitHub API returned HTTP ${ghRes.status}`,
      });
      return json(502, { ok: false, error: `GitHub API returned HTTP ${ghRes.status}.` }, origin);
    }

    const repos = (await ghRes.json()) as GitHubRepoApi[];
    let upserted = 0;

    for (const r of repos) {
      const safeHome =
        r.homepage && /^https?:\/\//i.test(r.homepage.trim()) ? r.homepage.trim() : "";

      let readmeExcerpt = "";
      if (!r.private) {
        try {
          const rmRes = await fetch(
            `https://api.github.com/repos/${encodeURIComponent(r.full_name)}/readme`,
            { headers: ghHeaders },
          );
          if (rmRes.ok) {
            const rmJson = (await rmRes.json()) as { content?: string };
            if (rmJson.content) {
              const decoded = atob(rmJson.content.replace(/\s+/g, ""));
              readmeExcerpt = decoded.replace(/\u0000/g, "").slice(0, 1800);
            }
          }
        } catch {
          // ignore readme failure for individual repo
        }
      }

      const techSet = new Set<string>();
      if (r.language) techSet.add(r.language);
      for (const topic of r.topics ?? []) techSet.add(topic);

      const { error: upsertErr } = await adminClient
        .from("github_repositories")
        .upsert(
          {
            github_id: r.id,
            owner_login: r.owner.login,
            name: r.name,
            full_name: r.full_name,
            description: (r.description ?? "").slice(0, 2000),
            readme_excerpt: readmeExcerpt,
            primary_language: (r.language ?? "").slice(0, 80),
            topics: r.topics ?? [],
            technologies: Array.from(techSet),
            html_url: r.html_url,
            deployment_url: safeHome,
            visibility: r.private ? "private" : (r.visibility === "internal" ? "internal" : "public"),
            is_archived: Boolean(r.archived),
            is_fork: Boolean(r.fork),
            pushed_at: r.pushed_at,
            last_synced_at: new Date().toISOString(),
          },
          { onConflict: "github_id", ignoreDuplicates: false },
        );

      if (!upsertErr) upserted += 1;
    }

    await adminClient.from("github_sync_runs").insert({
      triggered_by: userData.user.id,
      account_login: accountLogin,
      mode: githubToken ? "oauth_token" : "public_api",
      repos_found: repos.length,
      repos_upserted: upserted,
      status: upserted === repos.length ? "success" : "partial",
    });

    await adminClient.from("auth_events").insert({
      user_id: userData.user.id,
      event_type: "github_sync",
      severity: "info",
      details: { accountLogin, repos_found: repos.length, upserted },
    });

    return json(
      200,
      {
        ok: true,
        mode: githubToken ? "oauth_token" : "public_api",
        reposFound: repos.length,
        reposUpserted: upserted,
      },
      origin,
    );
  } catch {
    return json(500, { ok: false, error: "Unexpected error during GitHub sync." }, origin);
  }
});
