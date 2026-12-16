# Munajat

Munajat is an Arabic-first Islamic dua and adhkar platform for browsing carefully curated duas by topic and occasion, following daily azkar with repetition tracking, saving duas locally as favorites, reading sourced guidance about dua acceptance, and turning duas into shareable PNG images.

The production deployment is currently available at `http://monaja.vercel.app/`. The app uses PostgreSQL/Neon when `DATABASE_URL` is configured and falls back to the same validated curated local content when it is not. The database schema, migration path, editorial seed pipeline, secure database-backed admin authentication, protected dashboard, and CRUD management screens are implemented.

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
  - background prefetching for core routes, all azkar section pages, discovery pages, runtime assets, and visible internal links,
  - offline status and user-controlled update-ready messages designed for installed mobile use.
- `/azkar` with 290 athkar organized from 133 source sections into 13 clean groups, including morning, evening, sleep, prayer, travel, food, protection, and tasbih. Each group has collapsible sections, Arabic search, repetition-aware cards, accessible counters, overall/section progress, undo/reset controls, and device-local progress that resets with a new day.
- `/duas` with search, filters, and pagination.
- Dua details pages with copy, share, favorite, image-generation links, and similar duas.
- Category and occasion pages with responsive masonry layouts.
- A hydration-safe Hijri date in the footer, plus dynamic Umm al-Qura-based occasion timing with admin-configurable Gregorian overrides.
- `/dua-barriers`, a carefully sourced Arabic guide to nine barriers to dua acceptance with Quran/Sunnah references and practical reflections.
- `/favorites` using browser `localStorage` only; no accounts are required.
- Image generator at `/create` with:
  - custom Arabic text or a selected dua,
  - 12 predefined WebP backgrounds in a horizontally scrollable picker,
  - user-uploaded device images,
  - solid colors,
  - 12 curated gradient presets plus custom two-color gradients in a horizontally scrollable picker,
  - `1080×1080`, `1080×1350`, and `1080×1920` sizes,
  - Amiri, Noto Naskh Arabic, and Cairo fonts,
  - text size, color, and alignment controls,
  - optional current-page-link branding,
  - PNG download and Web Share API support.
- Custom accessible Select component used instead of native selects.
- Custom scrollbar, readable navigation states, and consistent pointer behavior.
- Dynamic sitemap generated from current published content.
- Dua detail pages pair the detailed source/reference with a compact reviewed-source check icon, editorial notes, occasions, and repetition guidance where applicable; full verification metadata remains available through the database and offline-content API.
- 106 reviewed content entries in the import pipeline: 55 independent duas are published, while 51 weak, unestablished, duplicate, azkar-relocated, or non-independent-dua texts are retained internally but hidden from public library surfaces.
- Expanded taxonomy of 12 categories and 7 occasions with conservative, explicit occasion assignments.
- Protected `/admin` dashboard with database-backed sessions, content statistics, editorial publication safeguards, CRUD for duas/categories/occasions, and an account-security screen for password rotation.

## Current implementation status

Implemented and verified:

- Public dua browsing, searching, filtering, pagination, category/occasion discovery, favorites, dua details, editorial barrier guidance, and image generation.
- Static-first azkar browsing and tracking across `/azkar` and 13 prerendered section routes.
- Script-driven editorial curation, validation, migration, seeding, and database verification against Neon.
- Verification-aware public detail pages and offline content surfaces.
- Database-backed admin user storage with scrypt password hashing and the interactive `npm run admin:create` command.
- Secure admin login/logout, revocable database-backed sessions, account lockout after repeated failures, optimistic `/admin` proxy redirects, server-side authorization checks in every protected page/action, dashboard statistics, CRUD management screens, and password rotation that revokes other sessions.
- Production PWA installation, offline snapshot/library, background caching, offline fallback behavior, and controlled update activation.
- Client-local Hijri footer rendering and calculated Islamic occasion timing using the runtime Islamic calendar, with manual date overrides available to admins.
- Production deployment on Vercel.

Still pending:

- Ongoing scholarly/editorial review as references are re-checked or improved over time.
- Optional slug redirect/compatibility strategy if future curation changes existing public slugs.


## Editorial curation and publication policy

The upstream JSON files remain an unmodified source snapshot. Editorial decisions live separately in `lib/import/editorial-curation.ts`, so source data, reviewed metadata, and exclusions can be audited and updated without hand-editing database rows.

