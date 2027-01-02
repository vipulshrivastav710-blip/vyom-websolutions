-- VYOM Digital Products — Phase 2 Migration 2: Multi-Tenant MSME BusinessOS Foundation
-- Strictly isolates every tenant's business data via tenant_members RLS.

create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' and char_length(slug) between 2 and 100),
  industry text not null default 'MSME' check (char_length(industry) <= 80),
  currency text not null default 'INR' check (currency in ('INR', 'USD')),
  gstin text not null default '' check (char_length(gstin) <= 20),
  owner_user_id uuid not null references auth.users(id) on delete restrict,
  plan text not null default 'early_access' check (plan in ('early_access', 'starter', 'growth', 'enterprise')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tenant_members (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'admin', 'member', 'viewer')),
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);

create table if not exists public.bos_customers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 160),
  email text not null default '',
  phone text not null default '',
  gstin text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.bos_inventory_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  sku text not null check (char_length(trim(sku)) between 1 and 80),
  name text not null check (char_length(trim(name)) between 2 and 160),
  unit_price_minor integer not null default 0 check (unit_price_minor >= 0),
  stock_qty integer not null default 0,
  reorder_level integer not null default 5 check (reorder_level >= 0),
  created_at timestamptz not null default now(),
  unique (tenant_id, sku)
);

create table if not exists public.bos_sales_orders (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  customer_id uuid null references public.bos_customers(id) on delete set null,
  order_ref text not null,
  total_minor integer not null default 0 check (total_minor >= 0),
  status text not null default 'draft' check (status in ('draft', 'confirmed', 'fulfilled', 'cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.bos_purchases (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  vendor_name text not null check (char_length(trim(vendor_name)) between 2 and 160),
  reference text not null default '',
  total_minor integer not null default 0 check (total_minor >= 0),
  status text not null default 'ordered' check (status in ('ordered', 'received', 'cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.bos_invoices (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  customer_id uuid null references public.bos_customers(id) on delete set null,
  invoice_number text not null,
  total_minor integer not null default 0 check (total_minor >= 0),
  status text not null default 'unpaid' check (status in ('draft', 'unpaid', 'paid', 'overdue', 'void')),
  due_date date null,
  created_at timestamptz not null default now(),
  unique (tenant_id, invoice_number)
);

create table if not exists public.bos_expenses (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  category text not null check (char_length(trim(category)) between 2 and 80),
  description text not null default '',
  amount_minor integer not null check (amount_minor >= 0),
  expense_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.bos_employees (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  role_title text not null default '',
  email text not null default '',
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now()
);

create table if not exists public.bos_workflows (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 140),
  trigger_event text not null check (char_length(trim(trigger_event)) between 2 and 100),
  action_summary text not null default '',
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

-- Indexes for tenant isolation lookups
create index if not exists tenants_owner_idx on public.tenants (owner_user_id);
create index if not exists tenant_members_user_idx on public.tenant_members (user_id, tenant_id);
create index if not exists bos_customers_tenant_idx on public.bos_customers (tenant_id);
create index if not exists bos_inventory_tenant_idx on public.bos_inventory_items (tenant_id);
create index if not exists bos_sales_tenant_idx on public.bos_sales_orders (tenant_id, created_at desc);
create index if not exists bos_purchases_tenant_idx on public.bos_purchases (tenant_id, created_at desc);
create index if not exists bos_invoices_tenant_idx on public.bos_invoices (tenant_id, status);
create index if not exists bos_expenses_tenant_idx on public.bos_expenses (tenant_id, expense_date desc);
create index if not exists bos_employees_tenant_idx on public.bos_employees (tenant_id);
create index if not exists bos_workflows_tenant_idx on public.bos_workflows (tenant_id);

-- Private helper functions checking caller membership (never exposed to anon)
create or replace function private.is_tenant_member(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.tenant_members
    where tenant_id = p_tenant_id
      and user_id = (select auth.uid())
  );
$$;

revoke execute on function private.is_tenant_member(uuid) from public, anon;
grant execute on function private.is_tenant_member(uuid) to authenticated, service_role;

create or replace function private.is_tenant_admin(p_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.tenant_members
    where tenant_id = p_tenant_id
      and user_id = (select auth.uid())
      and role in ('owner', 'admin')
  );
$$;

revoke execute on function private.is_tenant_admin(uuid) from public, anon;
grant execute on function private.is_tenant_admin(uuid) to authenticated, service_role;

-- Auto-add creator as owner inside tenant_members when creating a workspace
create or replace function private.add_tenant_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.tenant_members (tenant_id, user_id, role)
  values (new.id, new.owner_user_id, 'owner')
  on conflict (tenant_id, user_id) do nothing;
  return new;
end;
$$;

revoke execute on function private.add_tenant_owner() from public, anon, authenticated;

drop trigger if exists trg_tenant_add_owner on public.tenants;
create trigger trg_tenant_add_owner
  after insert on public.tenants
  for each row execute function private.add_tenant_owner();
