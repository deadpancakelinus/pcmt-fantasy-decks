-- An image on the version update window (Dec 28 2026). Paste into the Supabase SQL editor after site-settings-setup.sql.
-- Safe to run again. Staff upload it on the backend (Patch notes tab); the site shrinks it to a WebP first. Anyone can view it.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 2097152, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "site images: staff add" on storage.objects;
create policy "site images: staff add" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-images' and (public.is_freshbatch() or exists (select 1 from public.pcmt_admins a where a.user_id = auth.uid())));
-- The What's new note can be 2,000 characters; settings were capped at 200, so longer notes couldn't be saved.
alter table public.site_settings drop constraint if exists site_settings_value_check;
alter table public.site_settings add constraint site_settings_value_check
  check (length(value) <= case when key = 'na_stages' then 20000 when key like 'stage\_decks\_%' then 1000000 when key = 'version_note' then 5000 else 200 end);
