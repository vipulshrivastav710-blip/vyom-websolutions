-- VYOM Digital Products — Phase 2 Migration 1: Ecosystem Core Tables
-- Preserves all existing tables (profiles, enquiries, projects, pilot_requests, messages, site_settings, audit_logs).
-- Strictly separates GitHub repositories, Portfolio projects, and Marketplace products.

-- ---------------------------------------------------------------------------
-- 1. GitHub Repository Intelligence (Admin-only; never exposes private repos publicly)
-- ---------------------------------------------------------------------------
create table if not exists public.github_repositories (
  id uuid primary key default gen_random_uuid(),
  github_id bigint not null unique,
  owner_login text not null check (char_length(owner_login) between 1 and 100),
  name text not null check (char_length(name) between 1 and 200),
  full_name text not null unique check (char_length(full_name) between 3 and 300),
  description text not null default '' check (char_length(description) <= 2000),
  readme_excerpt text not null default '' check (char_length(readme_excerpt) <= 4000),
  primary_language text not null default '' check (char_length(primary_language) <= 80),
  topics jsonb not null default '[]'::jsonb check (jsonb_typeof(topics) = 'array'),
  technologies jsonb not null default '[]'::jsonb check (jsonb_typeof(technologies) = 'array'),
  html_url text not null check (html_url ~* '^https://github\.com/'),
  deployment_url text not null default '' check (deployment_url = '' or deployment_url ~* '^https?://'),
  visibility text not null default 'public' check (visibility in ('public', 'private', 'internal')),
  is_archived boolean not null default false,
  is_fork boolean not null default false,
  repo_category text not null default 'unclassified' check (
    repo_category in ('unclassified', 'client_project', 'internal_product', 'experiment', 'template')
  ),
  client_name text not null default '' check (char_length(client_name) <= 160),
  project_status text not null default 'discovered' check (
    project_status in ('discovered', 'under_review', 'approved', 'hidden', 'archived')
  ),
  approved_for_portfolio boolean not null default false,
  linked_project_id uuid null references public.projects(id) on delete set null,
  pushed_at timestamptz null,
  last_synced_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.github_sync_runs (
  id uuid primary key default gen_random_uuid(),
  triggered_by uuid null references auth.users(id) on delete set null,
  account_login text not null,
  mode text not null default 'public_api' check (mode in ('public_api', 'oauth_token')),
  repos_found integer not null default 0,
  repos_upserted integer not null default 0,
  status text not null default 'success' check (status in ('success', 'partial', 'failed')),
  error_summary text not null default '',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. Global Digital Product Marketplace
-- ---------------------------------------------------------------------------
create table if not exists public.marketplace_products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 180),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) between 2 and 180),
  tagline text not null default '' check (char_length(tagline) <= 240),
  description text not null check (char_length(trim(description)) between 10 and 8000),
  category text not null check (category in (
    'AI Agents',
    'SaaS Applications',
    'Business Management Software',
    'CRM Systems',
    'ERP Systems',
    'Cybersecurity Tools',
    'Developer Tools',
    'Website Templates',
    'Mobile Applications',
    'Automation Workflows',
    'E-commerce Solutions',
    'Educational Technology'
  )),
  logo_url text not null default '' check (logo_url = '' or logo_url ~* '^(/|https?://)'),
  screenshot_urls jsonb not null default '[]'::jsonb check (jsonb_typeof(screenshot_urls) = 'array'),
  features jsonb not null default '[]'::jsonb check (jsonb_typeof(features) = 'array'),
  supported_platforms jsonb not null default '[]'::jsonb check (jsonb_typeof(supported_platforms) = 'array'),
  technical_requirements text not null default '' check (char_length(technical_requirements) <= 4000),
  demo_url text not null default '' check (demo_url = '' or demo_url ~* '^https?://'),
  docs_url text not null default '' check (docs_url = '' or docs_url ~* '^(/|https?://)'),
  documentation_md text not null default '' check (char_length(documentation_md) <= 30000),
  support_info text not null default '' check (char_length(support_info) <= 2000),
  faq_items jsonb not null default '[]'::jsonb check (jsonb_typeof(faq_items) = 'array'),
  changelog jsonb not null default '[]'::jsonb check (jsonb_typeof(changelog) = 'array'),
  version text not null default '0.1.0' check (char_length(version) <= 40),
  pricing_model text not null default 'free' check (
    pricing_model in ('free', 'paid', 'subscription', 'lifetime', 'enterprise')
  ),
  license_type text not null default 'Standard' check (char_length(license_type) <= 80),
  price_inr_paise integer not null default 0 check (price_inr_paise >= 0),
  price_usd_cents integer not null default 0 check (price_usd_cents >= 0),
  billing_interval text not null default 'one_time' check (
    billing_interval in ('one_time', 'monthly', 'yearly', 'custom')
  ),
  product_stage text not null default 'In Development' check (
    product_stage in ('Available', 'Beta', 'Pilot', 'In Development', 'Planned')
  ),
  purchasable boolean not null default false,
  download_storage_path text not null default '' check (char_length(download_storage_path) <= 500),
  featured boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.marketplace_products(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  title text not null default '' check (char_length(title) <= 140),
  body text not null check (char_length(trim(body)) between 10 and 2000),
  verified_purchase boolean not null default false,
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9_-]{3,40}$'),
  discount_type text not null check (discount_type in ('percent', 'fixed_inr', 'fixed_usd')),
  discount_value integer not null check (discount_value > 0),
  max_redemptions integer null check (max_redemptions is null or max_redemptions > 0),
  redemptions_count integer not null default 0 check (redemptions_count >= 0),
  active boolean not null default true,
  expires_at timestamptz null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3. Orders, Subscriptions, Licenses & Refunds
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references auth.users(id) on delete restrict,
  currency text not null default 'INR' check (currency in ('INR', 'USD')),
  subtotal_minor integer not null default 0 check (subtotal_minor >= 0),
  discount_minor integer not null default 0 check (discount_minor >= 0),
  tax_minor integer not null default 0 check (tax_minor >= 0),
  total_minor integer not null default 0 check (total_minor >= 0),
  coupon_code text not null default '',
  provider text not null default 'none' check (provider in ('none', 'free', 'razorpay', 'stripe')),
  provider_order_id text not null default '',
  provider_payment_id text not null default '',
  status text not null default 'pending' check (
    status in ('pending', 'paid', 'failed', 'refunded', 'cancelled')
  ),
  invoice_number text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.marketplace_products(id) on delete restrict,
  product_name text not null,
  license_type text not null,
  unit_price_minor integer not null check (unit_price_minor >= 0),
  quantity integer not null default 1 check (quantity > 0)
);

