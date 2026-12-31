-- Expose rate-limit RPC strictly to service_role (Edge Functions only).
-- Revoked from PUBLIC, anon, and authenticated so public clients cannot invoke it.

create or replace function public.consume_rate_limit(
  p_bucket text,
  p_ip_hash text,
  p_max_hits integer default 5,
  p_window_seconds integer default 900
)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select private.check_and_record_rate_limit(
    p_bucket,
    p_ip_hash,
    p_max_hits,
    p_window_seconds
  );
$$;

revoke execute on function public.consume_rate_limit(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, text, integer, integer) to service_role;
