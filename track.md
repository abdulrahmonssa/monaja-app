# track.md — Munajat

## Current state

Phase 1 is complete, and the public content/import plus browser image-generation scope requested after it is now implemented and verified locally.

Completed:

- Product brand updated to «مناجاة» / Munajat with a clean Arabic-meem monogram used in navigation, footer, favicon, Apple touch icon, and reusable SVG/PNG brand assets.
- Next.js App Router project initialized without a `src` directory.
- TypeScript strict mode configured.
- Tailwind CSS v4 configured using the modern CSS-first approach in `app/globals.css`; there is intentionally no `tailwind.config.ts`.
- Arabic RTL layout, fonts, responsive navigation, footer, cards, badges, buttons, loading/error/not-found states, and SEO files created.
- Public routes implemented for:
  - `/`
  - `/duas`
  - `/duas/[id]`
  - `/categories`
  - `/categories/[slug]`
  - `/occasions`
  - `/occasions/[slug]`
  - `/dua-barriers`
  - `/favorites`
  - `/create`
- `/admin` still exists but is explicitly a non-functional planning page pending secure authentication and server-side CRUD.
- open-azkar source snapshot copied into `data/open-azkar/` with source/license documentation.
- Import/cleaning pipeline implemented in `lib/import/open-azkar.ts`.
- 102 entries validate successfully: 40 Quran, 55 Sunnah, 7 general.
- Content cleaning removes zero-width characters, tatweel, and excess whitespace; matching normalization strips diacritics and normalizes common Arabic letter variants.
- Stable `externalId` and slug values are generated for idempotent database seeding.
- Drizzle schema includes `slug`, `externalId`, `repeatCount`, relationships, indexes, and a `pg_trgm` text-search index.
- Seed script upserts imported duas by `externalId` and rebuilds category/occasion relationships.
- Public pages use server-side queries. If `DATABASE_URL` is absent, they use the validated local imported content as a development fallback; if it exists, queries use PostgreSQL.
- Search, filters, pagination, empty states, dynamic metadata, dynamic sitemap, and similar-dua behavior are implemented.
- Multi-dua listings render in a responsive masonry-style CSS-columns layout through `components/duas/dua-masonry-grid.tsx`; single featured/detail cards remain normal single-card presentations. Cards no longer repeat source/metadata text that belongs to the details page.
- Home hero uses a clean editorial layout with human Arabic copy and two actions; on large screens it sits beside a simple bordered Quran-dua quote, while smaller screens stack the content without decorative preview cards, floating chips, feature pills, layered shapes, or heavy visual effects. The home featured-dua section chooses a random published dua on every dynamic request, spans the section content width, and relies on the details action already inside the card. Home categories are limited to six cards while `/categories` shows the full taxonomy.
- Copy, Web Share/copy fallback, localStorage favorites, and `/favorites` are implemented.
- Actual WebP backgrounds exist for beige, green, lavender, and ramadan themes in all required dimensions.
- `/create` supports predefined images, solid-color backgrounds, and user-configured two-color gradients with angle control and presets.
- `/create` is functional: custom/initial dua text, background mode/selection, dimensions, Arabic font selection, font size, color, alignment, browser-link branding toggle, live preview, PNG download, and image share/download fallback.
- Download/share actions are placed directly below the preview, and the branding text uses the current browser origin instead of a hard-coded domain.
- Native HTML selects were replaced by the reusable accessible custom component `components/ui/select.tsx` across `/duas` and `/create`.
- Global custom scrollbar styling, pointer cursor behavior, and readable active-navigation hover states are implemented.
- Image export renders at exact target dimensions in the browser without sending text to external services.
- `/dua-barriers` is a static Arabic editorial page covering nine conservatively framed dua-acceptance barriers with Quran/Sunnah evidence, exact references, grading notes where needed, practical correction guidance, anchor navigation, and a reassurance section against despair. It intentionally omits weak narrations and does not treat sins as automatic permanent rejection.
- `README.md`, `STACK.md`, `data/open-azkar/README.md`, and `public/backgrounds/README.md` updated.
- Linting migrated from ESLint to Oxlint `1.96.0` with a typed `oxlint.config.mts`, explicit Next.js/React/React Compiler/TypeScript/import/a11y rule control, warning failure, unused-disable reporting, and a `lint:fix` command. ESLint dependencies/config were removed entirely.
- Offline-first PWA support now uses separated versioned static/page/data caches, a cached `/api/offline-content` snapshot of all published duas and taxonomies, a searchable `/offline` library, maskable Android icons, app shortcuts, core/static/runtime asset prefetching, visible-link prefetching, offline status messaging, and a user-controlled «تحديث الآن» activation flow. Detail-route shells are intentionally progressive; the full text library is available offline without downloading every detail page at install time.

