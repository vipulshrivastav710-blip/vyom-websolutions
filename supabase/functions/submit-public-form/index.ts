import { createClient } from "jsr:@supabase/supabase-js@2";

const MAX_BODY_BYTES = 16_384;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_RE = /^[0-9+\-() ]{0,24}$/;
const MIN_FORM_FILL_MS = 1_200;

const ALLOWED_SERVICES = new Set([
  "Business Website Development",
  "E-commerce Development",
  "Custom Web Applications",
  "AI Chatbot Integrations",
  "AI Workflow Automation",
  "Business Process Automation",
  "SaaS Product Development",
  "Website Maintenance",
  "Other / Discovery Consultation",
]);

const ALLOWED_BUDGETS = new Set([
  "",
  "Under ₹25,000",
  "₹25,000 – ₹75,000",
  "₹75,000 – ₹2,00,000",
  "₹2,00,000 – ₹5,00,000",
  "₹5,00,000+",
  "Not sure yet",
]);

function getAllowedOrigin(reqOrigin: string | null): string | null {
  const configured = (Deno.env.get("ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  const defaults = [
    "https://vyom-websolutions.pages.dev",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ];

  const allowlist = configured.length > 0 ? configured : defaults;
  if (!reqOrigin) return allowlist[0] ?? null;
  if (allowlist.includes(reqOrigin)) return reqOrigin;

  // Allow Cloudflare Pages preview deployments for this project only
  if (/^https:\/\/[a-z0-9-]+\.vyom-websolutions\.pages\.dev$/i.test(reqOrigin)) {
    return reqOrigin;
  }

  return null;
}

function corsHeaders(origin: string | null): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin ?? "https://vyom-websolutions.pages.dev",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
    "Content-Type": "application/json",
    "X-Content-Type-Options": "nosniff",
  };
}

function json(status: number, body: Record<string, unknown>, origin: string | null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders(origin),
  });
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, maxLen);
}

async function hashIp(ip: string): Promise<string> {
  const salt = Deno.env.get("RATE_LIMIT_SALT") ?? Deno.env.get("SUPABASE_URL") ?? "vyom";
  const data = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function maybeSendNotificationEmail(
  subject: string,
  lines: Array<[string, string]>,
): Promise<"sent" | "not_configured" | "failed"> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const to = Deno.env.get("ENQUIRY_NOTIFICATION_TO");
  const from = Deno.env.get("RESEND_FROM_EMAIL");

  if (!apiKey || !to || !from) {
    return "not_configured";
  }

  const rowsHtml = lines
    .map(
      ([label, val]) =>
        `<tr><td style="padding:6px 12px;font-weight:600;color:#0B1F3A;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:6px 12px;color:#172033;white-space:pre-wrap;">${escapeHtml(val || "—")}</td></tr>`,
    )
    .join("");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html: `<div style="font-family:system-ui,sans-serif;max-width:600px;"><h2 style="color:#071426;">${escapeHtml(subject)}</h2><table style="border-collapse:collapse;width:100%;">${rowsHtml}</table><p style="font-size:12px;color:#64748b;margin-top:16px;">Log in to your VYOM admin portal to review and follow up.</p></div>`,
      }),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

