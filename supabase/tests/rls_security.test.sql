-- VYOM Websolutions — RLS & Authorization Verification Suite (pgTAP)
-- Run against a local Supabase database via: supabase test db

begin;
select plan(14);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'regular-user@example.test'),
  ('22222222-2222-2222-2222-222222222222', 'admin-user@example.test')
on conflict (id) do nothing;

insert into public.profiles (id, full_name, role) values
  ('11111111-1111-1111-1111-111111111111', 'Regular User', 'user'),
  ('22222222-2222-2222-2222-222222222222', 'Admin User', 'admin')
on conflict (id) do update set role = excluded.role;

insert into public.enquiries (id, name, business_name, email, service, message, consent_given)
values ('33333333-3333-3333-3333-333333333333', 'Test Lead', 'Acme Co', 'lead@example.test', 'Web Development', 'Need a new company website built cleanly.', true);

insert into public.pilot_requests (id, name, business_name, email, business_category, requirements, consent_given)
values ('44444444-4444-4444-4444-444444444444', 'Pilot User', 'Retail Co', 'pilot@example.test', 'Retail', 'Looking to evaluate billing and inventory workflows.', true);

insert into public.messages (id, name, email, subject, message)
values ('55555555-5555-5555-5555-555555555555', 'Sender', 'sender@example.test', 'General', 'Reaching out with a general partnership question.');

insert into public.projects (id, title, slug, category, description, published) values
  ('66666666-6666-6666-6666-666666666666', 'Published Demo', 'published-demo', 'Web', 'A published sample project record for RLS testing.', true),
  ('77777777-7777-7777-7777-777777777777', 'Draft Demo', 'draft-demo', 'Web', 'An unpublished draft project record for RLS testing.', false);

insert into public.site_settings (setting_key, setting_value)
values ('private_internal_key', '{"secret": true}'::jsonb)
on conflict (setting_key) do nothing;

-- 1-5: ANON tests
set local role anon;
select throws_ok($$select * from public.enquiries$$, '42501', null, 'anon denied SELECT on enquiries');
select throws_ok($$insert into public.enquiries (name, email, service, message, consent_given) values ('Bot','bot@example.test','Web','Spam submission text here',true)$$, '42501', null, 'anon denied direct INSERT on enquiries');
select throws_ok($$select * from public.pilot_requests$$, '42501', null, 'anon denied SELECT on pilot_requests');
select is((select count(*)::int from public.projects where slug in ('published-demo','draft-demo')), 1, 'anon sees only published projects');
select is((select count(*)::int from public.site_settings where setting_key = 'private_internal_key'), 0, 'anon cannot read non-allowlisted site_settings');
reset role;

-- 6-10: Non-admin AUTHENTICATED user tests
set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';
select is((select count(*)::int from public.enquiries), 0, 'non-admin authenticated sees 0 enquiries');
select is((select count(*)::int from public.pilot_requests), 0, 'non-admin authenticated sees 0 pilot_requests');
select is((select count(*)::int from public.messages), 0, 'non-admin authenticated sees 0 messages');
select is((select count(*)::int from public.audit_logs), 0, 'non-admin authenticated sees 0 audit_logs');
select throws_ok(
  $$update public.profiles set role = 'admin' where id = '11111111-1111-1111-1111-111111111111'$$,
  null,
  'Role changes are restricted to server-side administrative setup.',
  'non-admin cannot self-escalate profile role to admin'
);
reset role;

-- 11-14: ADMIN tests
set local role authenticated;
set local request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}';
select is((select count(*)::int from public.enquiries where id = '33333333-3333-3333-3333-333333333333'), 1, 'admin can read enquiries');
select is((select count(*)::int from public.projects where slug in ('published-demo','draft-demo')), 2, 'admin can read both published and draft projects');
select lives_ok($$update public.enquiries set status = 'Contacted' where id = '33333333-3333-3333-3333-333333333333'$$, 'admin can update enquiries');
select throws_ok($$delete from public.audit_logs$$, '42501', null, 'admin cannot delete audit_logs');
reset role;

select * from finish();
rollback;
