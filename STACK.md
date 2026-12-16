# STACK.md — Munajat

## Runtime and framework

- Node.js `>=20.9.0` (current development runtime: Node 24)
- Next.js `16.5.0` — App Router, Server Components first, no `src` directory
- React `19.3.1` / React DOM `19.3.1`
- TypeScript `5.9.3` in strict mode

## Styling and UI

- Tailwind CSS `4.3.5`
- `@tailwindcss/postcss` `4.3.5`
- CSS-first Tailwind v4 configuration in `app/globals.css`
- No `tailwind.config.ts` by default
- Lucide React `1.86.0`
- Project-owned custom Select component: `components/ui/select.tsx`
- Reusable masonry-style dua listing component: `components/duas/dua-masonry-grid.tsx`
- Static verified editorial content for `/dua-barriers`: `lib/data/dua-barriers.ts` with reusable barrier/evidence presentation components
- Custom global scrollbar styling in `app/globals.css`
- Arabic fonts through `next/font/google`: Cairo, Amiri, Noto Naskh Arabic
- Brand: Munajat/مناجاة Arabic-meem monogram in `components/layout/brand-mark.tsx`, `app/icon.svg`, `app/apple-icon.png`, and `public/brand/`

## Data layer

- PostgreSQL, initially hosted on Neon
- postgres.js driver `3.4.10`
- Drizzle ORM `0.45.4`
- Drizzle Kit `0.31.11`
- Migration output: `drizzle/`
- Schema: `server/db/schema.ts`
- Server-only query modules: `server/queries/`
- `pg_trgm` extension and trigram index for Arabic/fuzzy text search support
- PostgreSQL enum `verification_status` plus hadith grading/editorial-note fields on `duas`
- Local imported-content fallback in `lib/data/local-content.ts` when `DATABASE_URL` is absent; it mirrors the same curated editorial metadata used by database queries
- Azkar use a deliberate static-first independent model rather than PostgreSQL: the pinned `1_athkar.json` snapshot is normalized in `lib/import/azkar.ts`, high-level grouping is explicit in `lib/import/azkar-curation.ts`, and routes are prerendered through `generateStaticParams`

## Admin authentication and management

- Admin users are stored in the PostgreSQL `admins` table with scrypt password hashes, admin/editor roles, active state, failed-login tracking, temporary lockout, and audit timestamps.
- Admin sessions are revocable database rows in `admin_sessions`; browsers receive only a random 256-bit HttpOnly session token while the database stores a SHA-256 peppered token hash using `SESSION_SECRET`.
- Session cookies use `httpOnly`, `sameSite=lax`, `path=/`, a seven-day expiry, and `secure` in production.
- `proxy.ts` performs only optimistic missing-cookie redirects for `/admin`; real authentication and authorization are rechecked in server-rendered admin pages and every protected server action.
- `/admin` includes statistics plus CRUD screens for duas, categories, and occasions. Dua mutations update taxonomy relationships transactionally and enforce editorial publication rules before saving. `/admin/account` allows authenticated password rotation, rejects email-identical passwords, and revokes other sessions while preserving the current one.
- Destructive admin actions require an explicit confirmation control; taxonomy deletion is blocked while linked duas exist.
- Baseline response hardening is configured in `next.config.ts`: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and a restrictive permissions policy that still permits self-initiated geolocation for prayer times.

## Content import and editorial curation

- Source data snapshot: `data/open-azkar/`
- Repo-controlled editorial decision layer: `lib/import/editorial-curation.ts`
- Import/cleaning/validation module: `lib/import/open-azkar.ts`
- Validation command: `npm run content:validate` covers both the dua editorial pipeline and the structural azkar dataset/service-worker route coverage
- Live database verification command: `npm run db:verify-content`
- Seed/upsert script: `server/db/seed.ts`
- Verification metadata stored in PostgreSQL: `verification_status`, `hadith_grade`, `grading_authority`, and `editorial_notes`
- Publication policy: only `verified` entries and explicitly labeled `derived` entries are public; `weak`, `unestablished`, `not_dua`, and `duplicate` entries remain unpublished audit records
- Dua/azkar separation is explicit: `azkarRelocationTargets` maps relocated source rows to canonical `athkar#...` entries, relocated rows stay unpublished as `duplicate` audit records, and validation rejects published normalized exact/contained textual overlap with the independent azkar dataset
- Current curated shape: 106 entries, 55 published, 51 unpublished, 28 azkar relocations, 12 categories, 7 occasions
- Upstream license: CC0 1.0; periodic qualified editorial review remains appropriate even though the first script-enforced curation pass is complete

## Browser-side image generation

