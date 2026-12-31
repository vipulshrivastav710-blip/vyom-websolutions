-- VYOM Websolutions — Initial Secure Schema, RLS Policies, Triggers & Private Helpers
-- Requires PostgreSQL 15+ (Supabase default is Postgres 17).
-- Never run destructive commands on unrelated projects.

-- Ensure pgcrypto is available for gen_random_uuid()
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Non-exposed private schema for internal helpers & rate limiting
-- ---------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2. Application tables (public schema)
-- ---------------------------------------------------------------------------

-- 2.1 Admin & user profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  role text not null default 'user' check (role in ('user', 'admin', 'super_admin')),
  created_at timestamptz not null default now()
);

-- 2.2 Service & project enquiries
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  business_name text not null default '' check (char_length(business_name) <= 160),
  email text not null check (char_length(email) between 5 and 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text not null default '' check (char_length(phone) <= 24),
  service text not null check (char_length(trim(service)) between 2 and 120),
  budget text not null default '' check (char_length(budget) <= 80),
  message text not null check (char_length(trim(message)) between 10 and 4000),
  consent_given boolean not null default false check (consent_given = true),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Qualified', 'Proposal Sent', 'Converted', 'Lost')),
  archived boolean not null default false,
  private_notes text not null default '' check (char_length(private_notes) <= 5000),
  follow_up_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.3 Portfolio projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 2 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) between 2 and 160),
  category text not null check (char_length(trim(category)) between 2 and 80),
  description text not null check (char_length(trim(description)) between 10 and 1200),
  technologies jsonb not null default '[]'::jsonb check (jsonb_typeof(technologies) = 'array'),
  image_urls jsonb not null default '[]'::jsonb check (jsonb_typeof(image_urls) = 'array'),
  project_url text not null default '' check (project_url = '' or project_url ~* '^https?://'),
  case_study text not null default '' check (char_length(case_study) <= 20000),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.4 VYOM BusinessOS pilot access requests
create table if not exists public.pilot_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  business_name text not null check (char_length(trim(business_name)) between 2 and 160),
  email text not null check (char_length(email) between 5 and 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text not null default '' check (char_length(phone) <= 24),
  business_category text not null check (char_length(trim(business_category)) between 2 and 120),
  requirements text not null check (char_length(trim(requirements)) between 10 and 3000),
  consent_given boolean not null default false check (consent_given = true),
  status text not null default 'New' check (status in ('New', 'Reviewed', 'Invited', 'Active Pilot', 'Deferred')),
  private_notes text not null default '' check (char_length(private_notes) <= 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2.5 General contact messages (non-project / careers / press)
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject text not null check (char_length(trim(subject)) between 2 and 200),
  message text not null check (char_length(trim(message)) between 10 and 4000),
  status text not null default 'Unread' check (status in ('Unread', 'Read', 'Replied', 'Archived')),
  created_at timestamptz not null default now()
);

-- 2.6 Editable site settings, services catalog & product updates
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique check (setting_key ~ '^[a-z0-9_]+$' and char_length(setting_key) between 2 and 80),
  setting_value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2.7 Tamper-resistant admin audit log
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null check (char_length(trim(action)) between 2 and 120),
  resource_type text not null check (char_length(trim(resource_type)) between 2 and 80),
  resource_id text not null default '' check (char_length(resource_id) <= 120),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 2.8 Unlogged rate-limit log in non-exposed private schema (stores salted IP hash, never raw IP)
create unlogged table if not exists private.rate_limits (
  id bigint generated always as identity primary key,
  bucket_key text not null,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3. Indexes for query & RLS performance
-- ---------------------------------------------------------------------------
create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists enquiries_status_created_idx on public.enquiries (status, created_at desc);
create index if not exists enquiries_service_idx on public.enquiries (service);
create index if not exists enquiries_archived_idx on public.enquiries (archived) where archived = false;
create index if not exists enquiries_follow_up_idx on public.enquiries (follow_up_at) where follow_up_at is not null and archived = false;
create index if not exists projects_published_created_idx on public.projects (published, created_at desc);
create index if not exists pilot_requests_status_created_idx on public.pilot_requests (status, created_at desc);
create index if not exists messages_status_created_idx on public.messages (status, created_at desc);
create index if not exists audit_logs_created_idx on public.audit_logs (created_at desc);
create index if not exists audit_logs_actor_idx on public.audit_logs (actor_id);
create index if not exists rate_limits_lookup_idx on private.rate_limits (bucket_key, ip_hash, created_at desc);

-- ---------------------------------------------------------------------------
-- 4. Private helper functions & triggers
-- ---------------------------------------------------------------------------

-- Check whether the currently authenticated user is an admin in public.profiles
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role in ('admin', 'super_admin')
  );
$$;

revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated, service_role;

-- Keep updated_at current automatically
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function private.set_updated_at() from public, anon, authenticated;

-- Prevent any non-service-role user from assigning or escalating their own role
create or replace function private.prevent_role_self_escalation()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), '');
begin
  -- Allow trusted database owners / SQL editor / service_role Edge Functions
  if jwt_role = 'service_role' or current_user in ('postgres', 'supabase_admin') then
    return new;
  end if;

  if tg_op = 'INSERT' and new.role <> 'user' then
    raise exception 'Role assignment is restricted to administrators via server setup.';
  end if;

  if tg_op = 'UPDATE' and new.role is distinct from old.role then
    raise exception 'Role changes are restricted to server-side administrative setup.';
  end if;

  return new;
