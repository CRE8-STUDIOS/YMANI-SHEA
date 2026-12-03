-- Adds the per-project detail page background (colour or blurred photo).
-- Run once in the Supabase SQL editor (safe to run again).
alter table public.projects add column if not exists background jsonb;

-- Tell the Supabase API about the new column straight away
notify pgrst, 'reload schema';
