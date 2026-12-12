# Munajat

Munajat is an Arabic-first Islamic dua platform for browsing duas by topic and occasion, searching them, saving them locally as favorites, reading carefully sourced guidance about dua acceptance, and turning duas into shareable PNG images.

The app uses PostgreSQL/Neon when `DATABASE_URL` is configured and falls back to a validated local open-azkar snapshot when it is not. The database schema, migration path, seed pipeline, and database-backed admin-user foundation are implemented. The admin area itself is still a planning placeholder and is not a functional authenticated CRUD dashboard yet.

## Features

- Clean Munajat brand identity with an Arabic-meem monogram, favicon, Apple icon, and reusable brand assets.
- Calm Arabic RTL home page with:
  - a random featured dua on every visit,
  - a floating prayer-times card powered by the Aladhan API,
  - local caching for prayer times,
  - six featured categories.
- Progressive Web App support:
  - installable Arabic RTL manifest with app shortcuts and maskable Android icons,
  - production-only service worker with separated versioned static/page/data caches,
  - bounded cache sizes to avoid unlimited device storage growth,
  - network-first dynamic pages and API data with timeout fallback behavior,
  - cache-first immutable Next.js, brand, and image-background assets,
  - an offline content snapshot containing the published duas and taxonomies,
  - a searchable offline library fallback at `/offline`,
  - background prefetching for core routes, discovery pages, runtime assets, and visible internal links,
  - offline status and user-controlled update-ready messages designed for installed mobile use.
- `/duas` with search, filters, and pagination.
- Dua details pages with copy, share, favorite, image-generation links, and similar duas.
- Category and occasion pages with responsive masonry layouts.
- `/dua-barriers`, a carefully sourced Arabic guide to nine barriers to dua acceptance with Quran/Sunnah references and practical reflections.
- `/favorites` using browser `localStorage` only; no accounts are required.
- Image generator at `/create` with:
  - custom Arabic text or a selected dua,
  - predefined WebP backgrounds,
  - user-uploaded device images,
  - solid colors,
  - custom two-color gradients,
  - `1080×1080`, `1080×1350`, and `1080×1920` sizes,
  - Amiri, Noto Naskh Arabic, and Cairo fonts,
  - text size, color, and alignment controls,
  - optional current-page-link branding,
  - PNG download and Web Share API support.
- Custom accessible Select component used instead of native selects.
- Custom scrollbar, readable navigation states, and consistent pointer behavior.
- Dynamic sitemap generated from current content.
- 102 imported and validated content entries from open-azkar.

## Current implementation status

Implemented and verified locally:

- Public dua browsing, searching, filtering, pagination, category/occasion discovery, favorites, dua details, editorial barrier guidance, and image generation.
- Live PostgreSQL/Neon migrations and idempotent open-azkar seeding.
- Database-backed admin user storage with scrypt password hashing and the interactive `npm run admin:create` command.
- Production PWA installation, offline snapshot/library, background caching, offline fallback behavior, and controlled update activation.

Still pending before a full production release:

- Editorial verification of every dua text, source, grading note, and taxonomy assignment.
- Occasion-to-dua relationship curation and Hijri/date handling where appropriate.
- Secure admin authentication, protected dashboard, statistics, and CRUD screens.
- Production hosting, final domain, and production environment configuration.

## PWA update behavior

Installed users do not need to reinstall the app after a normal deployment. When the device is online, the service worker checks for updates, downloads changed assets/data in the background, and dynamic pages use network-first refresh. If the service worker itself changes, the app shows a small «تحديث الآن» prompt; tapping it activates the new version immediately. If the user ignores it, the update normally activates after the installed app is fully closed and opened again. Offline users receive updates only after connectivity returns.

The offline library contains the complete published dua texts and taxonomies, so the content itself remains searchable and readable offline. Full detail-route shells are saved progressively when visited or when prefetched from visible listing links; a detail URL that has not been prepared yet falls back to `/offline` rather than failing with a browser error page.

## Tech stack

- Next.js App Router without a `src` directory
- React
- Strict TypeScript
- Tailwind CSS v4 using the CSS-first configuration
- PostgreSQL / Neon
- Drizzle ORM and Drizzle Kit migrations
- Oxlint for fast native linting
- Lucide React
- html-to-image
- sharp for local asset generation only

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open:

```text
http://localhost:3000
```

On Windows, copy `.env.example` manually if `cp` is unavailable in your terminal.

## Database setup

