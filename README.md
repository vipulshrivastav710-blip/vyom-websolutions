# VYOM Digital Products — Global Platform, Portal & Command Center

> **Build once. Deploy everywhere. Scale globally.**  
> Operated by **VYOM Websolutions** · Founder & CEO: **Vipul Shrivastava** · Origin: India · Market: Global

Unified technology platform powering five divisions under a single static-edge frontend, Cloudflare Pages Functions, and Supabase PostgreSQL RLS backend:

1. **VYOM Products** (`/products`, `/products/businessos`) — Proprietary SaaS & multi-tenant MSME BusinessOS.
2. **VYOM Marketplace** (`/marketplace`, `/marketplace/[slug]`) — Global digital product catalog (12 categories, INR/USD, search/filter/sort/compare, reviews, honest empty state until products ship).
3. **VYOM Solutions** (`/solutions`, `/services/*`, `/industries/*`) — Custom websites, SaaS, automation, and enterprise engineering.
4. **VYOM AI Labs** (`/ai-labs`) — Provider-independent AI gateway (`gemini` / `openai`) with graceful fallback.
5. **VYOM Developer Hub** (`/developers`) — Edge Functions, architecture blueprints, API references, and docs.

Plus:
- **GitHub Repository Intelligence** (`/admin/github` → curated `public.projects` portfolio, keeping private repos like `soc-trident-final` private and separating portfolio repos from marketplace SKUs).
- **Customer Portal** (`/portal`, `/portal/dashboard`, `/portal/businessos`) — Auth, Google OAuth hook, licenses, orders, support tickets, account security, and multi-tenant BusinessOS workspace.
- **Admin Command Center** (`/admin/*`) — 15 protected routes for overview metrics, leads, GitHub sync, marketplace, orders/licenses/subscriptions/coupons, clients, CMS, settings, audit logs, and security.

> **Honesty & Transparency:** Zero fabricated products, fake reviews, fake customers, fake revenue, fake payment success, awards, or incorporation claims.

## Tech Stack

- **Frontend:** Next.js 16 (`output: "export"`, `trailingSlash: true`), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, Zod.
- **Public Performance:** Zero `@supabase/supabase-js` on public pages (`src/lib/supabase/public-rest.ts` uses `fetch()` + 2-min SWR cache).
- **Hosting:** Cloudflare Pages Free (`https://vyom-websolutions.pages.dev`) + Pages Functions (`functions/`).
- **Backend:** Supabase PostgreSQL 17 (35 RLS-enabled `public` tables), Auth, Storage, and 4 Edge Functions (`submit-public-form`, `github-sync`, `ai-gateway`, `payment-webhook`).

## Quick Start

```bash
npm install
cp .env.example .env.local
# Populate NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

## Verification Scripts

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # ESLint (Next.js 16 flat config)
npm run build       # Static export build into ./out
npm run verify      # Runs all three checks
```

## Documentation

- [Architecture Overview](./docs/architecture.md)
- [Setup Guide](./docs/setup.md)
- [Cloudflare Pages Deployment Guide](./docs/deployment.md)
- [Environment Variables](./docs/environment-variables.md)
- [Security Architecture & Checklist](./docs/security.md)
- [Admin Portal Guide](./docs/admin-guide.md)
- [Testing & QA Report](./docs/testing-report.md)
