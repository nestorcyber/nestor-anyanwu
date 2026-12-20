-- Migration 010: Ensure site_settings.about_paragraph column exists to match TypeScript schema
alter table if exists public.site_settings
  add column if not exists about_paragraph text;

notify pgrst, 'reload schema';
