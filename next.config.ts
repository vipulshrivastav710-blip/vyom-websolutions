import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export for free Cloudflare Pages hosting (outputs to ./out).
  // Protected backend operations run in Supabase Edge Functions + Postgres RLS.
  // Dynamic detail routes (/portfolio/<slug>, /admin/leads/<id>) are served
  // via Cloudflare Pages Functions falling back to /portfolio/view and /admin/leads/view.
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
};

export default nextConfig;
