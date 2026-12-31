# VYOM Websolutions — Official Website & Admin Portal

> **Technology that moves your business forward.**

Production-grade corporate website and protected admin portal for **VYOM Websolutions**, focused on AI, SaaS, software development, and digital transformation for Indian MSMEs and startups.

Built strictly for **zero/low-cost infrastructure (₹0–₹5,000)**:
- **Frontend:** Next.js 16 (App Router, static export `output: "export"`), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, Zod.
- **Hosting:** Cloudflare Pages Free (`https://vyom-websolutions.pages.dev`) + lightweight Pages Functions for clean dynamic detail URLs (`/portfolio/<slug>`, `/admin/leads/<id>`).
- **Backend & Auth:** Supabase Free Tier (PostgreSQL 17, Row Level Security, Auth, Storage, Edge Functions).

> **Honesty & Transparency:** No fabricated clients, awards, certifications, testimonials, incorporation claims, phone numbers, or unverified office addresses are included.

## Repository Structure

```text
├── src/
│   ├── app/                  # Public & /admin App Router pages, sitemap.ts, robots.ts, icon.svg
│   ├── components/
│   │   ├── layout/           # Header, Footer, SiteFrame
│   │   ├── ui/               # BrandLogo, WhatsAppButton, TurnstileWidget, Breadcrumbs, FaqAccordion
│   │   ├── sections/         # HomeHero, BusinessOsShowcase, PortfolioShowcase, Forms, Templates
│   │   └── admin/            # AdminShell (server-verified guard), ImageUploader
│   ├── config/site.ts        # Editable defaults, services, industries, FAQs, routes
│   ├── hooks/useSiteSettings.ts
│   ├── lib/
│   │   ├── supabase/         # Browser client & Edge Function form caller
│   │   ├── validation/       # Zod schemas, CSV injection protection, slugify
│   │   └── seo/              # Metadata, canonical URLs, JSON-LD builders
│   ├── styles/globals.css
│   └── types/database.ts
├── functions/                # Cloudflare Pages Functions for /portfolio/<slug> & /admin/leads/<id>
├── supabase/
│   ├── migrations/           # SQL schema, RLS, triggers, storage bucket, rate-limit RPC, defaults
│   ├── functions/            # submit-public-form Edge Function (rate limit, Turnstile, Resend optional)
│   ├── tests/                # pgTAP RLS security verification suite
│   ├── config.toml
│   └── setup-admin.sql       # Manual secure admin role assignment
├── public/
│   ├── images/               # Custom SVGs (og-default, hero-architecture, businessos-preview)
│   ├── icons/                # VYOM brand mark SVG
│   └── _headers              # Security headers & noindex for /admin/*
└── docs/
    ├── setup.md
    ├── deployment.md
    ├── security.md
    ├── admin-guide.md
    └── environment-variables.md
```

## Quick Start (Local Development)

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

- [Setup Guide](./docs/setup.md)
- [Cloudflare Pages Deployment Guide](./docs/deployment.md)
- [Environment Variables](./docs/environment-variables.md)
- [Security Architecture & Checklist](./docs/security.md)
- [Admin Portal Guide](./docs/admin-guide.md)