Verification completed on 2026-12-10:

- `npm run content:validate` — passed, 102 imported entries.
- `npm run lint` — passed with no errors or warnings.
- `npm run typecheck` — passed.
- `npm run db:generate` — passed; no schema drift.
- `npm run build` — passed; all expected routes generated.
- `npm run assets:generate` — passed earlier; generated WebP backgrounds successfully.
- sharp metadata spot-check verified required background dimensions.
- Production smoke test returned HTTP 200 for `/`, `/duas`, search URLs, paginated duas, dua details, categories, category details, occasions, occasion details, `/favorites`, `/create`, `/create?dua=quran-dua-01`, `/admin`, `/sitemap.xml`, and `/robots.txt`.
- Browser automation verified `/create` PNG export produces a valid `1080×1080` image, including gradient-background export; sampled pixels confirmed the exported gradient differed across the canvas.
- Browser automation verified `/create` story export previously produced `1080×1920` before the final rendering refactor; the square export was re-verified after the final refactor.
- Browser automation verified `/create?dua=quran-dua-01` pre-fills the selected dua.
- Browser automation verified saving a dua favorite and seeing it on `/favorites`.
- Local fallback search for `الرقية` returned 12 results.
- Browser automation verified the custom Select opens, chooses options, submits the category filter, and produces 12 ruqyah results.
- Browser inspection verified there are zero native `select` elements on `/duas`, active navigation keeps cream text on the sage hover background, buttons compute `cursor: pointer`, and the document scrollbar computes as thin.
- Browser inspection verified `/categories/quranic` computes two masonry columns at tablet width, uses `break-inside-avoid`, no longer shows source text in cards, and `/duas/sunnah-dua-01` still shows the missing-source editorial notice on the details page.
- Browser inspection verified the reusable masonry grid on `/duas` (12 cards, two columns), `/` latest duas (3 cards, responsive masonry), `/duas/quran-dua-01` similar duas (2 cards, two columns), `/favorites` after seeding localStorage (2 cards, two columns), and `/categories/quranic` after the shared-component refactor.
- Browser/HTTP verification for the home redesign confirmed six home category cards versus eight on `/categories`, a full-content-width featured card with only the in-card details action, and eight consecutive `/` responses selecting eight different random featured duas.
- Browser inspection of the simplified hero confirmed a reduced height, no horizontal overflow at the tested width, no layered decorative preview composition, and a clean editorial quote treatment.
- Browser inspection of the polished hero copy confirmed the quote remains visible and unchanged, a semantic `h1` is present, the secondary action reads `صمّم صورة دعاء`, and there is no horizontal overflow at mobile width.
- The prayer-times hydration mismatch was fixed by making the server/client initial state identical and deferring `localStorage` cache restoration until after mount; browser inspection on the development server showed live prayer times with no hydration-error overlay.
- Oxlint migration verification passed with `npm run lint` and `npm run typecheck`; Oxlint also exposed two render-purity issues, which were fixed by moving the footer year out of render and computing the next prayer when prayer data is loaded rather than during render.

Verification completed on 2026-12-11 for prayer times/PWA:

- `npm run lint`, `npm run typecheck`, and production `npm run build` passed.
- `/`, `/manifest.webmanifest`, `/sw.js`, and brand icon assets returned HTTP 200.
- Browser verification showed live Aladhan prayer times, highlighted next prayer, active service worker registration, manifest detection, and cached `/` plus `/duas` for offline reuse.

Verification completed on 2026-12-11 for the enhanced offline/update PWA:

