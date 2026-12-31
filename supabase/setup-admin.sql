-- VYOM Websolutions — Initial Administrator Promotion Script
-- NEVER hardcode passwords in SQL or Git.
--
-- Prerequisites:
-- 1. In Supabase Dashboard -> Authentication -> Providers -> Email:
--    Turn OFF "Allow new users to sign up" so public registration is disabled.
-- 2. In Supabase Dashboard -> Authentication -> Users -> Add User:
--    Create your admin account with a strong unique password and check "Auto Confirm User".
-- 3. Copy the newly created user's UUID and replace REPLACE_WITH_ADMIN_USER_UUID below.
-- 4. Run this script in Supabase Dashboard -> SQL Editor (runs as postgres).

insert into public.profiles (id, full_name, role)
values (
  'REPLACE_WITH_ADMIN_USER_UUID'::uuid,
  'Vipul Shrivastava',
  'super_admin'
)
on conflict (id) do update
  set role = excluded.role,
      full_name = excluded.full_name;
