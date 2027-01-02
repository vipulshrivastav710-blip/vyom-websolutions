-- VYOM Digital Products — Phase 2 Migration 3: RLS, Least-Privilege Grants, Triggers & Storage

-- ---------------------------------------------------------------------------
-- 1. updated_at triggers
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'github_repositories',
    'marketplace_products',
    'orders',
    'licenses',
    'subscriptions',
    'refund_requests',
    'support_tickets',
    'clients',
    'client_proposals',
    'client_invoices',
    'content_posts',
    'tenants'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', t, t);
    execute format('create trigger trg_%I_updated_at before update on public.%I for each row execute function private.set_updated_at();', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 2. Private storage buckets (product-downloads = PRIVATE; product-media = PUBLIC)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-media',
  'product-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-downloads',
  'product-downloads',
  false,
  52428800,
  array['application/zip', 'application/pdf', 'application/octet-stream']
)
on conflict (id) do nothing;

drop policy if exists "Admins manage product media" on storage.objects;
create policy "Admins manage product media"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'product-media' and (select private.is_admin()))
  with check (bucket_id = 'product-media' and (select private.is_admin()));

drop policy if exists "Admins manage product downloads" on storage.objects;
create policy "Admins manage product downloads"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'product-downloads' and (select private.is_admin()))
  with check (bucket_id = 'product-downloads' and (select private.is_admin()));

-- ---------------------------------------------------------------------------
-- 3. Revoke defaults & grant strictly minimal privileges
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'github_repositories', 'github_sync_runs',
    'marketplace_products', 'product_reviews', 'coupons',
    'orders', 'order_items', 'licenses', 'subscriptions', 'refund_requests',
    'support_tickets', 'ticket_messages',
    'clients', 'client_proposals', 'client_invoices',
    'content_posts', 'site_faqs', 'auth_events',
    'tenants', 'tenant_members',
    'bos_customers', 'bos_inventory_items', 'bos_sales_orders',
    'bos_purchases', 'bos_invoices', 'bos_expenses', 'bos_employees', 'bos_workflows'
  ] loop
    execute format('revoke all on table public.%I from public, anon, authenticated;', t);
    execute format('grant all on table public.%I to service_role;', t);
    execute format('alter table public.%I enable row level security;', t);
  end loop;
end $$;

-- Public read-only tables (strictly filtered to published/approved rows via RLS)
grant select on table public.marketplace_products to anon, authenticated;
grant select on table public.product_reviews to anon, authenticated;
grant select on table public.content_posts to anon, authenticated;
grant select on table public.site_faqs to anon, authenticated;

-- Authenticated least-privilege grants (strictly row-scoped via RLS below)
grant select, insert, update, delete on table public.github_repositories to authenticated;
grant select on table public.github_sync_runs to authenticated;
grant insert, update, delete on table public.marketplace_products to authenticated;
grant insert, update, delete on table public.product_reviews to authenticated;
grant select, insert, update, delete on table public.coupons to authenticated;
grant select, update on table public.orders to authenticated;
grant select on table public.order_items to authenticated;
grant select, insert, update on table public.licenses to authenticated;
grant select, update on table public.subscriptions to authenticated;
grant select, insert, update on table public.refund_requests to authenticated;
grant select, insert, update on table public.support_tickets to authenticated;
grant select, insert on table public.ticket_messages to authenticated;
grant select, insert, update, delete on table public.clients to authenticated;
grant select, insert, update, delete on table public.client_proposals to authenticated;
grant select, insert, update, delete on table public.client_invoices to authenticated;
grant insert, update, delete on table public.content_posts to authenticated;
grant insert, update, delete on table public.site_faqs to authenticated;
grant select on table public.auth_events to authenticated;

-- Multi-tenant BusinessOS grants
grant select, insert, update, delete on table public.tenants to authenticated;
grant select, insert, update, delete on table public.tenant_members to authenticated;
grant select, insert, update, delete on table public.bos_customers,
  public.bos_inventory_items, public.bos_sales_orders, public.bos_purchases,
  public.bos_invoices, public.bos_expenses, public.bos_employees, public.bos_workflows
  to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Row Level Security Policies (anon policies never call private.is_admin())
-- ---------------------------------------------------------------------------

-- GitHub Intelligence (Admin-only)
create policy "Admins manage github_repositories" on public.github_repositories
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Admins read github_sync_runs" on public.github_sync_runs
  for select to authenticated
  using ((select private.is_admin()));

-- Marketplace Products
create policy "Anon reads published marketplace_products" on public.marketplace_products
  for select to anon using (published = true);

create policy "Auth reads published or admin marketplace_products" on public.marketplace_products
  for select to authenticated using (published = true or (select private.is_admin()));

create policy "Admins insert marketplace_products" on public.marketplace_products
  for insert to authenticated with check ((select private.is_admin()));

create policy "Admins update marketplace_products" on public.marketplace_products
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Admins delete marketplace_products" on public.marketplace_products
  for delete to authenticated using ((select private.is_admin()));

-- Product Reviews
create policy "Anon reads approved product_reviews" on public.product_reviews
  for select to anon using (approved = true);

create policy "Auth reads approved own or admin reviews" on public.product_reviews
  for select to authenticated using (approved = true or user_id = (select auth.uid()) or (select private.is_admin()));

create policy "Auth inserts own review unapproved" on public.product_reviews
  for insert to authenticated with check (user_id = (select auth.uid()) and approved = false and verified_purchase = false);

create policy "Admins update product_reviews" on public.product_reviews
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Own or admin delete product_reviews" on public.product_reviews
  for delete to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));

