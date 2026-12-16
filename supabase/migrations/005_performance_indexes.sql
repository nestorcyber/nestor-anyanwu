-- Migration 005: Add performance indexes for public listing, sorting, and foreign-key queries
-- Run this in the Supabase SQL Editor if not applied via CLI migrations

-- Published journal articles: pinned first, then newest published_date
create index if not exists idx_journal_articles_published_order
  on public.journal_articles (pinned desc, published_date desc)
  where draft = false;

-- Scheduled journal articles (ensure column exists if 002_activity_logs.sql was not applied yet)
alter table public.journal_articles
  add column if not exists scheduled_at timestamptz;

create index if not exists idx_journal_articles_scheduled
  on public.journal_articles (scheduled_at)
  where draft = false and scheduled_at is not null;

-- Published portfolio projects: sort_order then newest
create index if not exists idx_portfolio_projects_published_order
  on public.portfolio_projects (sort_order asc, created_at desc)
  where draft = false;

-- Published community entries: sort_order then newest
create index if not exists idx_community_entries_published_order
  on public.community_entries (sort_order asc, created_at desc)
  where draft = false;

-- Journey items & memberships
create index if not exists idx_journey_items_order
  on public.journey_items (sort_order asc, created_at desc);

create index if not exists idx_journey_items_type_order
  on public.journey_items (type, sort_order asc, created_at desc);

-- Gallery images & brand partners
create index if not exists idx_gallery_images_order
  on public.gallery_images (sort_order asc, created_at desc);

create index if not exists idx_brand_partners_order
  on public.brand_partners (sort_order asc, created_at desc);

-- Skills & skill groups (includes FK group_id index for joins and cascade deletes)
create index if not exists idx_skills_sort_order
  on public.skills (sort_order asc);

create index if not exists idx_skills_group_id_order
  on public.skills (group_id, sort_order asc);

create index if not exists idx_skill_groups_order
  on public.skill_groups (sort_order asc);

-- Portfolio stats, services, certifications
create index if not exists idx_portfolio_stats_order
  on public.portfolio_stats (sort_order asc);

create index if not exists idx_services_order
  on public.services (sort_order asc);

create index if not exists idx_certifications_order
  on public.certifications (sort_order asc);

-- Admin activity logs (only if table exists)
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'admin_activity_logs'
  ) then
    execute 'create index if not exists idx_admin_activity_logs_created_at on public.admin_activity_logs (created_at desc)';
  end if;
end;
$$;
