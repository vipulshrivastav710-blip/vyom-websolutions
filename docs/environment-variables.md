# Environment Variables Reference

## Frontend Build-Time Variables (`.env.local` & Cloudflare Pages)

Variables prefixed with `NEXT_PUBLIC_` are embedded in the static browser bundle. **Never put secrets in `NEXT_PUBLIC_` variables.**

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Base URL for canonical URLs, Open Graph, `sitemap.xml`, and `robots.txt` (e.g. `https://vyom-websolutions.pages.dev`). |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project HTTPS URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Public publishable/anon key (safe only with strict RLS enabled). |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | No | Fallback WhatsApp digits only (e.g. `91XXXXXXXXXX`). Admin Portal → Settings overrides this. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | No | Public Cloudflare Turnstile site key for optional bot protection on forms. |

## Supabase Edge Function Secrets (Server-Side Only)

Set in **Supabase Dashboard → Edge Functions → Secrets** (or `supabase secrets set KEY=VAL`):

| Secret | Required | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | Auto-injected | Supabase API origin inside Edge Function runtime. |
| `SUPABASE_SERVICE_ROLE_KEY` | Auto-injected | Privileged key used strictly server-side inside `submit-public-form`. |
| `ALLOWED_ORIGINS` | No | Comma-separated CORS allowlist (defaults to `https://vyom-websolutions.pages.dev`, `http://localhost:3000`, plus `*.vyom-websolutions.pages.dev`). |
| `RATE_LIMIT_SALT` | Recommended | Random salt string used to SHA-256 hash client IPs before storing rate-limit counters. |
| `TURNSTILE_SECRET_KEY` | No | Cloudflare Turnstile secret key paired with `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. |
| `RESEND_API_KEY` | No | Optional Resend API key for internal email notifications on new enquiries. |
| `RESEND_FROM_EMAIL` | No | Verified sender address required if `RESEND_API_KEY` is set. |
| `ENQUIRY_NOTIFICATION_TO` | No | Destination admin inbox required if `RESEND_API_KEY` is set. |
