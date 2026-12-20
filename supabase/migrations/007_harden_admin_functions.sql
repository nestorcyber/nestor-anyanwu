-- Harden Postgres helper functions with explicit search_path and case-insensitive admin check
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

create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('neorxpro@gmail.com')
    and coalesce((auth.jwt() ->> 'email_verified')::boolean, true);
$$;
