import { createClient } from "jsr:@supabase/supabase-js@2";

/**
 * VYOM Digital Products — Payment Webhook & Checkout Verification Blueprint
 * Supports Razorpay (INR) and Stripe (USD/Global) via server-side secrets ONLY.
 * Zero fake transactions: returns HTTP 503 until merchant credentials are configured.
 * Verifies HMAC-SHA256 webhook signatures using Web Crypto constant-time compare.
 */

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hmacSha256Hex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "Method not allowed." }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const url = new URL(req.url);
  const provider = url.searchParams.get("provider")?.toLowerCase() ?? "";
  const rawBody = await req.text();

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ ok: false, error: "Server not configured." }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (provider === "razorpay") {
    const secret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET");
    if (!secret) {
      return new Response(
        JSON.stringify({ ok: false, error: "Razorpay webhook secret not configured yet." }),
        { status: 503, headers: { "Content-Type": "application/json" } },
      );
    }
    const sig = req.headers.get("x-razorpay-signature") ?? "";
    const expected = await hmacSha256Hex(secret, rawBody);
    if (!timingSafeEqualHex(sig.toLowerCase(), expected.toLowerCase())) {
      return new Response(JSON.stringify({ ok: false, error: "Invalid signature." }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: { payment?: { entity?: { id?: string; order_id?: string } } };
    };
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    if (event.event === "payment.captured" && event.payload?.payment?.entity?.order_id) {
      const orderId = event.payload.payment.entity.order_id;
      const paymentId = event.payload.payment.entity.id ?? "";
      await supabase
        .from("orders")
        .update({ status: "paid", provider_payment_id: paymentId })
        .eq("provider", "razorpay")
        .eq("provider_order_id", orderId);
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (provider === "stripe") {
    const secret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    if (!secret) {
      return new Response(
        JSON.stringify({ ok: false, error: "Stripe webhook secret not configured yet." }),
        { status: 503, headers: { "Content-Type": "application/json" } },
      );
    }
    const header = req.headers.get("stripe-signature") ?? "";
    const parts = Object.fromEntries(
      header.split(",").map((kv) => {
        const [k, v] = kv.split("=");
        return [k?.trim() ?? "", v?.trim() ?? ""];
      }),
    );
    const timestamp = parts.t ?? "";
    const v1 = parts.v1 ?? "";
    if (!timestamp || !v1) {
      return new Response(JSON.stringify({ ok: false, error: "Missing Stripe signature." }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
    const expected = await hmacSha256Hex(secret, `${timestamp}.${rawBody}`);
    if (!timingSafeEqualHex(v1.toLowerCase(), expected.toLowerCase())) {
      return new Response(JSON.stringify({ ok: false, error: "Invalid Stripe signature." }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(
    JSON.stringify({ ok: false, error: "Payment provider not configured or unsupported." }),
    { status: 503, headers: { "Content-Type": "application/json" } },
  );
});
