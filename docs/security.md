# Security Architecture & Checklist

## Core Controls Implemented

- **Zero Exposed Secrets:** Only `NEXT_PUBLIC_SUPABASE_URL`, the public publishable/anon key, and optional public `NEXT_PUBLIC_TURNSTILE_SITE_KEY` are bundled in the frontend. `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `GITHUB_TOKEN`, `AI_API_KEY`, `RAZORPAY_WEBHOOK_SECRET`, and `STRIPE_WEBHOOK_SECRET` remain strictly server-side in Supabase Edge Function Secrets.
- **Strict Grants + Row Level Security (RLS) on All 35 `public` Tables:**
  - Default grants revoked from `PUBLIC`, `anon`, and `authenticated` before issuing minimal explicit grants.
  - All 35 `public` tables have RLS enabled (`profiles`, `enquiries`, `projects`, `pilot_requests`, `messages`, `site_settings`, `audit_logs`, `github_repositories`, `github_sync_runs`, `marketplace_products`, `product_reviews`, `coupons`, `orders`, `order_items`, `licenses`, `subscriptions`, `refund_requests`, `support_tickets`, `ticket_messages`, `clients`, `client_proposals`, `client_invoices`, `content_posts`, `site_faqs`, `auth_events`, `tenants`, `tenant_members`, `bos_customers`, `bos_inventory_items`, `bos_sales_orders`, `bos_purchases`, `bos_invoices`, `bos_expenses`, `bos_employees`, `bos_workflows`).
  - `SELECT` policies split `TO anon` (no `is_admin()` call) vs `TO authenticated` to prevent PostgREST permission errors for anonymous visitors.
  - Admin-only tables (`github_repositories`, `github_sync_runs`, `coupons`, `clients`, `client_proposals`, `client_invoices`, `auth_events`, `enquiries`, `pilot_requests`, `messages`, `audit_logs`) deny anonymous access (verified HTTP `401`).
  - Customer-scoped tables (`orders`, `licenses`, `subscriptions`, `refund_requests`, `support_tickets`, `ticket_messages`) restrict reads to `(select auth.uid()) = user_id` or verified admin.
  - Multi-tenant BusinessOS tables isolate every row via `private.is_tenant_member(tenant_id)` / `private.is_tenant_admin(tenant_id)` with `SECURITY DEFINER` and `SET search_path = ''`.
  - Public tables expose only published/approved records (`projects.published = true`, `marketplace_products.published = true`, `product_reviews.approved = true`, `content_posts.published = true`, allowlisted `site_settings` keys).
- **Role Self-Escalation Prevention:** Trigger `private.prevent_role_self_escalation()` blocks non-`service_role` users from assigning/changing `profiles.role`.
- **GitHub Repository Privacy Separation:** Private repositories (such as `soc-trident-final`) remain private on GitHub and are never exposed in `public.projects`. Admin approval is explicitly required before any repo appears in the portfolio.
- **Public Edge Gateways:**
  - `submit-public-form` enforces CORS allowlist, 16 KB limit, honeypot trap, min fill time, Zod validation, optional Turnstile, and salted-IP sliding-window rate limiting.
  - `github-sync` requires verified Admin Bearer JWT (`getUser()` + `profiles.role`).
  - `ai-gateway` rate-limits requests and never leaks API keys; returns honest unconfigured status when secrets are unset.
  - `payment-webhook` performs constant-time HMAC-SHA256 verification and returns HTTP `503` when secrets are missing (no fake orders or payments).
- **Safe File Storage:** `project-media` and `product-media` buckets allow admin uploads up to 5 MB (`image/jpeg`, `image/png`, `image/webp` only — no SVG). `product-downloads` is a **private** bucket (50 MB) accessible only to entitled users/admins.
- **Headers & Indexing:** `public/_headers` enforces HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `! Cache-Control` + `X-Robots-Tag: noindex, nofollow` + `Cache-Control: no-store` on both `/admin/*` and `/portal/*`. `robots.ts` disallows `/admin` and `/portal`.
- **CSV Injection Protection:** Admin CSV exports neutralize cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r`.
- **Server-Verified Guards:** `AdminShell` verifies `supabase.auth.getUser()` and `profiles.role IN ('admin', 'super_admin')`; `/portal/dashboard` and `/portal/businessos` verify live sessions and rely strictly on database RLS.

## Known Advisories to Track

1. **`private.rate_limits` (`rls_enabled: false`):** Lives inside the non-exposed `private` schema with `REVOKE ALL` from `PUBLIC`, `anon`, and `authenticated` (accessed only by `private.check_and_record_rate_limit`). PostgREST does not expose `private`. Optional defense-in-depth SQL (only run if you confirm internal function access continues to work as owner):
   ```sql
   ALTER TABLE "private"."rate_limits" ENABLE ROW LEVEL SECURITY;
   ```
2. **Supabase Auth `auth_leaked_password_protection` (`WARN`):** Reported by Supabase Security Advisor. Enable compromised-password checks against HaveIBeenPwned in **Supabase Dashboard → Authentication → Providers / Attack Protection** (availability depends on plan tier). Remediation docs: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection

## Ongoing Operator Checklist

- Keep `soc-trident-final` private on GitHub.
- Store `TURNSTILE_SECRET_KEY`, `GITHUB_TOKEN`, `AI_PROVIDER`/`AI_API_KEY`, and payment webhook secrets strictly in Supabase Edge Function Secrets — never in Git or `NEXT_PUBLIC_*` vars.
- Review Supabase Security & Performance Advisors after every migration.
- Rotate API keys and `RATE_LIMIT_SALT` periodically.
- Run `npm audit --omit=dev` before production releases.
