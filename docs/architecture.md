# VYOM Digital Products — Architecture Overview

> **Build once. Deploy everywhere. Scale globally.**  
> Operated by **VYOM Websolutions** · Founder & CEO: **Vipul Shrivastava** · Origin: India · Market: Global

## 1. Ecosystem Divisions

| Division | Route | Purpose |
| --- | --- | --- |
| **VYOM Products** | `/products`, `/products/businessos` | Proprietary software & flagship multi-tenant MSME BusinessOS |
| **VYOM Marketplace** | `/marketplace`, `/marketplace/[slug]` | Global digital product catalog (12 categories, INR/USD, compare, reviews, zero fake listings) |
| **VYOM Solutions** | `/solutions`, `/services/*`, `/industries/*` | Custom websites, applications, automation, and enterprise engineering |
| **VYOM AI Labs** | `/ai-labs` | Provider-independent AI gateway (`ai-gateway` Edge Function) with graceful fallback |
| **VYOM Developer Hub** | `/developers` | APIs, integration blueprints, Edge Functions, templates, and documentation |

## 2. Infrastructure & Hosting

- **Frontend:** Next.js 16 (App Router, `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, Zod.
- **CDN & Edge Rewrites:** Cloudflare Pages Free (`https://vyom-websolutions.pages.dev`) with lightweight Pages Functions (`functions/portfolio/[slug].ts`, `functions/marketplace/[slug].ts`, `functions/admin/leads/[id].ts`) routed via `public/_routes.json`.
- **Static Performance Separation:** Public pages use `src/lib/supabase/public-rest.ts` (zero-dependency `fetch()` + memory/`sessionStorage` SWR cache with 2-minute TTL) so `@supabase/supabase-js` is strictly excluded from public page bundles. Only `/admin/*` and `/portal/*` import `@/lib/supabase/client`.
- **Backend & Database:** Supabase Free Tier (`czqrgoucuuadzzewqjnb`, `ap-south-1`), PostgreSQL 17, **35 RLS-enabled tables in `public`**, 2 storage buckets (`project-media`, `product-media` public 5 MB image-only; `product-downloads` private 50 MB).

## 3. Database Schema Domains

1. **Core Site & Lead Pipeline (`20270101000001..000004`)**: `profiles`, `enquiries`, `projects`, `pilot_requests`, `messages`, `site_settings`, `audit_logs`.
2. **Ecosystem, GitHub Intelligence & Marketplace (`20270102000001`)**: `github_repositories`, `github_sync_runs`, `marketplace_products`, `product_reviews`, `coupons`, `orders`, `order_items`, `licenses`, `subscriptions`, `refund_requests`, `support_tickets`, `ticket_messages`, `clients`, `client_proposals`, `client_invoices`, `content_posts`, `site_faqs`, `auth_events`.
3. **Multi-Tenant MSME BusinessOS (`20270102000002`)**: `tenants`, `tenant_members`, `bos_customers`, `bos_inventory_items`, `bos_sales_orders`, `bos_purchases`, `bos_invoices`, `bos_expenses`, `bos_employees`, `bos_workflows`.
4. **Security & Performance (`20270102000003`, `20270102000004`)**: `private.is_tenant_member`, `private.is_tenant_admin`, `private.add_tenant_owner`, RLS policies split `TO anon` vs `TO authenticated`, `updated_at` triggers, storage buckets/policies, and FK covering indexes.

## 4. Supabase Edge Functions

| Function | Auth | Purpose |
| --- | --- | --- |
| `submit-public-form` | Public (rate-limited + honeypot + Turnstile optional) | Stores enquiries, pilot requests, and messages |
| `github-sync` | Admin Bearer JWT (`getUser()` + `profiles.role`) | Syncs GitHub repos via optional `GITHUB_TOKEN` or public API into `github_repositories` |
| `ai-gateway` | Public (rate-limited) | Provider-independent gateway (`gemini` / `openai` via secrets); honest unconfigured fallback |
| `payment-webhook` | Constant-time HMAC-SHA256 | Razorpay (INR) & Stripe (USD) webhook receiver; returns HTTP `503` until merchant secrets exist |

## 5. GitHub Portfolio vs Marketplace Separation

`github_repositories` is strictly separate from `public.projects` and `public.marketplace_products`.
- Private repositories (e.g. `soc-trident-final`) are never exposed publicly.
- Administrators must explicitly click **Approve Public** inside `/admin/github` to publish a repository into `public.projects`.
- Publishing a repository never creates a purchasable marketplace SKU. Marketplace products start with `purchasable = false`.

## 6. Portals & Access Control

- **Customer Portal (`/portal`, `/portal/dashboard`, `/portal/businessos`)**: `noindex, nofollow`, `Cache-Control: no-store`. Email/password sign-in, registration, password reset, Google OAuth hook, license/order viewer, support tickets, and multi-tenant BusinessOS workspace (live Customers & Inventory CRUD; schema layer ready for Sales, Purchases, Invoices, Expenses, Employees, Workflows).
- **Admin Command Center (`/admin/*`)**: `noindex, nofollow`, `Cache-Control: no-store`. Server-verified `profiles.role IN ('admin','super_admin')` across 15 views covering Business Overview, Leads, Projects, GitHub Intelligence, Marketplace, Orders/Licenses/Subscriptions/Coupons, Clients, Content/CMS, Products, Pilot Requests, Messages, Settings, Audit Logs, and Security.
