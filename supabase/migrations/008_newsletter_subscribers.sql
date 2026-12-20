-- Newsletter subscribers table with strict RLS (admin-only reads/deletes)
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  status text not null default 'subscribed' check (status in ('subscribed', 'unsubscribed')),
  source text not null default 'footer',
  consent_given boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint newsletter_subscribers_email_unique unique (email)
);

create index if not exists idx_newsletter_subscribers_status
  on public.newsletter_subscribers (status, created_at desc);

alter table public.newsletter_subscribers enable row level security;

drop policy if exists "Admin read newsletter subscribers" on public.newsletter_subscribers;
create policy "Admin read newsletter subscribers"
  on public.newsletter_subscribers
  for select
  using (public.is_admin());

drop policy if exists "Admin manage newsletter subscribers" on public.newsletter_subscribers;
create policy "Admin manage newsletter subscribers"
  on public.newsletter_subscribers
  for all
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists newsletter_subscribers_updated_at on public.newsletter_subscribers;
create trigger newsletter_subscribers_updated_at
  before update on public.newsletter_subscribers
  for each row execute function public.set_updated_at();
