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

Set in **Supabase Dashboard → Edge Functions → Secrets** (`https://supabase.com/dashboard/project/czqrgoucuuadzzewqjnb/functions/secrets`) or via `supabase secrets set KEY=VAL`:

| Secret | Required | Function(s) | Purpose |
| --- | --- | --- | --- |
| `SUPABASE_URL` | Auto-injected | All | Supabase API origin inside Edge Function runtime. |
| `SUPABASE_SERVICE_ROLE_KEY` | Auto-injected | All | Privileged key used strictly server-side. |
| `ALLOWED_ORIGINS` | No | `submit-public-form`, `github-sync`, `ai-gateway` | Comma-separated CORS allowlist (defaults to `https://vyom-websolutions.pages.dev`, `http://localhost:3000`, and `*.vyom-websolutions.pages.dev`). |
| `RATE_LIMIT_SALT` | Recommended | `submit-public-form`, `ai-gateway` | Random salt string used to SHA-256 hash client IPs before storing rate-limit counters. |
| `TURNSTILE_SECRET_KEY` | No | `submit-public-form` | Cloudflare Turnstile secret key paired with `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. |
| `RESEND_API_KEY` | No | `submit-public-form` | Optional Resend API key for internal email alerts on new enquiries. |
| `RESEND_FROM_EMAIL` | No | `submit-public-form` | Verified sender address required when `RESEND_API_KEY` is set. |
| `ENQUIRY_NOTIFICATION_TO` | No | `submit-public-form` | Destination admin inbox required when `RESEND_API_KEY` is set. |
| `GITHUB_TOKEN` | No | `github-sync` | Fine-grained GitHub PAT (`Metadata` + `Contents` read) to discover authorized private repositories; without it, sync reads public repositories only. |
| `AI_PROVIDER` | No | `ai-gateway` | Provider selector (`gemini` or `openai`). Without `AI_PROVIDER` + `AI_API_KEY`, returns honest `{ ok: true, configured: false }`. |
| `AI_API_KEY` | No | `ai-gateway` | Provider API key kept strictly server-side. |
| `AI_MODEL` | No | `ai-gateway` | Optional model identifier override. |
| `RAZORPAY_WEBHOOK_SECRET` | No | `payment-webhook` | Razorpay webhook secret for constant-time HMAC-SHA256 verification (INR commerce). |
| `STRIPE_WEBHOOK_SECRET` | No | `payment-webhook` | Stripe signing secret for webhook verification (USD commerce). |

> **Merchant & OAuth Dashboard Settings:** Enable **Google OAuth** inside Supabase Dashboard → Authentication → Providers only after configuring Google Cloud OAuth credentials and redirect URLs (`https://vyom-websolutions.pages.dev/portal/`).
