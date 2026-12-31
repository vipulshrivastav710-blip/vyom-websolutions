-- VYOM Websolutions — Storage Bucket Policies & Honest Default Settings Seed
-- No fabricated phone numbers, addresses, credentials, clients, or metrics.

-- ---------------------------------------------------------------------------
-- 1. Storage bucket for authorized portfolio screenshots
--    SVG excluded intentionally to prevent stored XSS attacks.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-media',
  'project-media',
  true,
  5242880, -- 5 MB max per image
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS policies: admins may upload, replace (upsert requires INSERT+SELECT+UPDATE), and delete.
-- Direct downloads work via public bucket URL without allowing public directory listing.
drop policy if exists "Admins select project media" on storage.objects;
create policy "Admins select project media"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'project-media' and (select private.is_admin()));

drop policy if exists "Admins insert project media" on storage.objects;
create policy "Admins insert project media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'project-media' and (select private.is_admin()));

drop policy if exists "Admins update project media" on storage.objects;
create policy "Admins update project media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'project-media' and (select private.is_admin()))
  with check (bucket_id = 'project-media' and (select private.is_admin()));

drop policy if exists "Admins delete project media" on storage.objects;
create policy "Admins delete project media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'project-media' and (select private.is_admin()));

-- ---------------------------------------------------------------------------
-- 2. Default editable site_settings (strictly truthful, configurable from Admin)
-- ---------------------------------------------------------------------------
insert into public.site_settings (setting_key, setting_value)
values
  (
    'brand',
    jsonb_build_object(
      'name', 'VYOM Websolutions',
      'tagline', 'Technology that moves your business forward.',
      'founder_name', 'Vipul Shrivastava',
      'founder_role', 'Founder & CEO',
      'market_focus', 'Indian MSMEs and startups',
      'legal_notice', 'VYOM Websolutions is an independent technology venture. No incorporation registration is claimed until confirmed.',
      'office_note', 'Remote-first across India. Verified office address will be published upon confirmation.'
    )
  ),
  (
    'contact',
    jsonb_build_object(
      'email', '',
      'whatsapp_number', '',
      'phone_display', '',
      'response_window', 'Typically within 1–2 business days',
      'availability', 'Mon–Sat, IST (India Standard Time)'
    )
  ),
  (
    'social',
    jsonb_build_object(
      'linkedin', '',
      'github', '',
      'x', '',
      'instagram', '',
      'youtube', ''
    )
  ),
  (
    'seo',
    jsonb_build_object(
      'title_template', '%s | VYOM Websolutions',
      'default_title', 'VYOM Websolutions — AI, SaaS & Software Development',
      'default_description', 'VYOM Websolutions builds intelligent digital experiences, AI-powered solutions, workflow automation, and business software for Indian MSMEs and startups.',
      'default_og_image', '/images/og-default.svg'
    )
  ),
  (
    'homepage',
    jsonb_build_object(
      'hero_heading', 'Technology that moves your business forward.',
      'hero_subheading', 'We build intelligent digital experiences, AI-powered solutions and business software that help ambitious businesses grow.',
      'announcement_enabled', false,
      'announcement_text', '',
      'announcement_href', '/products/businessos'
    )
  ),
  (
    'businessos_product',
    jsonb_build_object(
      'name', 'VYOM BusinessOS',
      'tagline', 'AI-powered business management platform built for Indian MSMEs.',
      'stage', 'In Development — Pilot Interest Open',
      'summary', 'One focused workspace uniting customer management, billing, inventory visibility, business analytics, AI assistance, and WhatsApp-enabled workflows. Currently in active architecture and early development.',
      'pilot_open', true,
      'pilot_note', 'Register your business profile to be considered for early pilot cohorts as modules become ready for testing.',
      'modules', jsonb_build_array(
        jsonb_build_object(
          'key', 'crm',
          'title', 'Customer Management',
          'description', 'Centralized customer directory, enquiry tracking, follow-up reminders, and interaction timelines.',
          'status', 'In Development'
        ),
        jsonb_build_object(
          'key', 'billing',
          'title', 'Sales & Billing',
          'description', 'Quotations, GST-ready invoice structure, payment status logs, and customer ledgers.',
          'status', 'In Development'
        ),
        jsonb_build_object(
          'key', 'inventory',
          'title', 'Inventory Tracking',
          'description', 'Stock levels, low-stock alerts, SKU grouping, and purchase/sales movement logs.',
          'status', 'Planned'
        ),
        jsonb_build_object(
          'key', 'analytics',
          'title', 'Business Analytics',
          'description', 'Clear cash-flow views, sales trends, outstanding receivables, and operational summaries.',
          'status', 'Planned'
        ),
        jsonb_build_object(
          'key', 'ai_assistant',
          'title', 'AI Business Assistant',
          'description', 'Natural-language queries over your own business records, drafted follow-ups, and daily digests.',
          'status', 'Planned'
        ),
        jsonb_build_object(
          'key', 'whatsapp',
          'title', 'WhatsApp-Enabled Workflows',
          'description', 'Structured reminder handoffs, invoice sharing links, and approved template notifications.',
          'status', 'Planned'
        )
      )
    )
  ),
  (
    'businessos_updates',
    '[]'::jsonb
  ),
  (
    'services_catalog',
    jsonb_build_array(
      jsonb_build_object(
        'slug', 'web-development',
        'title', 'Web Development',
        'short_description', 'High-speed business websites, custom web applications, and reliable website maintenance built for conversion and clarity.',
        'enabled', true
      ),
      jsonb_build_object(
        'slug', 'ai-solutions',
        'title', 'AI Solutions',
        'short_description', 'Practical AI chatbot integrations, knowledge assistants, and document intelligence tailored to your real business data.',
        'enabled', true
      ),
      jsonb_build_object(
        'slug', 'business-automation',
        'title', 'Business Automation',
        'short_description', 'End-to-end AI workflow and business process automation connecting leads, sheets, CRMs, billing, and notifications.',
        'enabled', true
      ),
      jsonb_build_object(
        'slug', 'software-development',
        'title', 'Software Development',
        'short_description', 'Custom SaaS product development, internal portals, and API-driven systems designed for security and maintainability.',
        'enabled', true
      ),
      jsonb_build_object(
        'slug', 'ecommerce',
        'title', 'E-commerce Development',
        'short_description', 'Modern storefronts, catalog management, checkout readiness, and inventory-aware digital commerce for growing brands.',
        'enabled', true
      )
    )
  )
on conflict (setting_key) do nothing;
