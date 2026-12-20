-- Harden Postgres helper functions with explicit search_path and fail-closed admin check
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Verify admin identity against authoritative auth.users record (id = auth.uid(),
-- case-insensitive email match, and non-null email_confirmed_at) instead of
-- defaulting a potentially absent JWT email_verified claim to true.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    where u.id = auth.uid()
      and lower(coalesce(u.email, '')) = lower('neorxpro@gmail.com')
      and u.email_confirmed_at is not null
  );
$$;
