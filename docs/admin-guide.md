# Admin Portal Usage Guide

Access the protected admin portal at `/admin/login`.

## Available Sections

1. **Dashboard (`/admin/dashboard`)** — Live database counts (total enquiries, new enquiries, pending follow-ups, contact messages, pilot requests, published projects) plus recent leads and audit activity.
2. **Leads (`/admin/leads` & `/admin/leads/view?id=<uuid>`)** — Search, filter by status or service, toggle archived rows, export safe CSV, open individual leads, update status (`New`, `Contacted`, `Qualified`, `Proposal Sent`, `Converted`, `Lost`), add private admin notes, schedule follow-up dates, archive, or delete with confirmation.
3. **Pilot Requests (`/admin/pilot-requests`)** — Review VYOM BusinessOS early-access applications, update status (`New`, `Reviewed`, `Invited`, `Active Pilot`, `Deferred`), export CSV, or delete.
4. **Messages (`/admin/messages`)** — Triage general messages and open career introductions (`Unread`, `Read`, `Replied`, `Archived`).
5. **Projects (`/admin/projects` & `/admin/projects/new`)** — Add authorized portfolio builds, upload JPEG/PNG/WebP screenshots (max 5 MB), write case studies, toggle Published/Draft, edit, or delete with confirmation.
6. **Services (`/admin/services`)** — Edit service catalog titles, summaries, and enabled flags stored in `site_settings`.
7. **Products (`/admin/products`)** — Edit VYOM BusinessOS tagline, summary, stage badge, pilot open toggle, module statuses (`Available`, `Pilot`, `In Development`, `Planned`), and publish product updates.
8. **Settings (`/admin/settings`)** — Edit brand copy, verified business email, WhatsApp number (international digits only, e.g. `91XXXXXXXXXX`), social URLs, SEO defaults, and homepage hero/announcement banner without modifying code.
9. **Audit Logs (`/admin/audit-logs`)** — Read-only history of administrative changes recorded automatically by Postgres triggers.

## Password Reset

Click **Forgot password?** on `/admin/login`. Ensure your production URL (`https://vyom-websolutions.pages.dev/admin/login`) is listed under **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**.
