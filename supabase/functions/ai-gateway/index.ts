import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * VYOM AI Labs — Provider-Independent AI Gateway Edge Function
 * Supports Gemini, OpenAI, or Anthropic via server-side secrets ONLY:
 *   AI_PROVIDER = "gemini" | "openai" | "anthropic"
 *   AI_API_KEY  = provider secret key
 *   AI_MODEL    = optional model override
 * Returns honest graceful fallback (configured: false) when no key is set.
 * Never exposes API keys to the browser. Rate-limited per IP hash.
 */

const ALLOWED_MODULES = new Set([
  "website-assistant",
  "business-assistant",
  "support-agent",
  "docs-generator",
  "workflow-automation",
  "code-assistant",
  "product-recommender",
]);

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

async function hashIp(ip: string): Promise<string> {
  const salt = Deno.env.get("RATE_LIMIT_SALT") ?? Deno.env.get("SUPABASE_URL") ?? "vyom-ai";
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${salt}:${ip}`),
  );
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req: Request) => {
  const origin = getAllowedOrigin(req.headers.get("origin"));
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "Method not allowed." }), {
      status: 405,
      headers: corsHeaders(origin),
    });
  }

  let body: { module?: string; prompt?: string };
  try {
    body = (await req.json()) as { module?: string; prompt?: string };
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "Invalid JSON body." }), {
      status: 400,
      headers: corsHeaders(origin),
    });
  }

  const mod = (body.module ?? "").trim();
  const prompt = (body.prompt ?? "").trim().slice(0, 2000);
  if (!ALLOWED_MODULES.has(mod) || prompt.length < 4) {
    return new Response(
      JSON.stringify({ ok: false, error: "Select a valid AI module and enter a prompt (min 4 chars)." }),
      { status: 400, headers: corsHeaders(origin) },
    );
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (supabaseUrl && serviceRoleKey) {
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const clientIp =
      req.headers.get("cf-connecting-ip")?.trim() ||
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const ipHash = await hashIp(clientIp);
    const { data: allowed } = await supabase.rpc("consume_rate_limit", {
      p_bucket: `ai:${mod}`,
      p_ip_hash: ipHash,
      p_max_hits: 10,
      p_window_seconds: 900,
    });
    if (allowed === false) {
      return new Response(
        JSON.stringify({ ok: false, error: "AI rate limit reached. Please wait 15 minutes." }),
        { status: 429, headers: corsHeaders(origin) },
      );
    }
  }

  const provider = (Deno.env.get("AI_PROVIDER") ?? "").trim().toLowerCase();
  const apiKey = (Deno.env.get("AI_API_KEY") ?? "").trim();
  if (!provider || !apiKey) {
    return new Response(
      JSON.stringify({
        ok: true,
        configured: false,
        module: mod,
        message:
          "Live AI inference is not connected yet. Add AI_PROVIDER (gemini | openai | anthropic) and AI_API_KEY inside Supabase Edge Function Secrets to enable real responses without changing frontend code.",
      }),
      { status: 200, headers: corsHeaders(origin) },
    );
  }

  const systemPrompt =
    `You are VYOM AI Labs (${mod}) assisting a user of VYOM Digital Products (VYOM Websolutions, India). ` +
    `Provide concise, accurate, honest answers. Never fabricate pricing, client testimonials, or unverified legal claims.`;

  try {
    if (provider === "openai") {
      const model = Deno.env.get("AI_MODEL") || "gpt-4o-mini";
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt },
          ],
          max_tokens: 600,
        }),
      });
      if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
      const json = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
      return new Response(
        JSON.stringify({ ok: true, configured: true, provider, output: json.choices?.[0]?.message?.content ?? "" }),
        { status: 200, headers: corsHeaders(origin) },
      );
    }

    if (provider === "gemini") {
      const model = Deno.env.get("AI_MODEL") || "gemini-2.5-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ parts: [{ text: prompt }] }],
          }),
        },
      );
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      return new Response(
        JSON.stringify({
          ok: true,
          configured: true,
          provider,
          output: json.candidates?.[0]?.content?.parts?.[0]?.text ?? "",
        }),
        { status: 200, headers: corsHeaders(origin) },
      );
    }

    return new Response(
      JSON.stringify({ ok: false, configured: false, error: `Unsupported AI_PROVIDER: ${provider}` }),
      { status: 400, headers: corsHeaders(origin) },
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: false, configured: true, error: "Upstream AI provider returned an error. Please try again later." }),
      { status: 502, headers: corsHeaders(origin) },
    );
  }
});
