"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail } from "lucide-react";
import { messageSchema } from "@/lib/validation/schemas";
import { submitPublicForm } from "@/lib/supabase/forms";
import { TurnstileWidget } from "@/components/ui/TurnstileWidget";

export function MessageForm({ defaultSubject = "General / Careers Note" }: { defaultSubject?: string }) {
  const startedAtRef = useRef<number>(0);
  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);

  const onVerify = useCallback((t: string) => setTurnstileToken(t), []);
  const onExpire = useCallback(() => setTurnstileToken(""), []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setServerError(null);
    setErrors({});

    const parsed = messageSchema.safeParse({ name, email, subject, message });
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
      formType: "message",
      payload: parsed.data,
      honeypot,
      turnstileToken,
      formStartedAt: startedAtRef.current,
    });
    setSubmitting(false);

    if (!res.ok) {
      setServerError(res.error ?? "Could not send message.");
      return;
    }

    setSentId(res.id ?? "sent");
    setName("");
    setEmail("");
    setMessage("");
    setHoneypot("");
    startedAtRef.current = Date.now();
  }

  if (sentId) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6">
        <CheckCircle2 className="h-8 w-8 text-emerald-600" aria-hidden="true" />
        <h3 className="mt-3 font-display text-xl font-bold text-navy-950">
          Message received
        </h3>
        <p className="mt-1.5 text-sm text-slate-700">
          Thank you for writing in. Your note is saved privately for review.
        </p>
        <button
          type="button"
          onClick={() => setSentId(null)}
          className="mt-4 rounded-xl bg-navy-950 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900 focus-ring"
        >
          Send another message
        </button>
      </div>
    );
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 focus:border-electric-600 focus:outline-none focus:ring-2 focus:ring-electric-600/20";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="msg-hp">Website</label>
        <input
          id="msg-hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="msg-name" className="text-sm font-medium text-navy-950">
            Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="msg-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
          {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="msg-email" className="text-sm font-medium text-navy-950">
            Email <span className="text-rose-600">*</span>
          </label>
          <input
            id="msg-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="msg-subject" className="text-sm font-medium text-navy-950">
          Subject <span className="text-rose-600">*</span>
        </label>
        <input
          id="msg-subject"
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className={inputClass}
        />
        {errors.subject && <p className="mt-1 text-xs text-rose-600">{errors.subject}</p>}
      </div>

      <div>
        <label htmlFor="msg-body" className="text-sm font-medium text-navy-950">
          Message <span className="text-rose-600">*</span>
        </label>
        <textarea
          id="msg-body"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share links to your GitHub/portfolio, skills, or question..."
          className={inputClass}
        />
        {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message}</p>}
      </div>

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
        className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 focus-ring"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Sending…</span>
          </>
        ) : (
          <>
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>Send Message</span>
          </>
        )}
      </button>
    </form>
  );
}