- `npm run lint`, `npm run typecheck`, and production `npm run build` passed; `public/sw.js` also passed a Node syntax check.
- `/api/offline-content` returned HTTP 200 with 102 duas, 8 categories, 7 occasions, and a generated timestamp.
- Browser cache inspection after activation showed the three versioned `offline-v2` caches, including dozens of pages/RSC entries, static brand/background/Next.js runtime assets, `/api/offline-content`, and the Aladhan prayer API response.
- Browser verification confirmed `/offline` renders the saved-library heading, reports 102 of 102 saved duas, and Arabic search for `الرزق` narrows the saved library correctly.
- Simulated offline browser verification confirmed cached `/duas` remains usable, the offline status message appears, and an unprepared dua detail URL falls back cleanly to `/offline`.
- Browser verification confirmed the Arabic update prompt appears for a changed service worker; pressing «تحديث الآن» activates it, removes the prompt, and leaves the app controlled with no waiting worker. First-install service-worker activation no longer triggers an unexpected reload.

Verification completed on 2026-12-11 for `/dua-barriers`:

- `npm run lint` — passed with no errors or warnings.
- `npm run typecheck` and production `npm run build` — passed; `/dua-barriers` generated as a static route.
- Production smoke test returned HTTP 200 for `/dua-barriers`, `/`, and confirmed the route exists in `/sitemap.xml`.
- Browser inspection confirmed nine barrier cards, visible Quran/Sunnah evidence references including Sahih Muslim 1015, navigation/footer discovery links, no horizontal overflow at 870px, and a clean calm visual presentation. The final reassurance section was rechecked after replacing the conflicting shared-card background with an explicit sage section so the cream text remains readable.

Not yet done / requires user setup:

- Neon PostgreSQL is connected through `.env.local`; migrations and seed have been applied successfully. The live database currently has 102 duas, 8 categories, 7 occasions, and 140 category relations. Admin users are stored in the database but none have been created yet.
- Secure admin authentication, protected dashboard, statistics, and CRUD are not implemented.
- Islamic occasion dates are still nullable placeholders and are not calculated from a Hijri source.
- The repository is public on GitHub at `abdulrahmonssa/monaja-app`; local `main` tracks `origin/main`.

Known tooling note:

- `npm audit` reports 4 moderate vulnerabilities only in drizzle-kit's deprecated transitive development dependency chain involving old esbuild packages. Production dependencies audit clean. Do not run `npm audit fix --force`; npm currently proposes downgrading drizzle-kit to a breaking old version.

## Next up

1. Choose the deployment platform/domain and configure production `DATABASE_URL`, `SESSION_SECRET`, and `NEXT_PUBLIC_SITE_URL` without sharing secrets in chat.
2. Deploy the production build and smoke-test public pages against the deployed environment.
3. Perform editorial verification of every dua text and source before production publication.
4. Decide whether to implement Phase 4 admin authentication/CRUD next or first improve content taxonomy/occasion assignment.
5. Create the first database-backed admin user with `npm run admin:create` when ready to test that flow.
6. Keep the temporary source clone removed; only the documented JSON snapshot in `data/open-azkar/` is part of the project.

## Log

### 2026-12-11 — offline-first PWA and update flow

- Expanded the production service worker into separated versioned static/page/data caches with bounded sizes, network-first dynamic content, cache-first immutable assets, normalized RSC cache keys, timeout fallback behavior, and cleanup of older Munajat cache versions.
- Added `/api/offline-content` as a cached snapshot of all published duas/categories/occasions and `/offline` as a clean searchable offline library so complete dua text remains readable even when a specific route shell is not cached.
- Added maskable Android icons, manifest shortcuts, offline status messaging, core/static/runtime asset prefetching, discovery taxonomy prefetching, and visible-link prefetching for a cleaner installed mobile experience.
- Added a user-controlled «تحديث الآن» service-worker activation prompt and fixed first-install activation so it does not unexpectedly reload a new user's initial page.
- Documented the deliberate offline scope: complete dua texts are in the offline snapshot, while individual detail-route shells are stored progressively instead of forcing all detail HTML onto the device during installation.
- Reverified lint, typecheck, production build, service-worker syntax, API snapshot counts, cache contents, offline search/fallback behavior, and update activation in the browser.
- Resolved the offline-search Tailwind conflict warning by replacing overlapping base/focus border-color utilities with the project's focus-visible outline pattern while preserving the calm sage focus treatment.
- Refreshed `README.md` with the current live-database/admin foundation, implementation status, enhanced offline/update PWA behavior, Oxlint tooling, offline route/API structure, and remaining production blockers.

