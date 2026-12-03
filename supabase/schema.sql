-- YMANI SHEA — database schema
-- Run once in Supabase → SQL Editor.
-- Images/videos live in the public storage bucket "media"; columns ending in
-- _path hold the file path inside that bucket (e.g. 'work/past-present-future/1.jpg').

-- Site-wide content (exactly one row)
create table public.profile (
  id int primary key default 1 check (id = 1),
  intro text,                  -- digitals intro; blank line = new paragraph
  contact_text text,           -- "Available for bookings..."
  contact_email text,          -- personal email, bottom of the contact page
  portrait_path text,          -- digitals headshot
  home_video_path text,
  intro_video_path text,       -- digitals introduction video
  instagram_url text,
  tiktok_url text
);

-- Measurements on the digitals page, shown in 3 columns
create table public.measurements (
  id bigint generated always as identity primary key,
  label text not null,
  value text not null,
  sort_order int not null default 0
);

-- The 2×2 digitals photos
create table public.digitals (
  id bigint generated always as identity primary key,
  image_path text not null,
  alt text,
  sort_order int not null default 0
);

-- Filters on /portfolio and /work
create table public.categories (
  slug text primary key,                                    -- 'editorial'
  name text not null,                                       -- 'Editorial' (also the big grey title)
  section text not null check (section in ('portfolio', 'work')),
  sort_order int not null default 0
);

-- One row per shoot (portfolio) or job/show (work)
create table public.projects (
  id bigint generated always as identity primary key,
  section text not null check (section in ('portfolio', 'work')),
  slug text not null,
  category text references public.categories (slug) on update cascade,
  title text not null,           -- 'Jill Slagter' / 'Past Present Future Show'
  subtitle text,                 -- 'Collection' / 'Amsterdam Fashion Week'
  designers text,                -- 'Jannah Edracht x Guillaume Philibert'
  description text,              -- short text under the work block
  credits jsonb not null default '[]',   -- [{"role":"Photographer","name":"Olivia Grace"}]
  cover_path text,               -- image in the overview grid
  cover2_path text,              -- optional second cover: project spans the full row in the overview
  press_path text,               -- work: screenshot of the article (Vogue, AFW…)
  hero_path text,                -- work detail: full-screen hero photo
  hero_label text,               -- work detail bottom-left, 'Show report'
  hero_note text,                -- work detail bottom-right, 'Celebrating 750 years Amsterdam'
  background jsonb,              -- detail page background: {"mode":"color"|"photo","color":"#rrggbb","path":"…"}
  video_url text,                -- Vimeo/YouTube link or storage path
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (section, slug)
);

-- Photos/videos on a detail page, in order.
-- layout 'half' = two side by side, 'full' = edge to edge.
create table public.project_media (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects (id) on delete cascade,
  path text not null,
  kind text not null default 'image' check (kind in ('image', 'video')),
  layout text not null default 'half' check (layout in ('half', 'full')),
  alt text,
  sort_order int not null default 0
);

create index on public.project_media (project_id, sort_order);

-- Contact page
create table public.agencies (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('mother', 'international')),
  country text,
  name text not null,
  email text,
  sort_order int not null default 0
);

-- Security: the website may only READ. Editing happens in the Supabase dashboard.
alter table public.profile enable row level security;
alter table public.measurements enable row level security;
alter table public.digitals enable row level security;
alter table public.categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_media enable row level security;
alter table public.agencies enable row level security;

create policy "public read" on public.profile for select using (true);
create policy "public read" on public.measurements for select using (true);
create policy "public read" on public.digitals for select using (true);
create policy "public read" on public.categories for select using (true);
create policy "public read" on public.projects for select using (published);
create policy "public read" on public.project_media for select using (
  exists (select 1 from public.projects p where p.id = project_id and p.published)
);
create policy "public read" on public.agencies for select using (true);

-- Public storage bucket for all photos and videos (50 MB per file)
insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, 52428800)
on conflict (id) do nothing;

-- Mock starting content (placeholders: change everything in the admin)
insert into public.profile (id, intro, contact_text, contact_email, instagram_url, tiktok_url)
values (
  1,
  'Hi, I''m Ymani. This is placeholder text: write a short intro about your experience and how long you have been modeling.

A second paragraph can go here.',
  'Available for bookings, collaborations and creative projects. For all bookings and professional enquiries, please contact my mother agency.',
  'hello@example.com',
  'https://instagram.com/',
  'https://tiktok.com/'
);

insert into public.measurements (label, value, sort_order) values
  ('Height', '175 cm', 1), ('Bust', '80 cm', 2), ('Waist', '62 cm', 3), ('Hips', '90 cm', 4),
  ('Bra', '75 B', 5), ('Top', 'S / 36', 6), ('Bottom', 'S / 36', 7), ('Shoes', '39 EUR', 8),
  ('Hair', 'Black', 9), ('Eyes', 'Brown', 10);

insert into public.categories (slug, name, section, sort_order) values
  ('editorial', 'Editorial', 'portfolio', 1),
  ('beauty', 'Beauty', 'portfolio', 2),
  ('commercial', 'Commercial', 'portfolio', 3),
  ('lifestyle', 'Lifestyle', 'portfolio', 4),
  ('runway', 'Runway', 'portfolio', 5),
  ('twin', 'Twin portfolio', 'portfolio', 6),
  ('brands', 'Brands', 'work', 1),
  ('shows', 'Shows', 'work', 2),
  ('commercials', 'Commercials', 'work', 3),
  ('work-editorial', 'Editorial', 'work', 4);

insert into public.agencies (kind, country, name, email, sort_order) values
  ('mother', null, 'Example Model Management', 'bookings@example.com', 1),
  ('international', 'France', 'Sample Models Paris', 'paris@example.com', 2),
  ('international', 'United Kingdom', 'Sample Models London', 'london@example.com', 3);

insert into public.projects (section, slug, category, title, subtitle, credits, sort_order) values
  ('portfolio', 'test-editorial-shoot', 'editorial', 'Test Editorial', 'Magazine story',
   '[{"role":"Photographer","name":"Photographer name"},{"role":"Stylist","name":"Stylist name"},{"role":"MUAH","name":"MUAH name"}]', 1),
  ('portfolio', 'test-beauty-shoot', 'beauty', 'Test Beauty', 'Skincare campaign',
   '[{"role":"Photographer","name":"Photographer name"},{"role":"MUAH","name":"MUAH name"}]', 2),
  ('portfolio', 'test-lifestyle-shoot', 'lifestyle', 'Test Lifestyle', 'Summer lookbook',
   '[{"role":"Photographer","name":"Photographer name"}]', 3);

insert into public.projects (section, slug, category, title, subtitle, designers, description, hero_label, hero_note, sort_order) values
  ('work', 'test-fashion-show', 'shows', 'Test Fashion Show', 'Fashion Week',
   'Designer name', 'Placeholder description of the show. Replace this in the admin.',
   'Show report', 'Short note about the show', 1),
  ('work', 'test-brand-campaign', 'brands', 'Test Brand Campaign', 'Spring campaign',
   'Brand name', 'Placeholder description of the campaign. Replace this in the admin.',
   'Campaign', 'Short note about the campaign', 2);