create table if not exists public.licenses (
  id uuid primary key default gen_random_uuid(),
  license_key text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.marketplace_products(id) on delete restrict,
  order_id uuid null references public.orders(id) on delete set null,
  license_type text not null,
  status text not null default 'active' check (status in ('active', 'suspended', 'revoked', 'expired')),
  max_activations integer not null default 3 check (max_activations > 0),
  activations_count integer not null default 0 check (activations_count >= 0),
  expires_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.marketplace_products(id) on delete restrict,
  provider text not null check (provider in ('razorpay', 'stripe')),
  provider_subscription_id text not null unique,
  billing_interval text not null check (billing_interval in ('monthly', 'yearly')),
  currency text not null check (currency in ('INR', 'USD')),
  amount_minor integer not null check (amount_minor >= 0),
  status text not null check (status in ('active', 'trialing', 'past_due', 'cancelled', 'paused')),
  current_period_end timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.refund_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(trim(reason)) between 10 and 2000),
  status text not null default 'requested' check (status in ('requested', 'under_review', 'approved', 'rejected', 'processed')),
  admin_note text not null default '' check (char_length(admin_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 4. Customer Support Tickets
-- ---------------------------------------------------------------------------
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid null references public.marketplace_products(id) on delete set null,
  subject text not null check (char_length(trim(subject)) between 4 and 200),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  status text not null default 'open' check (status in ('open', 'in_progress', 'waiting_customer', 'resolved', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  is_staff boolean not null default false,
  body text not null check (char_length(trim(body)) between 1 and 5000),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 5. Client Management (Admin Command Center)
-- ---------------------------------------------------------------------------
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 160),
  company_name text not null default '' check (char_length(company_name) <= 180),
  email text not null default '' check (email = '' or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text not null default '' check (char_length(phone) <= 24),
  country text not null default 'India' check (char_length(country) <= 80),
  project_name text not null default '' check (char_length(project_name) <= 180),
  delivery_status text not null default 'discovery' check (
    delivery_status in ('discovery', 'proposal', 'active', 'review', 'delivered', 'on_hold', 'archived')
  ),
  notes text not null default '' check (char_length(notes) <= 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.client_proposals (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 200),
  amount_minor integer not null default 0 check (amount_minor >= 0),
  currency text not null default 'INR' check (currency in ('INR', 'USD')),
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'declined', 'expired')),
  summary text not null default '' check (char_length(summary) <= 8000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.client_invoices (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  invoice_number text not null unique,
  amount_minor integer not null check (amount_minor >= 0),
  currency text not null default 'INR' check (currency in ('INR', 'USD')),
  status text not null default 'draft' check (status in ('draft', 'issued', 'paid', 'overdue', 'cancelled')),
  due_date date null,
  notes text not null default '' check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 6. Content Management (Blog, Case Studies, Testimonials, FAQs)
-- ---------------------------------------------------------------------------
create table if not exists public.content_posts (
  id uuid primary key default gen_random_uuid(),
  content_type text not null check (content_type in ('blog', 'case_study', 'doc', 'testimonial')),
  title text not null check (char_length(trim(title)) between 2 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) between 2 and 200),
  excerpt text not null default '' check (char_length(excerpt) <= 600),
  body_md text not null default '' check (char_length(body_md) <= 30000),
  author_name text not null default 'VYOM Team' check (char_length(author_name) <= 120),
  seo_title text not null default '' check (char_length(seo_title) <= 160),
  seo_description text not null default '' check (char_length(seo_description) <= 320),
  published boolean not null default false,
  published_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_faqs (
  id uuid primary key default gen_random_uuid(),
  scope text not null default 'global' check (char_length(scope) between 2 and 60),
  question text not null check (char_length(trim(question)) between 5 and 300),
  answer text not null check (char_length(trim(answer)) between 5 and 3000),
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 7. Security & Auth Activity Monitoring
-- ---------------------------------------------------------------------------
create table if not exists public.auth_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null references auth.users(id) on delete set null,
  event_type text not null check (char_length(event_type) between 2 and 80),
  severity text not null default 'info' check (severity in ('info', 'warn', 'critical')),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 8. Indexes for query & RLS performance
-- ---------------------------------------------------------------------------
create index if not exists github_repos_status_idx on public.github_repositories (project_status, pushed_at desc);
create index if not exists github_repos_visibility_idx on public.github_repositories (visibility);
create index if not exists github_repos_linked_project_idx on public.github_repositories (linked_project_id);
create index if not exists marketplace_products_pub_cat_idx on public.marketplace_products (published, category, featured desc, created_at desc);
create index if not exists product_reviews_product_idx on public.product_reviews (product_id, approved);
create index if not exists product_reviews_user_idx on public.product_reviews (user_id);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
create index if not exists orders_status_idx on public.orders (status, created_at desc);
create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists order_items_product_idx on public.order_items (product_id);
create index if not exists licenses_user_idx on public.licenses (user_id, status);
create index if not exists licenses_product_idx on public.licenses (product_id);
create index if not exists subscriptions_user_idx on public.subscriptions (user_id, status);
create index if not exists refund_requests_user_idx on public.refund_requests (user_id);
create index if not exists refund_requests_order_idx on public.refund_requests (order_id);
create index if not exists support_tickets_user_idx on public.support_tickets (user_id, status, created_at desc);
create index if not exists ticket_messages_ticket_idx on public.ticket_messages (ticket_id, created_at asc);
create index if not exists client_proposals_client_idx on public.client_proposals (client_id);
create index if not exists client_invoices_client_idx on public.client_invoices (client_id, status);
create index if not exists content_posts_type_pub_idx on public.content_posts (content_type, published, created_at desc);
create index if not exists site_faqs_scope_idx on public.site_faqs (scope, published, sort_order);
create index if not exists auth_events_created_idx on public.auth_events (created_at desc);
create index if not exists auth_events_user_idx on public.auth_events (user_id);
