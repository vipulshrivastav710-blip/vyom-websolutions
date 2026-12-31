"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Shield, Sparkles, Zap } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export function HomeHero() {
  const { homepage } = useSiteSettings();

  return (
    <section className="relative overflow-hidden bg-navy-grid pb-20 pt-32 text-white lg:pb-28 lg:pt-40">
      {/* Subtle ambient glow accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-electric-600/20 blur-3xl animate-pulse-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full bg-cyan-accent/10 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 rounded-full border border-cyan-accent/30 bg-cyan-accent/10 px-3.5 py-1.5 font-mono text-xs font-medium text-cyan-accent"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>AI · SaaS · Digital Transformation for India</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.06 }}
            className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[58px]"
          >
            {homepage.hero_heading}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.12 }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            {homepage.hero_subheading}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.18 }}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl bg-electric-600 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_32px_rgba(37,99,235,0.42)] transition-all hover:bg-blue-500 focus-ring"
            >
              <span>Explore Services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/6 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:border-cyan-accent/50 hover:bg-white/12 focus-ring"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="h-4 w-4 text-cyan-accent" aria-hidden="true" />
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.28 }}
            className="mt-10 grid grid-cols-1 gap-3 border-t border-white/10 pt-7 sm:grid-cols-3"
          >
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <Zap className="h-4 w-4 shrink-0 text-cyan-accent" aria-hidden="true" />
              <span>Performance-first engineering</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <Shield className="h-4 w-4 shrink-0 text-cyan-accent" aria-hidden="true" />
              <span>Security &amp; RLS by design</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <Sparkles className="h-4 w-4 shrink-0 text-cyan-accent" aria-hidden="true" />
              <span>Built for Indian MSMEs</span>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.14 }}
          className="lg:col-span-5"
        >
          <div className="glass-dark relative overflow-hidden rounded-3xl p-4 shadow-2xl">
            <Image
              src="/images/hero-architecture.svg"
              alt="VYOM Websolutions connected system architecture illustrating AI workflows, web platforms, Postgres security, and BusinessOS"
              width={640}
              height={500}
              priority
              className="h-auto w-full rounded-2xl"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
