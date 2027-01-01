import {
  getPublicSupabaseAnonKey,
  getPublicSupabaseUrl,
  isPublicSupabaseConfigured,
} from "./public-rest";

export type PublicFormType = "enquiry" | "pilot_request" | "message";

export interface SubmitFormResult {
  ok: boolean;
  id?: string;
  emailNotification?: "sent" | "not_configured" | "failed";
  error?: string;
  notConfigured?: boolean;
}

/**
 * Submits public forms strictly through the Supabase Edge Function (`submit-public-form`).
 * Enforces server-side validation, honeypot check, Postgres sliding-window rate limiting,
 * and optional Cloudflare Turnstile verification before writing with service_role.
 */
export async function submitPublicForm(params: {
  formType: PublicFormType;
  payload: Record<string, unknown>;
  honeypot?: string;
  turnstileToken?: string;
  formStartedAt: number;
}): Promise<SubmitFormResult> {
  if (!isPublicSupabaseConfigured()) {
    return {
      ok: false,
      notConfigured: true,
      error:
        "Backend enquiry storage is not configured in this environment yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY and deploy the submit-public-form Edge Function to enable live submissions.",
    };
  }

  const endpoint = `${getPublicSupabaseUrl()}/functions/v1/submit-public-form`;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: getPublicSupabaseAnonKey(),
      },
      body: JSON.stringify({
        formType: params.formType,
        payload: params.payload,
        honeypot: params.honeypot ?? "",
        turnstileToken: params.turnstileToken ?? "",
        formStartedAt: params.formStartedAt,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      id?: string;
      emailNotification?: "sent" | "not_configured" | "failed";
      error?: string;
    };

    if (!res.ok || !data.ok) {
      return {
        ok: false,
        error: data.error || "Could not submit your request right now. Please try again shortly.",
      };
    }

    return {
      ok: true,
      id: data.id,
      emailNotification: data.emailNotification,
    };
  } catch {
    return {
      ok: false,
      error:
        "Unable to reach the submission service. Please check your internet connection or try again in a moment.",
    };
  }
}