end;
$$;

revoke execute on function private.prevent_role_self_escalation() from public, anon, authenticated;

-- Automatic server-side audit logging for admin mutations
create or replace function private.log_admin_mutation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_resource_id text := '';
  v_action text;
  v_meta jsonb := '{}'::jsonb;
begin
  -- Only record mutations performed by an authenticated actor (public submissions bypass actor_id)
  if v_actor is null then
    if tg_op = 'DELETE' then
      return old;
    end if;
    return new;
  end if;

  v_action := lower(tg_table_name) || '.' || lower(tg_op);

  if tg_op = 'DELETE' then
    v_resource_id := coalesce(old.id::text, '');
    v_meta := jsonb_build_object('table', tg_table_name, 'op', tg_op);
  else
    v_resource_id := coalesce(new.id::text, '');
    v_meta := jsonb_build_object('table', tg_table_name, 'op', tg_op);
    if tg_table_name = 'enquiries' then
      v_meta := v_meta || jsonb_build_object('status', new.status, 'archived', new.archived);
    elsif tg_table_name = 'projects' then
      v_meta := v_meta || jsonb_build_object('slug', new.slug, 'published', new.published);
    elsif tg_table_name = 'pilot_requests' then
      v_meta := v_meta || jsonb_build_object('status', new.status);
    elsif tg_table_name = 'messages' then
      v_meta := v_meta || jsonb_build_object('status', new.status);
    elsif tg_table_name = 'site_settings' then
      v_meta := v_meta || jsonb_build_object('setting_key', new.setting_key);
    end if;
  end if;

  insert into public.audit_logs (actor_id, action, resource_type, resource_id, metadata)
  values (v_actor, v_action, tg_table_name, v_resource_id, v_meta);

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

revoke execute on function private.log_admin_mutation() from public, anon, authenticated;

