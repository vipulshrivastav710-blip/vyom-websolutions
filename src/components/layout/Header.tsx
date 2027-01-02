"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, User, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const PRIMARY_NAV = [
  { label: "Products", href: "/products" },
  { label: "Marketplace", href: "/marketplace" },
  { label: "Solutions", href: "/solutions" },
  { label: "AI Labs", href: "/ai-labs" },
  { label: "Developers", href: "/developers" },
  { label: "Portfolio", href: "/portfolio" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { homepage } = useSiteSettings();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {homepage.announcement_enabled && homepage.announcement_text && (
        <div className="bg-navy-950 px-4 py-1.5 text-center text-xs font-medium text-white">
          <Link
            href={homepage.announcement_href || "/products/businessos"}
            prefetch={false}
            className="inline-flex items-center gap-1.5 hover:underline focus-ring rounded"
          >
            <span>{homepage.announcement_text}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-cyan-accent" aria-hidden="true" />
          </Link>
        </div>
      )}

      <div
        className={`transition-colors duration-200 border-b ${
          scrolled || mobileOpen
            ? "bg-white/95 backdrop-blur-md border-slate-200 shadow-[0_4px_20px_rgba(7,20,38,0.05)]"
            : "bg-white/88 backdrop-blur-sm border-slate-200/70"
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo variant="light" />

          <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 lg:flex">
            {PRIMARY_NAV.map((link) => {
              const active =
                pathname === link.href || pathname?.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={false}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-ring ${
                    active
                      ? "bg-electric-600/8 text-electric-600"
                      : "text-slate-700 hover:bg-slate-100 hover:text-navy-950"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <Link
              href="/portal"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-navy-950 focus-ring"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Portal</span>
            </Link>
            <Link
              href="/contact"
              prefetch={false}
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy-950 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-electric-600 focus-ring"
            >
              <span>Start Building</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-navy-950 hover:bg-slate-100 focus-ring lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            key="mobile-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="border-b border-slate-200 bg-white px-4 pb-6 pt-3 shadow-xl lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {PRIMARY_NAV.map((link) => {
                const active =
                  pathname === link.href || pathname?.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    prefetch={false}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-4 py-3 text-base font-medium ${
                      active
                        ? "bg-electric-600/10 text-electric-600"
                        : "text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/about"
                prefetch={false}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-4 py-3 text-base font-medium text-slate-800 hover:bg-slate-50"
              >
                About VYOM
              </Link>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
                <Link
                  href="/portal"
                  prefetch={false}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-navy-950"
                >
                  <User className="h-4 w-4" />
                  <span>Portal</span>
                </Link>
                <Link
                  href="/contact"
                  prefetch={false}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-950 px-3 py-3 text-sm font-semibold text-white"
                >
                  <span>Contact</span>
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