### 2026-12-11 — Oxlint migration

- Replaced ESLint/`eslint-config-next` with pinned Oxlint `1.96.0`; removed the old flat config and more than 300 ESLint-related dependency packages from the install tree.
- Added typed `oxlint.config.mts` using the migration-generated Next.js, TypeScript, React/React Compiler, import, and JSX-a11y rule coverage while keeping controls explicit and warnings fatal in `npm run lint`.
- Added `npm run lint:fix`, converted inline disable comments to Oxlint rule names, and enabled reporting of unused disable directives.
- Fixed newly detected React render-purity issues in the footer year and prayer-times next-prayer calculation instead of suppressing them.
- Verified `npm run lint`, `npm run typecheck`, and production `npm run build` after the migration.

### 2026-12-11 — prayer-times hydration fix

- Fixed the home prayer-times hydration mismatch by removing client-only `localStorage` access from the initial React state. Server and client now render the same loading state first, then cached/fresh prayer data is restored after mount.
- Rebuilt production, restarted the port-3100 production server, verified the SSR HTML contains the stable loading state, and confirmed in the development browser that prayer times load without a hydration-error overlay.

### 2026-12-11 — live database and admin-user foundation

- Removed bootstrap admin email/password variables from environment files; admin credentials are no longer environment-seeded.
- Expanded the database-backed `admins` table with name, admin/editor role, active state, last-login timestamp, and updated timestamp, then generated and applied migration `0001_breezy_leech` to Neon.
- Fixed the first live seed failure by letting PostgreSQL generate UUIDs for taxonomy rows instead of inserting local placeholder IDs.
- Seeded Neon successfully with 102 duas, 8 categories, 7 occasions, and 140 category relations; occasion relations remain intentionally empty pending editorial taxonomy work.
- Added reusable scrypt password hashing/verification utilities and an interactive `npm run admin:create` command for creating/updating database-backed admin users without exposing passwords in env files.
- Generated a strong local `SESSION_SECRET` placeholder replacement without printing it, rebuilt production, restarted the server, and verified HTTP 200 for major routes plus live database counts.

### 2026-12-11 — temporary source clone removal

- Deleted the local temporary source clone entirely and removed the now-unneeded ignore rule/references. The repository keeps only the documented source JSON snapshot under `data/open-azkar/`; the temporary clone was never part of git history.

### 2026-12-11 — custom uploaded image backgrounds

- Added a fourth `/create` background mode so users can choose an image from their device, preview it as the dua background, remove it, and export it with the final PNG.
- The upload is browser-local only, accepts image files up to 8MB, and uses a data URL so html-to-image can render it without server storage.
- Reverified lint, typecheck, and production build; also fixed the stricter React hooks lint finding in the prayer-times initialization path.

### 2026-12-11 — prayer times and PWA support

- Added a floating prayer-times card between the hero and featured-dua section using Aladhan API, Cairo/Egypt fallback, optional browser geolocation, Arabic time formatting, next-prayer highlighting, and localStorage offline caching.
- Configured PWA support with an RTL Arabic manifest, brand icons, production service-worker registration, and runtime caching for visited pages/static assets/prayer API responses so loaded content remains usable offline.
- Reverified lint, typecheck, production build, HTTP endpoints, browser rendering, service-worker activation, manifest detection, and cache population.

### 2026-12-11 — Munajat brand and icon