Deno.serve(async (req: Request) => {
  const originHeader = req.headers.get("origin");
  const allowedOrigin = getAllowedOrigin(originHeader);

  if (req.method === "OPTIONS") {
    if (originHeader && !allowedOrigin) {
      return new Response(null, { status: 403 });
    }
    return new Response(null, { status: 204, headers: corsHeaders(allowedOrigin) });
  }

  if (req.method !== "POST") {
    return json(405, { ok: false, error: "Method not allowed." }, allowedOrigin);
  }

  if (originHeader && !allowedOrigin) {
    return json(403, { ok: false, error: "Origin not permitted." }, null);
  }

  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BODY_BYTES) {
    return json(413, { ok: false, error: "Payload is too large." }, allowedOrigin);
  }

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) {
      return json(413, { ok: false, error: "Payload is too large." }, allowedOrigin);
    }
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return json(400, { ok: false, error: "Invalid JSON payload." }, allowedOrigin);
  }

  // Honeypot spam trap — silently reject bots
  const honeypot = cleanText(body.website_url ?? body.honeypot, 200);
  if (honeypot.length > 0) {
    return json(400, { ok: false, error: "Submission rejected." }, allowedOrigin);
  }

  // Minimum time-on-form heuristic (guards against instant headless blasts)
  if (typeof body.formStartedAt === "number" && Number.isFinite(body.formStartedAt)) {
    const elapsed = Date.now() - body.formStartedAt;
    if (elapsed >= 0 && elapsed < MIN_FORM_FILL_MS) {
      return json(429, { ok: false, error: "Please take a moment before submitting." }, allowedOrigin);
    }
  }

  const formType = cleanText(body.formType, 32);
  if (formType !== "enquiry" && formType !== "pilot_request" && formType !== "message") {
    return json(400, { ok: false, error: "Unsupported form type." }, allowedOrigin);
  }

  const payload =
    body.payload && typeof body.payload === "object" && !Array.isArray(body.payload)
      ? (body.payload as Record<string, unknown>)
      : null;

  if (!payload) {
    return json(400, { ok: false, error: "Missing form payload." }, allowedOrigin);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return json(503, { ok: false, error: "Submission service is not configured yet." }, allowedOrigin);
  }

  const clientIp =
    req.headers.get("cf-connecting-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  // Verify Cloudflare Turnstile ONLY if secret key is configured
  const turnstileSecret = Deno.env.get("TURNSTILE_SECRET_KEY");
  if (turnstileSecret) {
    const token = cleanText(body.turnstileToken, 2048);
    if (!token) {
      return json(400, { ok: false, error: "Please complete the verification challenge." }, allowedOrigin);
    }

    try {
      const verifyBody = new URLSearchParams();
      verifyBody.set("secret", turnstileSecret);
      verifyBody.set("response", token);
      if (clientIp !== "unknown") {
        verifyBody.set("remoteip", clientIp);
      }

      const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: verifyBody,
      });
      const outcome = (await verifyRes.json()) as { success?: boolean };
      if (!outcome.success) {
        return json(403, { ok: false, error: "Verification check failed. Please try again." }, allowedOrigin);
      }
    } catch {
      return json(502, { ok: false, error: "Unable to verify challenge right now." }, allowedOrigin);
    }
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Per-IP-hash sliding-window rate limit stored in non-exposed private.rate_limits
  const ipHash = await hashIp(clientIp);
  const { data: allowed, error: rlError } = await supabase.rpc("consume_rate_limit", {
    p_bucket: `form:${formType}`,
    p_ip_hash: ipHash,
    p_max_hits: 5,
    p_window_seconds: 900,
  });

  if (rlError) {
    return json(500, { ok: false, error: "Unable to process submission right now." }, allowedOrigin);
  }
  if (!allowed) {
    return json(
      429,
      { ok: false, error: "Too many submissions received. Please wait 15 minutes and try again." },
      allowedOrigin,
    );
  }

  if (formType === "enquiry") {
    const name = cleanText(payload.name, 120);
    const business_name = cleanText(payload.business_name, 160);
    const email = cleanText(payload.email, 254).toLowerCase();
    const phone = cleanText(payload.phone, 24);
    const service = cleanText(payload.service, 120);
    const budget = cleanText(payload.budget, 80);
    const message = cleanText(payload.message, 4000);
    const consent_given = payload.consent_given === true;

    if (name.length < 2) {
      return json(400, { ok: false, error: "Please enter your name." }, allowedOrigin);
    }
    if (!EMAIL_RE.test(email)) {
      return json(400, { ok: false, error: "Please enter a valid email address." }, allowedOrigin);
    }
    if (!PHONE_RE.test(phone)) {
      return json(400, { ok: false, error: "Please enter a valid phone number." }, allowedOrigin);
    }
    if (!ALLOWED_SERVICES.has(service)) {
      return json(400, { ok: false, error: "Please choose a valid service." }, allowedOrigin);
    }
    if (!ALLOWED_BUDGETS.has(budget)) {
      return json(400, { ok: false, error: "Please choose a valid budget range." }, allowedOrigin);
    }
    if (message.length < 10) {
      return json(400, { ok: false, error: "Please share at least 10 characters about your project." }, allowedOrigin);
    }
    if (!consent_given) {
      return json(400, { ok: false, error: "Please confirm consent so we can respond to your enquiry." }, allowedOrigin);
    }

    const { data, error } = await supabase
      .from("enquiries")
      .insert({
        name,
        business_name,
        email,
        phone,
        service,
        budget,
        message,
        consent_given: true,
        status: "New",
      })
      .select("id")
      .single();

    if (error || !data) {
      return json(500, { ok: false, error: "Failed to save enquiry. Please try again." }, allowedOrigin);
    }

    const emailNotification = await maybeSendNotificationEmail(
      `New VYOM Enquiry: ${service}`,
      [
        ["Name", name],
        ["Business", business_name],
        ["Email", email],
        ["Phone", phone],
        ["Service", service],
        ["Budget", budget],
        ["Project Brief", message],
      ],
    );

    return json(201, { ok: true, id: data.id, emailNotification }, allowedOrigin);
  }

  if (formType === "pilot_request") {
    const name = cleanText(payload.name, 120);
    const business_name = cleanText(payload.business_name, 160);
    const email = cleanText(payload.email, 254).toLowerCase();
    const phone = cleanText(payload.phone, 24);
    const business_category = cleanText(payload.business_category, 120);
    const requirements = cleanText(payload.requirements, 3000);
    const consent_given = payload.consent_given === true;

    if (name.length < 2 || business_name.length < 2) {
      return json(400, { ok: false, error: "Please provide your name and business name." }, allowedOrigin);
    }
    if (!EMAIL_RE.test(email)) {
      return json(400, { ok: false, error: "Please enter a valid email address." }, allowedOrigin);
    }
    if (!PHONE_RE.test(phone)) {
      return json(400, { ok: false, error: "Please enter a valid phone number." }, allowedOrigin);
    }
    if (business_category.length < 2) {
      return json(400, { ok: false, error: "Please select your business category." }, allowedOrigin);
    }
    if (requirements.length < 10) {
      return json(400, { ok: false, error: "Please briefly describe your requirements." }, allowedOrigin);
    }
    if (!consent_given) {
      return json(400, { ok: false, error: "Please confirm consent to join the pilot list." }, allowedOrigin);
    }

    const { data, error } = await supabase
      .from("pilot_requests")
      .insert({
        name,
        business_name,
        email,
        phone,
        business_category,
        requirements,
        consent_given: true,
        status: "New",
      })
      .select("id")
      .single();

    if (error || !data) {
      return json(500, { ok: false, error: "Failed to save pilot request. Please try again." }, allowedOrigin);
    }

    const emailNotification = await maybeSendNotificationEmail(
      `New BusinessOS Pilot Request: ${business_name}`,
      [
        ["Name", name],
        ["Business", business_name],
        ["Email", email],
        ["Phone", phone],
        ["Category", business_category],
        ["Requirements", requirements],
      ],
    );

    return json(201, { ok: true, id: data.id, emailNotification }, allowedOrigin);
  }

  // General message (e.g., Careers / Press / General)
  const name = cleanText(payload.name, 120);
  const email = cleanText(payload.email, 254).toLowerCase();
  const subject = cleanText(payload.subject, 200);
  const message = cleanText(payload.message, 4000);

  if (name.length < 2) {
    return json(400, { ok: false, error: "Please enter your name." }, allowedOrigin);
  }
  if (!EMAIL_RE.test(email)) {
    return json(400, { ok: false, error: "Please enter a valid email address." }, allowedOrigin);
  }
  if (subject.length < 2) {
    return json(400, { ok: false, error: "Please enter a subject." }, allowedOrigin);
  }
  if (message.length < 10) {
    return json(400, { ok: false, error: "Please enter a message of at least 10 characters." }, allowedOrigin);
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({ name, email, subject, message, status: "Unread" })
    .select("id")
    .single();

  if (error || !data) {
    return json(500, { ok: false, error: "Failed to send message. Please try again." }, allowedOrigin);
  }

  const emailNotification = await maybeSendNotificationEmail(
    `New VYOM Message: ${subject}`,
    [
      ["Name", name],
      ["Email", email],
      ["Subject", subject],
      ["Message", message],
    ],
  );

  return json(201, { ok: true, id: data.id, emailNotification }, allowedOrigin);
});
