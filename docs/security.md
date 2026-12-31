# Security Architecture & Checklist

## Core Controls Implemented

- **Zero Exposed Secrets:** Only `NEXT_PUBLIC_SUPABASE_URL` and the public publishable/anon key are bundled in the frontend. `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`, and `RESEND_API_KEY` stay strictly inside Supabase Edge Function secrets.
- **Strict Grants + Row Level Security (RLS):**
  - Default grants revoked from `PUBLIC`, `anon`, and `authenticated` on every table before granting minimal explicit rights.
  - RLS enabled on `profiles`, `enquiries`, `projects`, `pilot_requests`, `messages`, `site_settings`, and `audit_logs`.
  - `enquiries`, `pilot_requests`, `messages`, and `audit_logs` are strictly **admin-only** for reads/updates/deletes.
  - `projects` exposes only `published = true` rows publicly.
  - `site_settings` exposes only explicitly allowlisted public keys publicly.
- **Role Self-Escalation Prevention:** Trigger `private.prevent_role_self_escalation()` blocks any non-`service_role` user from changing `profiles.role` or creating an `admin`/`super_admin` profile.
- **Non-Exposed `private` Schema:** `private.is_admin()` (`SECURITY DEFINER`, `SET search_path = ''`) and `private.rate_limits` live outside the exposed `public` schema.
- **Server-Side Public Form Gateway:** Public submissions go exclusively through `supabase/functions/submit-public-form` which enforces CORS allowlist, 16 KB payload limit, honeypot trap, minimum fill time, strict field validation, optional Cloudflare Turnstile verification, and Postgres-backed sliding-window rate limiting (`5 submissions / 15 min / salted IP hash`). Raw IPs are never stored.
- **Tamper-Resistant Audit Log:** Automatic database triggers log admin mutations on `enquiries`, `projects`, `pilot_requests`, `messages`, and `site_settings`. `audit_logs` grants `SELECT` only to admins (no client `INSERT`/`UPDATE`/`DELETE`).
- **Safe File Uploads:** `project-media` bucket restricts uploads to admins only, max 5 MB, and allows only `image/jpeg`, `image/png`, and `image/webp`. SVG is intentionally excluded to prevent stored XSS.
- **Security & SEO Headers:** `public/_headers` enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS, and `X-Robots-Tag: noindex, nofollow` + `Cache-Control: no-store` on `/admin/*`.
- **CSV Injection Protection:** Admin CSV exports neutralize cells beginning with `=`, `+`, `-`, `@`, `\t`, or `\r`.
- **Server-Verified Admin Guard:** `AdminShell` calls `supabase.auth.getUser()` and verifies `profiles.role IN ('admin', 'super_admin')` before rendering any admin UI.

## Ongoing Operator Checklist

- Keep **Allow new users to sign up** disabled in Supabase Auth.
- Use a unique password manager-generated password for the admin account and enable MFA if desired.
- Review `supabase db advisors` / Security Advisor after every schema change.
- Run `supabase/tests/rls_security.test.sql` when testing locally with Supabase CLI.
- Rotate `RATE_LIMIT_SALT` and optional API keys periodically.