-- Coupons (Admin-only)
create policy "Admins manage coupons" on public.coupons
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- Orders & Order Items (Customers read own only; writes via payment Edge Functions)
create policy "Own or admin read orders" on public.orders
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "Admins update orders" on public.orders
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Own or admin read order_items" on public.order_items
  for select to authenticated using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = (select auth.uid()) or (select private.is_admin()))
    )
  );

-- Licenses (Customers read own only)
create policy "Own or admin read licenses" on public.licenses
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "Admins insert licenses" on public.licenses
  for insert to authenticated with check ((select private.is_admin()));

create policy "Admins update licenses" on public.licenses
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- Subscriptions (Customers read own only)
create policy "Own or admin read subscriptions" on public.subscriptions
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "Admins update subscriptions" on public.subscriptions
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- Refund requests
create policy "Own or admin read refund_requests" on public.refund_requests
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "Own insert refund_requests" on public.refund_requests
  for insert to authenticated with check (
    user_id = (select auth.uid()) and status = 'requested' and admin_note = ''
    and exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid()))
  );

create policy "Admins update refund_requests" on public.refund_requests
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- Support Tickets & Messages
create policy "Own or admin read support_tickets" on public.support_tickets
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_admin()));

create policy "Own insert support_tickets" on public.support_tickets
  for insert to authenticated with check (user_id = (select auth.uid()) and status = 'open');

create policy "Admins update support_tickets" on public.support_tickets
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Own or admin read ticket_messages" on public.ticket_messages
  for select to authenticated using (
    exists (
      select 1 from public.support_tickets t
      where t.id = ticket_id and (t.user_id = (select auth.uid()) or (select private.is_admin()))
    )
  );

create policy "Own or admin insert ticket_messages" on public.ticket_messages
  for insert to authenticated with check (
    sender_id = (select auth.uid()) and (
      (is_staff = true and (select private.is_admin()))
      or (is_staff = false and exists (
        select 1 from public.support_tickets t
        where t.id = ticket_id and t.user_id = (select auth.uid())
      ))
    )
  );

-- Client Management (Admin-only)
create policy "Admins manage clients" on public.clients
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Admins manage client_proposals" on public.client_proposals
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Admins manage client_invoices" on public.client_invoices
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- Content Management
create policy "Anon reads published content_posts" on public.content_posts
  for select to anon using (published = true);

create policy "Auth reads published or admin content_posts" on public.content_posts
  for select to authenticated using (published = true or (select private.is_admin()));

create policy "Admins write content_posts" on public.content_posts
  for insert to authenticated with check ((select private.is_admin()));

create policy "Admins update content_posts" on public.content_posts
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Admins delete content_posts" on public.content_posts
  for delete to authenticated using ((select private.is_admin()));

create policy "Anon reads published site_faqs" on public.site_faqs
  for select to anon using (published = true);

create policy "Auth reads published or admin site_faqs" on public.site_faqs
  for select to authenticated using (published = true or (select private.is_admin()));

create policy "Admins write site_faqs" on public.site_faqs
  for insert to authenticated with check ((select private.is_admin()));

create policy "Admins update site_faqs" on public.site_faqs
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Admins delete site_faqs" on public.site_faqs
  for delete to authenticated using ((select private.is_admin()));

-- Security auth events (Admin read-only)
create policy "Admins read auth_events" on public.auth_events
  for select to authenticated using ((select private.is_admin()));

-- Multi-tenant BusinessOS policies
create policy "Members or admin read tenants" on public.tenants
  for select to authenticated using (owner_user_id = (select auth.uid()) or (select private.is_tenant_member(id)) or (select private.is_admin()));

create policy "Users create own tenant" on public.tenants
  for insert to authenticated with check (owner_user_id = (select auth.uid()));

create policy "Tenant admin updates tenant" on public.tenants
  for update to authenticated using ((select private.is_tenant_admin(id)) or (select private.is_admin()))
  with check ((select private.is_tenant_admin(id)) or (select private.is_admin()));

create policy "Tenant owner deletes tenant" on public.tenants
  for delete to authenticated using (owner_user_id = (select auth.uid()) or (select private.is_admin()));

create policy "Members read own tenant_members" on public.tenant_members
  for select to authenticated using ((select private.is_tenant_member(tenant_id)) or (select private.is_admin()));

create policy "Tenant admin manages tenant_members" on public.tenant_members
  for insert to authenticated with check ((select private.is_tenant_admin(tenant_id)) or (select private.is_admin()));

create policy "Tenant admin updates tenant_members" on public.tenant_members
  for update to authenticated using ((select private.is_tenant_admin(tenant_id)) or (select private.is_admin()))
  with check ((select private.is_tenant_admin(tenant_id)) or (select private.is_admin()));

create policy "Tenant admin deletes tenant_members" on public.tenant_members
  for delete to authenticated using ((select private.is_tenant_admin(tenant_id)) or (select private.is_admin()));

do $$
declare
  bt text;
begin
  foreach bt in array array[
    'bos_customers', 'bos_inventory_items', 'bos_sales_orders',
    'bos_purchases', 'bos_invoices', 'bos_expenses', 'bos_employees', 'bos_workflows'
  ] loop
    execute format(
      'create policy "Tenant members access %1$I" on public.%1$I for all to authenticated using ((select private.is_tenant_member(tenant_id)) or (select private.is_admin())) with check ((select private.is_tenant_member(tenant_id)) or (select private.is_admin()));',
      bt
    );
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 5. Update site_settings default brand metadata (non-destructive)
-- ---------------------------------------------------------------------------
update public.site_settings
set setting_value = setting_value || jsonb_build_object(
  'name', 'VYOM Digital Products',
  'tagline', 'Build once. Deploy everywhere. Scale globally.',
  'company', 'VYOM Websolutions',
  'market_focus', 'Global SaaS, digital products & enterprise solutions (origin: India)'
)
where setting_key = 'brand';