Every imported entry receives one of these statuses:

- `verified` — the published text is Quran or a Sunnah/ruqyah text with a researched source and grading path.
- `derived` — the wording is transparently derived from an authentic instruction rather than presented as a verbatim prophetic formula; these entries carry explicit editorial notes.
- `weak` — retained for audit history but not published.
- `unestablished` — no reliable established source was found; not published.
- `not_dua` — Quranic narrative/imperative fragments that are not independent supplications; not published.
- `duplicate` — duplicate or composite overlap retained for traceability; not published.
- `unverified` — invalid for the curated pipeline and rejected by validation.

Only `verified` and clearly labeled `derived` entries are published. Weak, unestablished, non-dua, and duplicate entries remain in the database/import audit trail but are excluded from public lists, details, sitemap data, and the offline snapshot.

The dua and azkar libraries are deliberately separated. `azkarRelocationTargets` in `lib/import/editorial-curation.ts` records every audited dua-source entry whose text is already represented in the independent Azkar library. Those rows remain unpublished `duplicate` audit records with references to their canonical `athkar#...` entries. Validation also rejects any newly published dua whose normalized text exactly duplicates or is fully contained in an azkar entry. Independent general duas may remain in `/duas` when they are not textually represented in `/azkar`, even if they share a theme or a few common phrases.

Current curated totals:

- 106 total entries: 40 Quran, 64 Sunnah, 2 general.
- 55 published entries: 51 verified plus 4 transparently derived.
- 51 unpublished entries, including 28 explicit azkar relocations.
- 12 categories, 7 occasions, 247 category relations, and 5 conservative published occasion relations.

Validation enforces the policy in `npm run content:validate`; `npm run db:verify-content` checks the live database for missing imported rows, incomplete metadata, or incorrectly published weak/unverified content.

## PWA update behavior

Installed users do not need to reinstall the app after a normal deployment. When the device is online, the service worker checks for updates on launch/navigation and periodically while the app is open and visible, downloads changed assets/data in the background, and dynamic pages use network-first refresh. If the service worker itself changes, the app shows a small «تحديث الآن» prompt; tapping it activates the new version immediately. If the user ignores it, the update normally activates after the installed app is fully closed and opened again. Offline users receive updates only after connectivity returns.

Service-worker installation is deliberately small and time-bounded. Larger offline warm-up work happens afterward in bounded background batches, and cache writes do not block network responses or update activation. This keeps normal updates responsive even when a database-backed route or device storage is temporarily slow.

The offline library contains the complete published dua texts and taxonomies, so the content itself remains searchable and readable offline. The azkar landing page and all 13 azkar section routes are explicit service-worker prefetch targets because their content is static-first. Full dua detail-route shells are saved progressively when visited or when prefetched from visible listing links; a detail URL that has not been prepared yet falls back to `/offline` rather than failing with a browser error page.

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

Seeding is idempotent through stable `externalId` values. Re-running it updates imported duas, editorial metadata, taxonomy metadata, and category/occasion relationships instead of duplicating them. After seeding, verify the database state with:

```bash
npm run db:verify-content
```

The verifier checks imported-row coverage, required publication metadata, invalid weak/unverified publication, and per-occasion published counts.

The seed does not create an admin account. Admin users are stored in the `admins` database table with bcrypt-independent scrypt password hashes, roles, active state, and audit timestamps. Create or update one interactively with:

```bash
npm run admin:create
```

The same command is used to create the first administrator or rotate an administrator password. Authentication uses revocable database-backed sessions rather than environment variables or static credentials.

## Imported content source