-- Rate-limit check & record (callable strictly by service_role inside Edge Functions)
create or replace function private.check_and_record_rate_limit(
  p_bucket text,
  p_ip_hash text,
  p_max_hits integer default 5,
  p_window_seconds integer default 900
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  -- Opportunistic pruning of stale rows (> 24 hours)
  delete from private.rate_limits
  where created_at < now() - interval '24 hours';

  select count(*)::integer
    into v_count
  from private.rate_limits
  where bucket_key = p_bucket
    and ip_hash = p_ip_hash
    and created_at >= now() - make_interval(secs => p_window_seconds);

  if v_count >= p_max_hits then
    return false;
  end if;

  insert into private.rate_limits (bucket_key, ip_hash)
  values (p_bucket, p_ip_hash);

  return true;
end;
$$;

revoke execute on function private.check_and_record_rate_limit(text, text, integer, integer) from public, anon, authenticated;
grant execute on function private.check_and_record_rate_limit(text, text, integer, integer) to service_role;

-- Attach triggers
drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function private.set_updated_at();

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function private.set_updated_at();

drop trigger if exists trg_pilot_requests_updated_at on public.pilot_requests;
create trigger trg_pilot_requests_updated_at
  before update on public.pilot_requests
  for each row execute function private.set_updated_at();

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function private.set_updated_at();

drop trigger if exists trg_profiles_prevent_role_escalation on public.profiles;
create trigger trg_profiles_prevent_role_escalation
  before insert or update on public.profiles
  for each row execute function private.prevent_role_self_escalation();

drop trigger if exists trg_audit_enquiries on public.enquiries;
create trigger trg_audit_enquiries
  after update or delete on public.enquiries
  for each row execute function private.log_admin_mutation();

drop trigger if exists trg_audit_projects on public.projects;
create trigger trg_audit_projects
  after insert or update or delete on public.projects
  for each row execute function private.log_admin_mutation();

drop trigger if exists trg_audit_pilot_requests on public.pilot_requests;
create trigger trg_audit_pilot_requests
  after update or delete on public.pilot_requests
  for each row execute function private.log_admin_mutation();

drop trigger if exists trg_audit_messages on public.messages;
create trigger trg_audit_messages
  after update or delete on public.messages
  for each row execute function private.log_admin_mutation();

drop trigger if exists trg_audit_site_settings on public.site_settings;
create trigger trg_audit_site_settings
  after insert or update or delete on public.site_settings
  for each row execute function private.log_admin_mutation();

-- ---------------------------------------------------------------------------
-- 5. Least-privilege GRANTs (explicitly reset defaults first)
-- ---------------------------------------------------------------------------
revoke all on table public.profiles from public, anon, authenticated;
revoke all on table public.enquiries from public, anon, authenticated;
revoke all on table public.projects from public, anon, authenticated;
revoke all on table public.pilot_requests from public, anon, authenticated;
revoke all on table public.messages from public, anon, authenticated;
revoke all on table public.site_settings from public, anon, authenticated;
revoke all on table public.audit_logs from public, anon, authenticated;

-- Public reads (filtered strictly by RLS below)
grant select on table public.projects to anon, authenticated;
grant select on table public.site_settings to anon, authenticated;

-- Authenticated reads/writes (filtered strictly by RLS to admin/own profile)
grant select, update on table public.profiles to authenticated;
grant select, update, delete on table public.enquiries to authenticated;
grant insert, update, delete on table public.projects to authenticated;
grant select, update, delete on table public.pilot_requests to authenticated;
grant select, update, delete on table public.messages to authenticated;
grant insert, update, delete on table public.site_settings to authenticated;
grant select on table public.audit_logs to authenticated;

-- Public form submissions (enquiries, pilot_requests, messages) go STRICTLY
-- through the submit-public-form Edge Function (service_role) so server-side
-- validation, honeypot, Turnstile CAPTCHA, and Postgres rate limiting cannot
-- be bypassed by calling PostgREST directly.
grant all on table public.profiles, public.enquiries, public.projects,
  public.pilot_requests, public.messages, public.site_settings, public.audit_logs
  to service_role;

-- ---------------------------------------------------------------------------
-- 6. Row Level Security (RLS) on every exposed table
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.enquiries enable row level security;
alter table public.projects enable row level security;
alter table public.pilot_requests enable row level security;
alter table public.messages enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_logs enable row level security;

-- profiles
create policy "Users read own profile or admins read all"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy "Users update own display name only"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- enquiries (admin only — zero public reads, writes via Edge Function only)
create policy "Admins read enquiries"
  on public.enquiries for select
  to authenticated
  using ((select private.is_admin()));

create policy "Admins update enquiries"
  on public.enquiries for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins delete enquiries"
  on public.enquiries for delete
  to authenticated
  using ((select private.is_admin()));

-- projects (public reads ONLY published = true; admins manage all)
create policy "Public reads published projects"
  on public.projects for select
  to anon, authenticated
  using (published = true or (select private.is_admin()));

create policy "Admins insert projects"
  on public.projects for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "Admins update projects"
  on public.projects for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins delete projects"
  on public.projects for delete
  to authenticated
  using ((select private.is_admin()));

-- pilot_requests (admin only — writes via Edge Function only)
create policy "Admins read pilot requests"
  on public.pilot_requests for select
  to authenticated
  using ((select private.is_admin()));

create policy "Admins update pilot requests"
  on public.pilot_requests for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins delete pilot requests"
  on public.pilot_requests for delete
  to authenticated
  using ((select private.is_admin()));

-- messages (admin only — writes via Edge Function only)
create policy "Admins read messages"
  on public.messages for select
  to authenticated
  using ((select private.is_admin()));

create policy "Admins update messages"
  on public.messages for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins delete messages"
  on public.messages for delete
  to authenticated
  using ((select private.is_admin()));

-- site_settings (public reads ONLY explicitly allowlisted public keys)
create policy "Public reads allowlisted site settings"
  on public.site_settings for select
  to anon, authenticated
  using (
    setting_key in (
      'brand',
      'contact',
      'social',
      'seo',
      'homepage',
      'businessos_product',
      'businessos_updates',
      'services_catalog'
    )
    or (select private.is_admin())
  );

create policy "Admins insert site settings"
  on public.site_settings for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "Admins update site settings"
  on public.site_settings for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins delete site settings"
  on public.site_settings for delete
  to authenticated
  using ((select private.is_admin()));

-- audit_logs (read-only for admins; immutable from client)
create policy "Admins read audit logs"
  on public.audit_logs for select
  to authenticated
  using ((select private.is_admin()));
