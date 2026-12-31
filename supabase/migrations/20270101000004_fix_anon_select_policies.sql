-- Split SELECT policies on public tables readable by anon so anon never
-- invokes private.is_admin() (keeping private schema locked to authenticated/service_role).

drop policy if exists "Public reads published projects" on public.projects;
create policy "Anon reads published projects"
  on public.projects for select
  to anon
  using (published = true);

create policy "Authenticated reads published projects or admin all"
  on public.projects for select
  to authenticated
  using (published = true or (select private.is_admin()));

drop policy if exists "Public reads allowlisted site settings" on public.site_settings;
create policy "Anon reads allowlisted site settings"
  on public.site_settings for select
  to anon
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
  );

create policy "Authenticated reads allowlisted settings or admin all"
  on public.site_settings for select
  to authenticated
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
