# NAYOME KAIA

Portfolio website of model Nayome Kaia: a full-screen home video, digitals with measurements, a filterable portfolio and work overview with detail pages, and a contact page. All content is managed in an admin portal at `/admin`.

## Stack

- [SvelteKit 3](https://svelte.dev/docs/kit) with Svelte 5 runes, hosted on Netlify
- [Supabase](https://supabase.com): database, storage (bucket `media`) and login for the admin
- Plain CSS with design tokens in `static/stylesheet.css`, scoped styles per component

## Getting started

```bash
npm install
npm run dev
```

Create a `.env` in the project root (it is ignored by git):

```
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_KEY=<publishable key>
PUBLIC_SUPABASE_URL=https://<project>.supabase.co
PUBLIC_SUPABASE_KEY=<publishable key>
```

Use the **publishable** key only, never the secret/service role key. The website reads with it; writing is only allowed for signed-in admins through Row Level Security.

### Database

Run these once in Supabase → SQL Editor:

1. `supabase/schema.sql`: tables, read-only access for the website, the `media` bucket and starting content
2. `supabase/admin.sql`: the `admins` table and the rules that let admins write and upload

Then create a user under Authentication → Users and add its email to the `admins` table.

## Scripts

| Command          | What it does                       |
| ---------------- | ---------------------------------- |
| `npm run dev`    | Start the dev server               |
| `npm run build`  | Build for production               |
| `npm run format` | Format all code with Prettier      |
| `npm run lint`   | Check the formatting with Prettier |

## Project structure

```
src/
  lib/
    atoms/       smallest components (SeeMore, BackLink)
    molecules/   groups of atoms (AutoVideo, FilterNav, ProjectCard, WorkProject)
    organisms/   page sections (Header, PageTop, ProjectGrid, WorkHero, …)
    admin/       the admin portal: its own atoms, molecules and organisms, upload and form helpers
    actions/     Svelte actions (reveal: fade-in on scroll)
    server/      server-only code (Supabase client, admin helpers)
    utils/       small shared functions (photo rhythm, video links, storage paths)
  routes/        pages: data comes from +page.server.js, +page.svelte only places components
static/          stylesheet.css, fonts, robots.txt
supabase/        database schema and admin rules
```

## Conventions

This project follows the [FDND conventions](https://docs.fdnd.nl/conventies.html):

- Atomic Design for components; `+page.svelte` contains only components, data is fetched and prepared in `+page.server.js`
- Tabs, single quotes, no semicolons (Prettier: `npm run format`)
- kebab-case for CSS classes and custom properties, camelCase in JavaScript, names written out in full
- Colours in HSL as custom properties
- Progressive enhancement: pages, filters and admin forms (including uploads and deleting) work without JavaScript; JavaScript adds autoplay control, sound, fade-ins and faster uploads
- Branches `feature/…`, `fix/…`, commits in [Conventional Commits](https://www.conventionalcommits.org/) (`feat: add contact page`)