- Chose «مناجاة» / Munajat as the clean Arabic-first product name after reviewing calmer alternatives such as ابتهال، سكينة، مستجاب، آمين، and ورد.
- Designed a deliberately simple, direct Arabic-meem monogram instead of ornate religious imagery so the mark remains readable at favicon size and consistent with the quiet sage/cream interface.
- Added reusable `BrandMark` rendering in the header/footer, `app/icon.svg`, generated `app/apple-icon.png`, and reusable SVG/PNG assets under `public/brand/`.
- Renamed the package metadata to `munajat-app` and synced README/STACK documentation with the new product name and asset locations.
- Reverified lint, typecheck, production build, `/`, `/icon.svg`, `/apple-icon.png`, generated metadata icon links, browser header branding, and the preserved contrast/radius behavior of the dua-barriers reassurance section.

### 2026-12-11 — dua-barriers reassurance contrast fix

- Fixed the final reassurance section on `/dua-barriers`: the shared `Card` base white background conflicted with the intended sage override, leaving cream text effectively invisible on a light card.
- Replaced that one usage with an explicit semantic `section` carrying the sage background, border, padding, radius, and shadow directly, avoiding unresolved same-property utility conflicts.
- Reverified lint, typecheck, production build, HTTP 200, and browser contrast/visibility of the final section.

### 2026-12-11 — dua-acceptance barriers page

- Researched and conservatively selected Quran/Sunnah evidence for major dua-acceptance barriers, omitting weak narrations such as Tirmidhi 3604d rather than presenting them as firm evidence.
- Added `/dua-barriers` with nine verified barriers covering shirk/directing dua elsewhere, arrogance toward worship, persistence in sin without repentance, unlawful food/wealth, sinful or kinship-severing requests, impatience and abandonment of dua, conditional unresolute asking, transgression in dua, and neglecting enjoining good/forbidding evil, plus a concise methodology note explaining that weak reports are not used as independent evidence.
- Built the static typed content module `lib/data/dua-barriers.ts` plus reusable barrier and evidence components with exact references, grading notes where appropriate, practical self-review guidance, anchor navigation, and a reassurance section based on Tirmidhi 3573.
- Added the page to navigation/footer discovery and sitemap. Shortened the create navigation label to `صمّم صورة` so the expanded navigation remains accurate and fits cleanly.
- Reverified lint, typecheck, production build, static route generation, HTTP 200 responses, sitemap inclusion, browser rendering, and horizontal overflow behavior.

### 2026-12-11 — local git initialization preparation

- Preserved the user's clean split hero arrangement and removed only an accidental leading blank line from the file.
- Adjusted `.gitignore` so the standard generated `next-env.d.ts` can be tracked while `tsconfig.tsbuildinfo`, `.next`, `node_modules`, environment files, and temporary source clones remain excluded. Added `.gitattributes` and normalized text files to LF so the initial history is clean and consistent.
- Confirmed no real `.env` file exists in the workspace; only placeholder `.env.example` is present.
- Reverified lint, typecheck, production build, staged-file exclusions, obvious-secret scan, and `git diff --cached --check` before creating the initial local commit.

### 2026-12-10 — calmer human hero copy

- Preserved the user's quote-led hero arrangement and the Quran quote itself unchanged.
- Rewrote the badge, headline, description, and secondary action in more direct, calm, human Arabic rather than generic product copy.
- Restored a semantic `h1` with the concise line `اجعل للدعاء مكانًا في يومك.`
- Reverified lint, typecheck, production build, mobile rendering, quote visibility, semantic heading presence, and horizontal overflow behavior.

### 2026-12-10 — minimal hero cleanup

- Removed the hero's layered preview card, floating capability chips, feature pills, decorative shapes, textured background treatment, and heavy headline styling after user feedback that it felt too generated/visually busy.
- Rebuilt the hero as a quiet editorial section containing only the badge, headline, description, two primary actions, and a simple bordered Quran-dua quote.
- Reduced the hero height substantially while preserving the same core content and calm visual tone.
- Reverified lint, typecheck, production build, browser rendering, and horizontal overflow behavior.

### 2026-12-10 — richer calm hero composition

- Reworked the hero into a responsive composition with a stronger content column on large screens and stacked centered content on smaller screens.
- Added a sage-highlighted headline treatment, three concise feature highlights, decorative soft shapes, and a layered dua-card product preview.
- Added floating capability chips for sharing and PNG export plus subtle use of the existing generated geometric WebP background inside the preview card.
- Reduced tablet heading/vertical sizing after browser inspection so the richer hero remains calmer and avoids unnecessary bulk.
- Reverified lint, typecheck, production build, browser rendering, and horizontal overflow behavior.

