# Cloudflare Pages Deployment Guide

## Architecture Decision

Next.js 16 is configured with `output: "export"` and `trailingSlash: true`, producing a pure static `./out` directory ideal for **Cloudflare Pages Free** (`₹0/month`).

Because runtime dynamic URLs (projects added in Supabase after build time, or new enquiry UUIDs) cannot be known at static build time, two lightweight **Cloudflare Pages Functions** live in `functions/`:
- `functions/portfolio/[slug].ts` — serves existing static assets first, then rewrites unknown slugs to `/portfolio/view/index.html` (HTTP 200).
- `functions/admin/leads/[id].ts` — rewrites dynamic lead UUID URLs to `/admin/leads/view/index.html` (HTTP 200) with `X-Robots-Tag: noindex, nofollow`.

In addition, internal links use `/portfolio/view?slug=...` and `/admin/leads/view?id=...` so every link also works cleanly on plain static servers without Pages Functions.

## Cloudflare Pages Settings

| Setting | Value |
| --- | --- |
| Project Name | `vyom-websolutions` |
| Expected URL | `https://vyom-websolutions.pages.dev` |
| Framework Preset | `None` (or Next.js Static HTML Export) |
| Build Command | `npm run build` |
| Build Output Directory | `out` |
| Node Version (`NODE_VERSION`) | `22` |

## Required Build-Time Environment Variables

Set these under **Cloudflare Pages → Settings → Environment variables**:
- `NEXT_PUBLIC_SITE_URL` = `https://vyom-websolutions.pages.dev`
- `NEXT_PUBLIC_SUPABASE_URL` = your project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your publishable/anon key
- `NEXT_PUBLIC_WHATSAPP_NUMBER` = *(optional, digits only after verifying)*
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` = *(optional)*

## Post-Deployment Verification Checklist

1. Check all public routes return HTTP 200.
2. Confirm `/admin/*` returns `X-Robots-Tag: noindex, nofollow`.
3. Submit a test enquiry on `/contact`, confirm it appears in `/admin/leads`, and delete the test row afterward.
4. Confirm direct URL refresh on `/admin/dashboard` redirects signed-out visitors to `/admin/login`.
5. Confirm `anon` REST calls to `/rest/v1/enquiries` return HTTP 401/403 (permission denied).
6. Check `sitemap.xml` and `robots.txt`.
7. Test mobile responsiveness across 375px and 768px viewports.
