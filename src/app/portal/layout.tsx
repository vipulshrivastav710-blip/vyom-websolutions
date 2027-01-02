import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Customer Portal",
    template: "%s | VYOM Portal",
  },
  description: "Secure customer portal for VYOM Digital Products.",
  robots: { index: false, follow: false, nocache: true },
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
