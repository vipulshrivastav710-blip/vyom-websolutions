"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { PrivacyNotice } from "@/components/ui/PrivacyNotice";

export function SiteFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAppShell =
    pathname?.startsWith("/admin") || pathname?.startsWith("/portal/dashboard") || pathname?.startsWith("/portal/businessos");

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-electric-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>
      {isAppShell ? (
        <main id="main-content" className="min-h-screen bg-surface-light">
          {children}
        </main>
      ) : (
        <div className="flex min-h-screen flex-col">
          <Header />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
          <PrivacyNotice />
        </div>
      )}
    </MotionConfig>
  );
}