Source: [ModatherAli/open-azkar](https://github.com/ModatherAli/open-azkar), licensed under CC0 1.0.

Currently used files:

- `1_athkar.json` — used by the independent azkar model.
- `2_quraan_ad3yah.json`
- `3_sunnah_ad3yah.json`
- `4_ruqiya.json`

The Asma ul-Husna file is not imported yet because it needs separate content modeling and editorial review. More details are documented in `data/open-azkar/README.md`.

Automated cleaning removes zero-width characters, tatweel, and excess whitespace while generating stable slugs and IDs. The dua curation layer then supplies source references, grades, grading authorities, publication status, explanatory notes, categories, occasions, repetition counts, and a small number of explicitly curated additions. Azkar are deliberately not mixed into the dua tables: `lib/import/azkar.ts` validates the pinned athkar snapshot structurally, while `lib/import/azkar-curation.ts` assigns every source section explicitly to one of the public groups. Editorial curation is reproducible and script-enforced, but it should still be periodically reviewed by a qualified scholarly editor.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production build |
| `npm run lint` | Run Oxlint with warnings treated as failures |
| `npm run lint:fix` | Apply safe Oxlint autofixes |
| `npm run typecheck` | Run TypeScript validation |
| `npm run content:validate` | Validate imported duas, azkar structure, and service-worker azkar route coverage |
| `npm run assets:generate` | Regenerate WebP backgrounds with sharp |
| `npm run db:generate` | Generate a Drizzle migration from the schema |
| `npm run db:migrate` | Apply database migrations |
| `npm run db:seed` | Import or update curated open-azkar content |
| `npm run db:verify-content` | Verify live database content coverage, metadata, and publication policy |
| `npm run admin:create` | Create or update a database-backed admin user with a securely hashed password |
| `npm run db:studio` | Open Drizzle Studio |

## Project structure

```text
app/                  App Router pages, metadata files, error states, API routes, and PWA manifest
app/offline/          Offline fallback page
app/azkar/            Azkar landing and prerendered group pages
app/api/              Offline-content API snapshot
components/           Reusable UI, layout, dua, azkar, image-editor, home, offline, and PWA components
data/open-azkar/      Documented source JSON snapshot from open-azkar
lib/import/           open-azkar cleaning, editorial curation, classification, and validation logic
lib/data/             Taxonomy, editorial content, backgrounds, and local fallback content
server/auth/          Password hashing, database sessions, login/logout actions, and authorization guards
server/actions/       Protected server actions for admin content mutations
server/db/            Database connection, schema, and seed logic
server/queries/       Server-only public and admin query modules
drizzle/              SQL migrations and Drizzle snapshots
public/backgrounds/   Generated WebP image-generator backgrounds
public/brand/         Munajat SVG/PNG standard and maskable brand assets
public/sw.js          Production service worker
scripts/              Content/database validation, admin-user, and asset-generation scripts
```

## Tailwind CSS v4 note

This project uses Tailwind v4, so there is intentionally no default `tailwind.config.ts`. Configuration lives in `app/globals.css` through:

- `@import "tailwindcss";`
- `@theme` tokens for colors, fonts, shadows, and radii
- `@tailwindcss/postcss` in `postcss.config.mjs`

Do not add legacy Tailwind configuration unless there is a clear need.

## Production deployment checklist

1. Set `DATABASE_URL`, a strong `SESSION_SECRET`, and `NEXT_PUBLIC_SITE_URL` in the hosting environment.
2. Run `npm run db:migrate`, `npm run db:seed`, and `npm run db:verify-content` against the production database.
3. Create the first admin user with `npm run admin:create`; the command can run locally while targeting the production Neon database through `DATABASE_URL`.
4. Deploy with `npm run build` and `npm run start`, or use a Next.js-compatible platform such as Vercel.
5. Update `NEXT_PUBLIC_SITE_URL` to the final public domain so SEO, sitemap, and Open Graph URLs are correct.

## Security and editorial notes

- Never commit `.env`, `.env.local`, tokens, passwords, or connection strings.
- A real Neon database can be connected through local or hosting environment variables; never print or commit the connection string.
- `/admin` is protected by an optimistic proxy cookie check, server-side session verification, and authorization checks inside every mutation. The proxy is only a fast redirect layer, not the security boundary.
- Admin mutations enforce the publication policy: weak, unestablished, duplicate, non-dua, or unverified records cannot be published, and published Sunnah entries require source, grade, and grading authority metadata.
- Records with an `external_id` belong to the reproducible editorial import pipeline. Admin edits affect the live database immediately, but re-running the seed can overwrite imported rows unless the repo-controlled curation layer is updated too.
- The service worker is registered only in production builds, so normal development does not serve stale cached application shells.
- `npm audit` may report moderate development-only transitive issues in the old drizzle-kit/esbuild dependency chain. Do not run `npm audit fix --force` because npm currently proposes a breaking drizzle-kit downgrade.
