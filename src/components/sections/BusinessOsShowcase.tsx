"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Layers, Sparkles } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Reveal } from "@/components/ui/Reveal";
import type { FeatureStatus } from "@/types/database";

function statusBadge(status: FeatureStatus) {
  switch (status) {
    case "Available":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-400/30";
    case "Pilot":
      return "bg-cyan-accent/15 text-cyan-accent border-cyan-accent/30";
    case "In Development":
      return "bg-electric-600/25 text-blue-200 border-blue-400/35";
    default:
      return "bg-white/8 text-slate-300 border-white/15";
  }
}

export function BusinessOsShowcase({
  compact = false,
}: {
  compact?: boolean;
}) {
  const { businessos, businessosUpdates } = useSiteSettings();
  const visibleModules = compact
    ? businessos.modules.slice(0, 6)
    : businessos.modules;

  return (
    <section className="relative overflow-hidden bg-navy-950 py-20 text-white lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-12 h-80 w-80 rounded-full bg-electric-600/20 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-accent/30 bg-cyan-accent/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-accent">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{businessos.stage}</span>
            </span>

            <h2 className="mt-5 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
              {businessos.name}
            </h2>
            <p className="mt-3 text-lg font-medium text-cyan-accent/95">
              {businessos.tagline}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              {businessos.summary}
            </p>

            <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {visibleModules.map((mod) => (
                <div
                  key={mod.key}
                  className="rounded-2xl border border-white/10 bg-navy-900/70 p-4 transition-colors hover:border-cyan-accent/35"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-sm font-semibold text-white">
                      {mod.title}
                    </h3>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${statusBadge(
                        mod.status,
                      )}`}
                    >
                      {mod.status}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {mod.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products/businessos"
                className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 focus-ring"
              >
                <span>{businessos.pilot_open ? "Join Pilot Waitlist" : "Explore BusinessOS"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-white/10 focus-ring"
              >
                <Layers className="h-4 w-4 text-cyan-accent" aria-hidden="true" />
                <span>Product Roadmap</span>
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6">
            <div className="glass-dark overflow-hidden rounded-3xl p-3 sm:p-4 shadow-2xl">
              <Image
                src="/images/businessos-preview.svg"
                alt="Conceptual architecture diagram for VYOM BusinessOS showing planned modules for Indian MSMEs"
                width={760}
                height={460}
                className="h-auto w-full rounded-2xl"
              />
            </div>

            {!compact && businessosUpdates.length > 0 && (
              <div className="mt-6 rounded-2xl border border-white/10 bg-navy-900/60 p-5">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-cyan-accent">
                  Published Updates
                </h3>
                <ul className="mt-3 space-y-3">
                  {businessosUpdates.map((upd) => (
                    <li
                      key={upd.id}
                      className="border-b border-white/10 pb-3 last:border-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-white">{upd.title}</span>
                        <span className="font-mono text-slate-400">{upd.date}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {upd.summary}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
