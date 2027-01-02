"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const STORAGE_KEY = "vyom_privacy_ack_v1";

/**
 * Lightweight privacy-first notice. Zero third-party advertising trackers are used.
 */
export function PrivacyNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) {
        const t = window.setTimeout(() => setVisible(true), 600);
        return () => window.clearTimeout(t);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  if (!visible) return null;

  function dismiss(choice: "essential" | "acknowledged") {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // ignore
    }
    setVisible(false);
  }

  return (
    <div
      role="region"
      aria-label="Privacy notice"
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-md sm:left-auto sm:right-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-slate-600">
          We use only essential browser storage for login sessions and fast
          caching — no ad trackers. Read our{" "}
          <Link href="/privacy-policy" prefetch={false} className="font-semibold text-electric-600 hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => dismiss("essential")}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => dismiss("acknowledged")}
            className="rounded-lg bg-navy-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-900"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
