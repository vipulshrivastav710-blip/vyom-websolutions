# Setup Guide

## 1. Prerequisites

- Node.js 20+ (tested on Node 24)
- Free Supabase account (`https://supabase.com`)
- Free GitHub account
- Free Cloudflare account (`https://dash.cloudflare.com`)

## 2. Supabase Database & Edge Function Setup

1. Create a new free-tier Supabase project (recommended region: `ap-south-1` Mumbai).
2. Apply the three SQL migrations in order from `supabase/migrations/`:
   - `20270101000001_initial_schema.sql`
   - `20270101000002_storage_and_seed.sql`
   - `20270101000003_rate_limit_rpc.sql`
3. Deploy the Edge Function:
   ```bash
   supabase functions deploy submit-public-form --no-verify-jwt
   ```
4. Configure optional Edge Function secrets (via Supabase Dashboard → Edge Functions → Secrets):
   - `ALLOWED_ORIGINS` (comma-separated origins, defaults include `https://vyom-websolutions.pages.dev` and `http://localhost:3000`)
   - `RATE_LIMIT_SALT` (any random string for salted SHA-256 IP hashing)
   - `TURNSTILE_SECRET_KEY` (optional, free Cloudflare Turnstile bot protection)
   - `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ENQUIRY_NOTIFICATION_TO` (optional email alerts)

## 3. Secure Initial Admin Provisioning

Public sign-ups MUST stay disabled so no visitor can self-register into Auth.

1. Go to **Supabase Dashboard → Authentication → Providers → Email**.
2. Disable **Allow new users to sign up**.
3. Go to **Authentication → Users → Add User** and create the founder's admin email with a strong unique password (enable **Auto Confirm User**).
4. Copy the user's UUID and run `supabase/setup-admin.sql` in the SQL Editor (replacing `REPLACE_WITH_ADMIN_USER_UUID`).
5. Never store admin passwords in source code, `.env.example`, or Git commits.

## 4. Local Environment

Copy `.env.example` to `.env.local` and set:
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable key recommended)
- Optional: `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`

Run `npm install` then `npm run dev`.