The app uses PostgreSQL/Neon whenever `DATABASE_URL` is present. Without it, development can still run through the validated local imported-content fallback. Production should use a real PostgreSQL or Neon database.

1. Create a Neon project or use a local PostgreSQL database.
2. Add the connection string as `DATABASE_URL` in `.env.local`.
3. Run migrations:

```bash
npm run db:migrate
```

4. Seed or update the imported content:

```bash
npm run db:seed
```

Seeding is idempotent through stable `externalId` values. Re-running it updates imported duas and rebuilds their relationships instead of duplicating them.

The seed does not create an admin account. Admin users are stored in the `admins` database table with bcrypt-independent scrypt password hashes, roles, active state, and audit timestamps. Create or update one interactively with:

```bash
npm run admin:create
```

Secure authentication and admin CRUD still must be implemented before the dashboard is considered functional.

## Imported content source

Source: [ModatherAli/open-azkar](https://github.com/ModatherAli/open-azkar), licensed under CC0 1.0.

Currently used files:

- `2_quraan_ad3yah.json`
- `3_sunnah_ad3yah.json`
- `4_ruqiya.json`

Daily adhkar and Asma ul-Husna files are not imported yet because they need separate content modeling and editorial review. More details are documented in `data/open-azkar/README.md`.

Automated cleaning removes zero-width characters, tatweel, and excess whitespace while generating stable slugs, IDs, and initial topic assignments. This does not replace the required Islamic/editorial verification of every text and source before production publication.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production build |
| `npm run lint` | Run Oxlint with warnings treated as failures |
| `npm run lint:fix` | Apply safe Oxlint autofixes |
| `npm run typecheck` | Run TypeScript validation |
| `npm run content:validate` | Validate imported content |
| `npm run assets:generate` | Regenerate WebP backgrounds with sharp |
| `npm run db:generate` | Generate a Drizzle migration from the schema |
| `npm run db:migrate` | Apply database migrations |
| `npm run db:seed` | Import or update open-azkar content |
| `npm run admin:create` | Create or update a database-backed admin user with a securely hashed password |
| `npm run db:studio` | Open Drizzle Studio |

## Project structure

```text
app/                  App Router pages, metadata files, error states, API routes, and PWA manifest
app/offline/          Offline fallback page
app/api/              Offline-content API snapshot
components/           Reusable UI, layout, dua, image-editor, home, offline, and PWA components
data/open-azkar/      Documented source JSON snapshot from open-azkar
lib/import/           open-azkar cleaning, classification, and validation logic
lib/data/             Taxonomy, editorial content, backgrounds, and local fallback content
server/auth/          Password hashing and future authentication utilities
server/db/            Database connection, schema, and seed logic
server/queries/       Server-only query modules
drizzle/              SQL migrations and Drizzle snapshots
public/backgrounds/   Generated WebP image-generator backgrounds
public/brand/         Munajat SVG/PNG standard and maskable brand assets
public/sw.js          Production service worker
scripts/              Content validation, admin-user, and asset-generation scripts
```

## Tailwind CSS v4 note

This project uses Tailwind v4, so there is intentionally no default `tailwind.config.ts`. Configuration lives in `app/globals.css` through:

- `@import "tailwindcss";`
- `@theme` tokens for colors, fonts, shadows, and radii
- `@tailwindcss/postcss` in `postcss.config.mjs`

Do not add legacy Tailwind configuration unless there is a clear need.

## Production deployment checklist

1. Set `DATABASE_URL`, a strong `SESSION_SECRET`, and `NEXT_PUBLIC_SITE_URL` in the hosting environment.
2. Run `npm run db:migrate` and `npm run db:seed` against the production database.
3. Create the first admin user with `npm run admin:create` when admin authentication is implemented.
4. Deploy with `npm run build` and `npm run start`, or use a Next.js-compatible platform such as Vercel.
5. Update `NEXT_PUBLIC_SITE_URL` to the final public domain so SEO, sitemap, and Open Graph URLs are correct.

## Security and editorial notes

- Never commit `.env`, `.env.local`, tokens, passwords, or connection strings.
- A real Neon database can be connected through local or hosting environment variables; never print or commit the connection string.
- `/admin` is not a secure or complete management system yet; do not expose it as a production management workflow until authentication and authorization are implemented.
- The service worker is registered only in production builds, so normal development does not serve stale cached application shells.
- `npm audit` may report moderate development-only transitive issues in the old drizzle-kit/esbuild dependency chain. Do not run `npm audit fix --force` because npm currently proposes a breaking drizzle-kit downgrade.
