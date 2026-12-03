-- NAYOME KAIA — admin access
-- Only emails listed in public.admins (and signed in via Supabase Auth) can change content.
-- The public website keeps read-only access (see schema.sql).

create table public.admins (
  email text primary key
);

-- No policies on admins: the list is not readable through the API.
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where email = (auth.jwt() ->> 'email')
  );
$$;

-- Admins can read (also unpublished projects), add, change and delete everything
create policy "admin all" on public.profile for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.measurements for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.digitals for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.projects for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.project_media for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.agencies for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Admins can upload, replace and delete files in the "media" bucket
create policy "admin insert media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
create policy "admin update media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
create policy "admin delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());
-- Storage only deletes files the user can also SELECT (otherwise remove() silently does nothing)
create policy "admin read media" on storage.objects for select to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- Add yourself as admin (replace with the email you sign in with):
-- insert into public.admins (email) values ('you@example.com');