- html-to-image `1.11.13`
- Final PNG rendering happens fully in the browser
- Supported dimensions: 1080×1080, 1080×1350, 1080×1920
- Background modes: predefined WebP images, user-uploaded device images, solid colors, and user-configured two-color gradients
- 12 predefined themes and 12 curated gradient presets are presented in horizontally scrollable pickers so expanded choices do not lengthen the editor vertically
- Background assets are local static files under `public/backgrounds/`
- sharp `0.35.6` is a development-only asset generation dependency
- Background generation script: `scripts/generate-backgrounds.ts`
- No backend image processing is planned for version 1

## Islamic calendar and occasion timing

- No external Hijri dependency is currently required; the implementation uses the runtime `Intl` Islamic calendar support, preferring `islamic-umalqura` and falling back to `islamic` when necessary.
- `lib/islamic-calendar.ts` contains shared formatting/parsing utilities; `components/layout/hijri-date.tsx` renders the footer date after hydration through `useSyncExternalStore` so server/client HTML does not mismatch.
- `lib/occasion-timing.ts` maps known occasion slugs to Hijri recurrence rules, calculates the current/next occurrence in UTC, and labels results as approximate because actual moon-sighting practice can differ.
- Friday is treated as a weekly recurrence rather than a fixed Hijri date; Laylat al-Qadr is presented as a search within the last ten nights rather than a falsely certain single date.
- Admin-entered `start_date`/`end_date` values are explicit Gregorian manual overrides. When both are blank, known built-in occasions use automatic Hijri calculation; custom occasions without a rule simply show no automatic timing.

## PWA and prayer times

- Web manifest: `app/manifest.ts`; standard/maskable icons under `public/brand/`, plus app shortcuts for duas/azkar/favorites/image creation
- Production service worker: `public/sw.js`; separated versioned caches for static assets, documents/RSC payloads, and data/API responses
- Offline snapshot: `/api/offline-content` returns all published duas/categories/occasions and is cached for the searchable `/offline` fallback page
- Cache behavior: network-first for dynamic documents/RSC/API data, cache-first for immutable `_next/static`, brand, and background assets; bounded cache sizes avoid unlimited device storage growth
- Service-worker installation is small and time-bounded (`/offline`, the offline snapshot, bootstrap icons/assets, and runtime assets). After activation, bounded background warm-up stores core routes, all 13 static azkar group routes, discovery taxonomy pages, visible internal links, offline data, image backgrounds, and Next.js runtime chunks
- Network and Cache API operations are time-bounded, and cache writes are detached from the response path so slow database/API/storage work cannot trap installation, block rendering, or indefinitely delay service-worker update activation
- Offline scope is deliberate: the `/offline` snapshot contains the complete published dua texts and taxonomies, while azkar are available through their explicitly prefetched static routes. Individual dua detail-route shells are stored progressively rather than forcing every detail page onto the device during installation
- Installed-app UX includes offline status messaging and a user-controlled «تحديث الآن» service-worker activation flow rather than unexpected reloads; update checks run on registration/navigation, when the app becomes visible/online again, and every 30 minutes while open
- Prayer times card: Aladhan API, Cairo/Egypt default, optional browser geolocation, localStorage offline cache

## Client-side visitor state

- Favorites use `localStorage` only; no account or server storage
- Azkar repetition progress uses `localStorage` only, keyed by stable upstream athkar IDs. Counts are restored after reloads and reset when a new local day begins so daily wards do not show stale progress
- Sharing uses the Web Share API when available and copy/download fallback behavior otherwise
- Clipboard copying uses client components only
- Image branding uses the current browser origin rather than a hard-coded production domain

## Validation and tooling

- Oxlint `1.96.0` through typed `oxlint.config.mts`, using native ESLint-core, TypeScript, React/React Compiler, Next.js, import, and JSX accessibility rules
- `npm run lint` denies warnings and reports unused disable directives; `npm run lint:fix` applies safe autofixes
- tsx `4.23.15` for content validation, seed execution, and asset generation
- npm exact dependency versions through `.npmrc` (`save-exact=true`)

## Environment variables

Required by the product plan:

```env
DATABASE_URL=
SESSION_SECRET=
```

Additional deployment/SEO variable:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Never commit `.env` or `.env.local` files. Admin users are stored in the database `admins` table rather than environment variables; `npm run admin:create` creates/updates them using scrypt password hashes.

## Architectural constraints

- Server Components by default.
- Client Components only for real interactivity such as navigation, clipboard copying, favorites, sharing, and the image editor.
- Database access stays inside `server/` and must never be imported from client components.
- Admin mutations are server actions, but they are treated as public POST endpoints: every action independently verifies the database-backed session before validating or mutating content.
- Public dua queries may use the local content fallback only when no database connection string exists; once `DATABASE_URL` is configured, dua content comes from PostgreSQL. Azkar are intentionally static-first and do not require a database connection.
- Use standard PostgreSQL features so the project can later move from Neon to a self-hosted VPS.
- Islamic occasion dates must remain rule-based or manually configurable; do not replace the Umm al-Qura calculation layer with hard-coded Gregorian dates. Any date presentation must disclose that moon-sighting differences can affect practical observance.
