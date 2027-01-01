"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { NAV_LINKS } from "@/config/site";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { homepage } = useSiteSettings();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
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

  const isHome = pathname === "/";
  const darkSurface = isHome && !scrolled && !mobileOpen;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {homepage.announcement_enabled && homepage.announcement_text && (
        <div className="bg-electric-600 px-4 py-1.5 text-center text-xs font-medium text-white">
          <Link
            href={homepage.announcement_href || "/products/businessos"}
            className="inline-flex items-center gap-1.5 hover:underline focus-ring rounded"
          >
            <span>{homepage.announcement_text}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}

      <div
        className={`transition-colors duration-200 ${
          darkSurface
            ? "bg-navy-950/70 backdrop-blur-sm border-b border-white/10"
            : "bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_6px_24px_rgba(7,20,38,0.05)]"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo variant={darkSurface ? "dark" : "light"} />

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.href ||
                pathname?.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={false}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-ring ${
                    active
                      ? darkSurface
                        ? "bg-white/12 text-cyan-accent"
                        : "bg-electric-600/8 text-electric-600"
                      : darkSurface
                        ? "text-slate-200 hover:bg-white/8 hover:text-white"
                        : "text-slate-700 hover:bg-slate-100 hover:text-navy-950"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              href="/contact"
              prefetch={false}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-ring ${
                darkSurface
                  ? "bg-electric-600 text-white hover:bg-blue-500 shadow-[0_8px_24px_rgba(37,99,235,0.35)]"
                  : "bg-navy-950 text-white hover:bg-navy-900 shadow-sm"
              }`}
            >
              <span>Start a Project</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors focus-ring lg:hidden ${
              darkSurface
                ? "text-white hover:bg-white/10"
                : "text-navy-950 hover:bg-slate-100"
            }`}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            key="mobile-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="border-b border-slate-200 bg-white px-4 pb-6 pt-3 shadow-xl lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const active =
                  pathname === link.href ||
                  pathname?.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    prefetch={false}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-4 py-3 text-base font-medium transition-colors focus-ring ${
                      active
                        ? "bg-electric-600/10 text-electric-600"
                        : "text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-100 pt-4">
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-950 px-4 py-3 text-sm font-semibold text-white hover:bg-navy-900 focus-ring"
                >
                  <span>Start a Project</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
