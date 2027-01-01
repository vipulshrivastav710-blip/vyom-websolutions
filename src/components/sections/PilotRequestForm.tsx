"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import {
  BUSINESS_CATEGORIES,
  pilotRequestSchema,
} from "@/lib/validation/schemas";
import { submitPublicForm } from "@/lib/supabase/forms";
import { isPublicSupabaseConfigured } from "@/lib/supabase/public-rest";
import { TurnstileWidget } from "@/components/ui/TurnstileWidget";

export function PilotRequestForm() {
  const startedAtRef = useRef<number>(0);
  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState<string>(BUSINESS_CATEGORIES[0]);
  const [requirements, setRequirements] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const onVerify = useCallback((t: string) => setTurnstileToken(t), []);
  const onExpire = useCallback(() => setTurnstileToken(""), []);
  const configured = isPublicSupabaseConfigured();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);
    setErrors({});

    const parsed = pilotRequestSchema.safeParse({
      name,
      business_name: businessName,
      email,
      phone,
      business_category: category,
      requirements,
      consent_given: consent,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setSubmitting(true);
    const res = await submitPublicForm({
      formType: "pilot_request",
      payload: parsed.data,
      honeypot,
      turnstileToken,
      formStartedAt: startedAtRef.current,
    });
    setSubmitting(false);

    if (!res.ok) {
      setServerError(res.error ?? "Unable to register pilot request.");
      return;
    }

    setDone(res.id ?? "submitted");
    setName("");
    setBusinessName("");
    setEmail("");
    setPhone("");
    setRequirements("");
    setConsent(false);
    setHoneypot("");
    startedAtRef.current = Date.now();
  }

  if (done) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-8">
        <CheckCircle2 className="h-9 w-9 text-emerald-600" aria-hidden="true" />
        <h3 className="mt-4 font-display text-2xl font-bold text-navy-950">
          Pilot interest registered
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          Thank you for expressing interest in VYOM BusinessOS. We review early
          pilot applications privately as core modules enter testing.
        </p>
        <p className="mt-3 font-mono text-xs text-slate-600">
          Reference: {done.slice(0, 8)}
        </p>
        <button
          type="button"
          onClick={() => setDone(null)}
          className="mt-5 rounded-xl bg-navy-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 focus-ring"
        >
          Register another business
        </button>
      </div>
    );
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-600/20";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {!configured && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <strong>Setup required:</strong> Connect Supabase credentials and deploy{" "}
          <span className="font-mono">submit-public-form</span> to activate live
          pilot registrations.
        </div>
      )}

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="pilot-website">Website</label>
        <input
          id="pilot-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pilot-name" className="text-sm font-medium text-navy-950">
            Your name <span className="text-rose-600">*</span>
          </label>
          <input
            id="pilot-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className={inputClass}
          />
          {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="pilot-biz" className="text-sm font-medium text-navy-950">
            Business name <span className="text-rose-600">*</span>
          </label>
          <input
            id="pilot-biz"
            type="text"
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Store, firm, or startup"
            className={inputClass}
          />
          {errors.business_name && (
            <p className="mt-1 text-xs text-rose-600">{errors.business_name}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pilot-email" className="text-sm font-medium text-navy-950">
            Email <span className="text-rose-600">*</span>
          </label>
          <input
            id="pilot-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@business.com"
            className={inputClass}
          />
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="pilot-phone" className="text-sm font-medium text-navy-950">
            Phone (optional)
          </label>
          <input
            id="pilot-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 ..."
            className={inputClass}
          />
          {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="pilot-cat" className="text-sm font-medium text-navy-950">
          Business category <span className="text-rose-600">*</span>
        </label>
        <select
          id="pilot-cat"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={inputClass}
        >
          {BUSINESS_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="pilot-req" className="text-sm font-medium text-navy-950">
          Key workflows you want to improve <span className="text-rose-600">*</span>
        </label>
        <textarea
          id="pilot-req"
          rows={4}
          required
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          placeholder="Example: tracking enquiries, GST billing, low-stock alerts, WhatsApp follow-ups..."
          className={inputClass}
        />
        {errors.requirements && (
          <p className="mt-1 text-xs text-rose-600">{errors.requirements}</p>
        )}
      </div>

      <label className="flex items-start gap-3 text-xs leading-relaxed text-slate-600">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-electric-600 focus:ring-electric-600"
        />
        <span>
          I understand VYOM BusinessOS is currently in development and consent to
          VYOM Websolutions storing this request privately for pilot cohort updates.
        </span>
      </label>
      {errors.consent_given && (
        <p className="text-xs text-rose-600">{errors.consent_given}</p>
      )}

      <TurnstileWidget onVerify={onVerify} onExpire={onExpire} />

      {serverError && (
        <div role="alert" className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-950 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-900 disabled:opacity-60 focus-ring sm:w-auto"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Registering…</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-cyan-accent" aria-hidden="true" />
            <span>Request Pilot Access</span>
          </>
        )}
      </button>
    </form>
  );
}