### 2026-12-10 — home hero and featured-dua refinement

- Redesigned the home hero into a centered, lighter layout while preserving the badge, core headline/description, actions, and Quran-dua visual card.
- Changed the home featured-dua query to select a random published dua on each dynamic request instead of relying on the fixed featured flag.
- Expanded the featured card to the section content width and removed the duplicated external details action because the card already includes one.
- Limited home categories to six cards while `/categories` continues to display every category.
- Reverified lint, typecheck, production build, category counts, card layout, and random selection across repeated production responses.

### 2026-12-10 — masonry rollout across multi-dua listings

- Created the reusable `DuaMasonryGrid` component using responsive CSS columns and `break-inside-avoid` wrappers.
- Applied masonry rendering to `/duas`, category detail pages, occasion detail pages, `/favorites`, home latest duas, and similar-dua sections on dua detail pages.
- Kept single-card presentations unchanged, including the featured dua on the home page and the main dua detail content.
- Updated README/STACK documentation and reverified lint, typecheck, production build, HTTP smoke behavior, and representative browser masonry layouts.

### 2026-12-10 — category masonry and card cleanup

- Changed category detail dua listings from a normal two-column grid to a responsive masonry-style CSS-columns layout.
- Removed source/repeat/occasion metadata from reusable dua cards so cards stay calm and uncluttered.
- Confirmed source information, including the missing-source editorial notice, remains visible on dua details pages where users expect the full context.

### 2026-12-10 — image-editor and UI polish enhancements

- Added predefined-image, solid-color, and custom-gradient background modes to `/create`.
- Added gradient start/end color controls, angle control, presets, and color reversal.
- Replaced image branding text with the current browser origin so local and deployed links remain accurate without a configured domain.
- Moved download/share actions directly beneath the live preview and simplified/polished create-page copy.
- Created the reusable custom Select component and replaced native selects in filters and editor controls.
- Added a global custom scrollbar, fixed active navigation hover contrast, and made interactive controls use pointer/not-allowed cursors appropriately.
- Reverified lint, typecheck, production build, key HTTP routes, custom-select filtering, navigation styling, cursor styling, and exact gradient PNG export dimensions.

### 2026-12-10

- Read `AGENTS.md`, empty `track.md`, and the complete `features.md` requirements document.
- Initialized the main Next.js structure manually rather than using a `src` directory.
- Installed exact dependency versions and generated `package-lock.json`.
- Configured Tailwind CSS v4 with `@import "tailwindcss"` and `@theme` tokens in `app/globals.css`.
- Built the initial Arabic RTL visual shell and all primary public route placeholders using modular components.
- Added sample categories, occasions, and duas for local development structure only.
- Created the database schema, server-only DB client, query modules, Drizzle config, migration, and seed script.
- Added SEO support through metadata, `sitemap.ts`, and `robots.ts`.
- Documented setup and stack decisions in `README.md` and `STACK.md`.
- Verified linting, typechecking, migration generation, production build, and key route responses.

### 2026-12-10 — open-azkar import and functional public app

- Inspected the upstream open-azkar repository, data shape, and CC0 license.
- Copied the three dua/ruqyah JSON files into `data/open-azkar/` and documented the exact upstream snapshot.
- Implemented import cleaning, stable IDs/slugs, validation, classification, and taxonomy assignment.
- Extended the database schema for import traceability and repeat counts.
- Reworked seeding into an idempotent upsert/relink pipeline.
- Connected public pages to server-side queries with a validated local fallback when `DATABASE_URL` is absent.
- Implemented real search, filters, pagination, dynamic metadata, dynamic sitemap content, and similar duas.
- Added copy/share/favorite visitor interactions and a local `/favorites` page.
- Generated real WebP backgrounds and implemented the complete browser-side image editor/exporter.
- Updated project documentation and reran lint, typecheck, content validation, migration drift check, production build, HTTP smoke tests, and browser automation checks.
