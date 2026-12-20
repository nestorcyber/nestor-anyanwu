-- Migration 011: Atomic distributed rate-limit table & RPC for serverless API endpoints
create table if not exists public.api_rate_limits (
  rate_key text primary key,
  request_count int not null default 1,
  reset_at timestamptz not null
);

create index if not exists idx_api_rate_limits_reset_at
  on public.api_rate_limits (reset_at);

-- Lock down table via RLS (service-role / security-definer RPC only)
alter table public.api_rate_limits enable row level security;

create or replace function public.check_api_rate_limit(
  p_key text,
  p_limit int default 5,
  p_window_seconds int default 900
)
returns table(allowed boolean, retry_after_seconds int)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_reset timestamptz := v_now + make_interval(secs => greatest(p_window_seconds, 1));
  v_count int;
  v_existing_reset timestamptz;
begin
  -- Opportunistic cleanup of expired buckets
  delete from public.api_rate_limits where reset_at <= v_now;

  insert into public.api_rate_limits (rate_key, request_count, reset_at)
  values (p_key, 1, v_reset)
  on conflict (rate_key) do update
    set request_count = case
          when public.api_rate_limits.reset_at <= v_now then 1
          else public.api_rate_limits.request_count + 1
        end,
        reset_at = case
          when public.api_rate_limits.reset_at <= v_now then v_reset
          else public.api_rate_limits.reset_at
        end
  returning request_count, reset_at into v_count, v_existing_reset;

  if v_count > p_limit then
    return query select false, greatest(1, ceil(extract(epoch from (v_existing_reset - v_now)))::int);
  else
    return query select true, 0;
  end if;
end;
$$;

revoke all on function public.check_api_rate_limit(text, int, int) from public;
grant execute on function public.check_api_rate_limit(text, int, int) to service_role;

notify pgrst, 'reload schema';
