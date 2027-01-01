"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send, ShieldCheck } from "lucide-react";
import {
  BUDGET_OPTIONS,
  SERVICE_OPTIONS,
  enquirySchema,
} from "@/lib/validation/schemas";
import { submitPublicForm } from "@/lib/supabase/forms";
import { isPublicSupabaseConfigured } from "@/lib/supabase/public-rest";
import { TurnstileWidget } from "@/components/ui/TurnstileWidget";

interface EnquiryFormProps {
  defaultService?: string;
}

export function EnquiryForm({ defaultService = "Business Website Development" }: EnquiryFormProps) {
  const startedAtRef = useRef<number>(0);
  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState<string>(
    (SERVICE_OPTIONS as readonly string[]).includes(defaultService)
      ? defaultService
      : SERVICE_OPTIONS[0],
  );
  const [budget, setBudget] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    id?: string;
    emailNotification?: string;
  } | null>(null);

  const handleTurnstileVerify = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);
  const handleTurnstileExpire = useCallback(() => {
    setTurnstileToken("");
  }, []);

  const configured = isPublicSupabaseConfigured();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);
    setFieldErrors({});

    const parsed = enquirySchema.safeParse({
      name,
      business_name: businessName,
      email,
      phone,
      service,
      budget,
      message,
      consent_given: consent,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    const result = await submitPublicForm({
      formType: "enquiry",
      payload: parsed.data,
      honeypot,
      turnstileToken,
      formStartedAt: startedAtRef.current,
    });
    setSubmitting(false);

    if (!result.ok) {
      setServerError(result.error ?? "Could not submit your enquiry.");
      return;
    }

    setSuccessInfo({
      id: result.id,
      emailNotification: result.emailNotification,
    });
    setName("");
    setBusinessName("");
    setEmail("");
    setPhone("");
    setBudget("");
    setMessage("");
    setConsent(false);
    setHoneypot("");
    startedAtRef.current = Date.now();
  }

  if (successInfo) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-8">
        <CheckCircle2 className="h-10 w-10 text-emerald-600" aria-hidden="true" />
        <h3 className="mt-4 font-display text-2xl font-bold text-navy-950">
          Enquiry received securely
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          Thank you for reaching out to VYOM Websolutions. Your project brief has
          been stored privately inside our protected database and is visible only
          to authorized administrators.
        </p>
        {successInfo.id && (
          <p className="mt-3 font-mono text-xs text-slate-600">
            Reference ID: {successInfo.id.slice(0, 8)}
          </p>
        )}
        {successInfo.emailNotification === "not_configured" && (
          <p className="mt-3 rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2.5 text-xs text-slate-600">
            Note: Instant email notifications are optional and not yet configured
            for this deployment. Your enquiry is safely saved in the Admin Portal.
          </p>
        )}
        <button
          type="button"
          onClick={() => setSuccessInfo(null)}
          className="mt-6 rounded-xl bg-navy-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 focus-ring"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 transition-colors focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-600/20";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {!configured && (
        <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <p>
            <strong>Setup required:</strong> Supabase environment variables are not
            connected in this build yet. Submissions are disabled until{" "}
            <span className="font-mono">NEXT_PUBLIC_SUPABASE_URL</span>,{" "}
            <span className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</span>, and
            the <span className="font-mono">submit-public-form</span> Edge Function
            are configured.
          </p>
        </div>
      )}

      {/* Honeypot spam trap — hidden from real users */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="enq-website-url">Website</label>
        <input
          id="enq-website-url"
          name="website_url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-name" className="text-sm font-medium text-navy-950">
            Full name <span className="text-rose-600">*</span>
          </label>
          <input
            id="enq-name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-business" className="text-sm font-medium text-navy-950">
            Business name
          </label>
          <input
            id="enq-business"
            type="text"
            autoComplete="organization"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Company or venture name"
            className={inputClass}
          />
          {fieldErrors.business_name && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.business_name}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-email" className="text-sm font-medium text-navy-950">
            Email address <span className="text-rose-600">*</span>
          </label>
          <input
            id="enq-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@business.com"
            className={inputClass}
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-phone" className="text-sm font-medium text-navy-950">
            Phone / WhatsApp (optional)
          </label>
          <input
            id="enq-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 ..."
            className={inputClass}
          />
          {fieldErrors.phone && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.phone}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-service" className="text-sm font-medium text-navy-950">
            Service interested in <span className="text-rose-600">*</span>
          </label>
          <select
            id="enq-service"
            value={service}
            onChange={(e) => setService(e.target.value)}
            className={inputClass}
          >
            {SERVICE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          {fieldErrors.service && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.service}</p>
          )}
        </div>

        <div>
          <label htmlFor="enq-budget" className="text-sm font-medium text-navy-950">
            Estimated budget range
          </label>
          <select
            id="enq-budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className={inputClass}
          >
            <option value="">Select a range (optional)</option>
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="enq-message" className="text-sm font-medium text-navy-950">
          Project description <span className="text-rose-600">*</span>
        </label>
        <textarea
          id="enq-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what you are building, key goals, and any preferred timeline..."
          className={inputClass}
        />
        {fieldErrors.message && (
          <p className="mt-1 text-xs text-rose-600">{fieldErrors.message}</p>
        )}
      </div>

      <div>
        <label className="flex items-start gap-3 text-xs leading-relaxed text-slate-600">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-electric-600 focus:ring-electric-600"
          />
          <span>
            I consent to VYOM Websolutions storing these details privately to
            respond to my project enquiry. Enquiries are never published publicly.
          </span>
        </label>
        {fieldErrors.consent_given && (
          <p className="mt-1 text-xs text-rose-600">{fieldErrors.consent_given}</p>
        )}
      </div>

      <TurnstileWidget
        onVerify={handleTurnstileVerify}
        onExpire={handleTurnstileExpire}
      />

      {serverError && (
        <div
          role="alert"
          className="flex gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-electric-600" aria-hidden="true" />
          <span>Rate-limited &amp; validated server-side via Edge Functions.</span>
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-electric-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(37,99,235,0.28)] transition-all hover:bg-blue-700 disabled:opacity-60 focus-ring"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Submitting…</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit Enquiry</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
