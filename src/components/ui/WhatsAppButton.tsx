"use client";

import { MessageCircle } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

interface WhatsAppButtonProps {
  message?: string;
  label?: string;
  variant?: "primary" | "outline" | "subtle";
  className?: string;
  showUnconfiguredNote?: boolean;
}

/**
 * Reusable WhatsApp CTA powered by Admin Settings (site_settings.contact.whatsapp_number)
 * or NEXT_PUBLIC_WHATSAPP_NUMBER. Never hardcodes an unverified phone number.
 */
export function WhatsAppButton({
  message = "Hello VYOM Websolutions, I would like to discuss a project.",
  label = "Chat on WhatsApp",
  variant = "outline",
  className = "",
  showUnconfiguredNote = false,
}: WhatsAppButtonProps) {
  const { contact } = useSiteSettings();
  const digits = (contact.whatsapp_number ?? "").replace(/\D/g, "");

  if (digits.length < 10) {
    if (!showUnconfiguredNote) return null;
    return (
      <div
        className={`rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600 ${className}`}
      >
        <span className="font-semibold text-navy-950">WhatsApp not configured yet.</span>{" "}
        Add a verified business number in <span className="font-mono">Admin → Settings</span>{" "}
        (or <span className="font-mono">NEXT_PUBLIC_WHATSAPP_NUMBER</span>) to enable direct
        WhatsApp chat. No unverified phone number is hardcoded.
      </div>
    );
  }

  const href = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  const styles =
    variant === "primary"
      ? "bg-emerald-600 text-white hover:bg-emerald-700 border border-emerald-600"
      : variant === "subtle"
        ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
        : "border border-slate-200 bg-white text-navy-950 hover:border-emerald-300 hover:bg-emerald-50/70";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-ring ${styles} ${className}`}
    >
      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
