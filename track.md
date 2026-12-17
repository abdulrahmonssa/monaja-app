# track.md — Munajat

## Current state

The app is live on Vercel, the script-driven editorial content/taxonomy completion phase is verified, and the secure database-backed admin authentication/dashboard/CRUD phase is implemented, deployed, and verified locally and on Vercel. Hijri footer/date-aware occasion timing and admin password rotation are implemented, deployed, and verified locally and on Vercel. A static-first independent Azkar library with grouped browsing, repetition counters, device-local daily progress, static generation, and offline prefetch coverage is implemented, pushed, and verified on the live deployment. A follow-up service-worker hardening pass makes installation/update activation bounded and non-blocking and is deployed and verified on Vercel. The public dua library is now explicitly separated from `/azkar`: entries whose normalized text is already represented in the independent azkar dataset remain hidden duplicate audit records rather than appearing in both libraries.

Completed:

- Production deployment exists at `http://monaja.vercel.app/`; the local production build and smoke checks pass before each push.
- Editorial decisions are repository-controlled in `lib/import/editorial-curation.ts` instead of manual database edits.
- The curated pipeline now contains 106 entries: 40 Quran, 64 Sunnah, and 2 general entries.
- Publication policy is enforced by validation: 55 independent entries are published (51 verified plus 4 transparently derived), while 51 weak, unestablished, duplicate/azkar-relocated, or non-independent-dua entries remain unpublished audit records.
- Verification metadata is modeled end-to-end with `verification_status`, `hadith_grade`, `grading_authority`, and `editorial_notes` in TypeScript, PostgreSQL, public queries, detail pages, offline content, and `/api/offline-content`.
- Neon has migration `0002_faithful_agent_zero` applied and was reseeded successfully after separation: 106 duas, 12 categories, 7 occasions, 247 category relations, and 5 published occasion relations.
- Taxonomy expanded from 8 to 12 categories, including guidance, protection, paradise, and knowledge, with updated descriptions and category icons.
- Occasion relationships are deliberately conservative rather than padded with weak/specific unsupported formulas. Arafah, Eid al-Adha, and Friday currently have no independent general-dua rows after separation; their empty states explain the boundary and deep-link users to the appropriate azkar library instead of duplicating azkar content.
- Four curated additions use semantic slugs: `sunnah-dua-senses-health` and `sunnah-dua-laylat-al-qadr` remain published, while `sunnah-dua-sleep-trust` and `sunnah-dua-arafah` are retained as hidden duplicate audit records because their texts are represented in `/azkar`.
- Original imported numeric slugs remain unchanged, so previously public published links are stable. Entries intentionally removed from publication render the not-found UI with `noindex`; no redirect map is currently required.
- Detail pages expose the detailed source/reference with a compact reviewed-source check icon plus editorial notes, occasions, and repetition guidance where applicable; full verification metadata remains in the database/API/offline surfaces.
- Offline cards and `/api/offline-content` expose the same curated metadata and contain only the 55 published independent dua entries.
- `/admin` is now a protected operational dashboard with database-backed sessions, content statistics, and CRUD screens for duas, categories, and occasions.
- Migration `0003_right_zemo` adds revocable `admin_sessions` plus failed-login/lockout fields on `admins`; it has been applied to Neon.
- The footer now renders a hydration-safe browser-local Hijri date. Public occasion cards/details calculate known Hijri recurrence windows through the runtime Islamic calendar, explain moon-sighting approximation, and support explicit admin-entered Gregorian overrides.
- `/admin/account` now provides password rotation that validates the current password, rejects email-identical/new-same passwords, preserves the current session, and revokes other sessions.
- `/azkar` now exposes 290 athkar from the pinned `1_athkar.json` snapshot, organized from 133 source sections into 13 explicit public groups. Group routes are statically generated, searchable, collapsible, repetition-aware, and include accessible increment/undo/reset controls with device-local progress that resets on a new local day.
- The home page, main/footer navigation, manifest shortcut, sitemap, offline fallback copy, and service-worker prefetch list include Azkar. All 13 azkar group routes are explicit offline prefetch targets. Service-worker installation is now small/time-bounded, cache writes are detached from the response path, and background warm-up/prefetch work has hard time budgets so slow network/database/storage work cannot trap installation or indefinitely delay update activation.
- PWA/offline support, prayer-times card, image generator, local favorites, masonry layouts, Oxlint, and the Munajat brand remain implemented as documented in the log below.
- Form controls rely on the inherited charcoal foreground; placeholder utilities are the only text-color declarations on those controls, avoiding redundant Tailwind color-conflict diagnostics without changing the visual design.
- `/create` now includes 12 generated WebP background themes and 12 curated gradient presets. Image/gradient pickers use constrained horizontal scrolling rather than expanding the editor vertically, and dark themes/presets apply readable light text defaults while remaining customizable.

Verification completed:

- `npm run content:validate` — passed with 106 entries, 55 published, 51 unpublished, 28 explicit azkar relocations, and 5 occasion relations.
- `npm run db:seed` — passed against Neon with 106 duas, 12 categories, 7 occasions, 247 category relations, and 5 occasion relations.
- `npm run db:verify-content` — passed with no missing imported entries, no metadata issues, and no weak/unverified published entries.
- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `npm run build` — passed.
- Production smoke checks on port 3103 returned HTTP 200 for `/`, `/duas`, `/categories`, `/occasions`, `/occasions/laylat-al-qadr`, `/duas/sunnah-dua-laylat-al-qadr`, derived-entry details, `/offline`, and `/api/offline-content`.
- `/api/offline-content` returned 55 duas, 12 categories, and 7 occasions; all 55 entries had verification metadata and none were unpublished or duplicate/azkar-relocated rows.
- Unpublished sample detail URLs rendered the not-found UI with `noindex`; HTTP remains 200 because the root streaming loading shell fixes the status before `notFound()` runs, as documented by Next.js.
- Live Vercel smoke checks returned HTTP 200 for major routes, curated detail pages, `/offline`, and `/api/offline-content`; the deployed separation API contained 55 duas, 12 categories, 7 occasions, 51 verified entries, 4 derived entries, zero duplicate rows, and zero unpublished rows. Moved slugs were absent from the API and sitemap while still rendering noindex not-found detail paths.
- Live admin deployment checks confirmed unauthenticated `/admin`, `/admin/duas`, `/admin/categories`, and `/admin/occasions` return HTTP 307 to their encoded login `next` URLs; `/admin/login` returns HTTP 200 with noindex metadata, robots.txt disallows `/admin`, and security headers are present.
- A temporary randomized live-verification admin successfully logged in on Vercel (HTTP 303 plus a session cookie), rendered `/admin`, `/admin/duas`, `/admin/categories`, and `/admin/occasions`, logged out with session revocation, and was deleted afterward. Final database cleanup showed zero temporary verification admins, zero leftover test sessions, and zero admin test duas; the real admin account is managed separately by the site owner.
- Live Hijri/occasion verification after commit `141991f` confirmed the browser-rendered footer Hijri date, compact Ramadan timing, Laylat al-Qadr uncertainty wording, `/admin/account` proxy protection, unchanged offline counts, and a randomized temporary admin login/rendering of the account password form; the temporary admin was deleted afterward.
- Local Azkar verification before deployment confirmed `npm run content:validate` covers 290 athkar, 13 groups, 1,074 repetitions, and all service-worker routes; `npm run lint`, `npm run typecheck`, `npm run build`, and `npm run db:verify-content` pass. Production smoke checks on port 3107 returned HTTP 200 for `/`, `/azkar`, representative group routes, `/offline`, `/sitemap.xml`, `/manifest.webmanifest`, and `/api/offline-content`; unknown azkar groups return real 404s, the sitemap contains all 13 group URLs, the prayer sections begin in chronological adhan-first order, browser hydration is clean, and counter increments/completion/localStorage persistence work.
- Initial live Azkar deployment verification after commit `829428f` confirmed HTTP 200 for `/azkar` and representative groups, 13 sitemap group URLs, the manifest shortcut, unchanged `/api/offline-content` counts (83/12/7), real 404 handling, and a service worker containing all 13 explicit azkar prefetch routes. Fresh-headless live browser verification confirmed clean hydration, counter completion/persistence across reload, service-worker activation, cache population, and offline reopening of `/azkar/morning`.
- A browser profile with an older controlled live service worker remained blank even for direct live URLs while a fresh profile worked, exposing an update-lifecycle risk in the earlier heavy install/cache-write design. Local headless verification of the hardened worker confirmed fast activation, 25 static/20 page/1 data cache entries during warm-up, offline reopening, an update-ready prompt, user-initiated skip-waiting activation, deletion of old cache namespaces, and no stuck waiting worker. Live verification after `316739e` confirmed `azkar-v7`, unchanged public counts, correct routes/sitemap/manifest/404 behavior, fresh-headless tracker persistence and offline reopening with 25 static/17 page/1 data cache entries, plus real controlled-browser update behavior: the update prompt appeared, «تحديث الآن» activated the new worker, the waiting worker cleared, only the three v7 cache namespaces remained, and `/azkar/morning` rerendered without hydration errors.

## Next up

1. Continue periodic qualified scholarly review of grading disagreements and editorial notes; update `lib/import/editorial-curation.ts` rather than relying on manual admin edits for imported rows. Extend the same care gradually to per-entry athkar source review even though the current azkar pipeline is structurally validated.
2. If future review identifies additional fixed-time or ritual duas that belong in `/azkar` but are missing there, extend the independent azkar curation pipeline first rather than republishing those formulas in `/duas`.
3. Periodically rotate admin credentials and prefer long unique passphrases through `/admin/account` or `npm run admin:create`.
4. If future curation renames existing public slugs, design redirects or aliases before changing them.

## Log

### 2026-12-16 — file-input pseudo-element conflict cleanup

- Resolved the `/create` upload-input Tailwind conflict warnings by moving `::file-selector-button` styling into the semantic `.file-input-control` component class in `app/globals.css`. The pseudo-element is not the same box as the input itself, but the IDE conflict analyzer cannot model that distinction cleanly when base utilities and `file:` utilities appear in one class list.
- Preserved the same visual design: sage pill button, cream label, zero pseudo-element border, 16 px logical inline spacing, and inherited font family. The outer input keeps its own dashed border and `rounded-2xl` shell.
- Preserved the user's concurrent Tailwind shorthand cleanup in the image-preview sizing and text wrapping classes.
- Verified generated production CSS contains `.file-input-control::file-selector-button`, browser computed styles match the previous design, and `npm run lint`, `npm run typecheck`, and `npm run build` pass.

### 2026-12-16 — expanded image backgrounds and horizontal pickers

- Extended `scripts/generate-backgrounds.ts` from 4 to 12 generated themes: the original beige/green/lavender/ramadan set plus sand, olive, rose, sky, mint, amber, dawn, and night. Regenerated all 48 WebP files across thumbnail, square, portrait, and story dimensions; total `public/backgrounds` size remains under 1 MB.
- Registered the eight new themes in `lib/data/backgrounds.ts` and added all generated asset paths to `public/sw.js`. The service-worker cache namespace is now `2026-12-16-backgrounds-v1`, so installed apps receive the updated offline asset set through the normal update flow.
- Expanded `/create` gradient presets from 4 to 12 curated options, including dark night/horizon treatments. Applying a preset now also applies its recommended readable text color, while the manual color picker remains available. Selecting the generated night background likewise defaults to cream text.
- Converted the predefined-image picker and gradient-preset picker from vertical grids into fixed-width horizontal snap-scroll rows with Arabic «اسحب أفقيًا» hints. This prevents the expanded option lists from making the editor significantly longer on mobile or desktop.
- Added `min-w-0` to the editor card and `w-max` to picker tracks after browser measurement exposed a grid min-content issue: without it, the 12-item row expanded the whole card to 1,668 px instead of scrolling. Final measurements at an 806 px viewport were 698 px visible width versus 1,668 px scroll width for images, 666 px versus 1,624 px for gradients, and no page-level horizontal overflow.
- Browser verification on the local production server confirmed all 12 background buttons render, horizontal scrolling reaches the final «ليل عميق» option, selecting it updates the preview to `/backgrounds/night/square.webp` and cream text, horizontal scrolling reaches the final gradient presets, selecting «ليل وأفق» applies the dark gradient plus cream text, and selected gradient state is exposed with `aria-pressed`.
- Verified generated dimensions with Pillow for all 12 themes and all four sizes, confirmed every metadata asset exists and is included in the service-worker list, and passed `npm run lint`, `npm run typecheck`, `node --check public/sw.js`, `npm run content:validate`, and `npm run build`.
- After pushing commit `6e92098`, verified the live Vercel service worker served cache namespace `2026-12-16-backgrounds-v1`; `/create`, representative new background assets, and `/api/offline-content` returned HTTP 200, and deployed `/create` HTML contained the new themes, horizontal-scroll classes, and Arabic horizontal-scroll hint.
- Updated README/STACK feature documentation for the 12 themes, 12 gradient presets, and horizontal picker behavior.

### 2026-12-15 — Tailwind form-control color cleanup

- Resolved the placeholder/text color conflict pattern across search inputs, admin inputs, the offline-library search, the azkar search, and the image-editor textarea. Controls already inherit `text-charcoal-900` from the root body color and Tailwind preflight, so the redundant per-control utility was removed while keeping the intentional muted `placeholder:` colors unchanged.
- This removes IDE Tailwind class-conflict diagnostics such as the `/duas` warning without changing the visual design or placeholder behavior.
- Preserved the user's concurrent radius cleanup in `/duas` and occasion timing cards, changing only the redundant text-color utility in the affected form controls.
- Verified `npm run lint`, `npm run typecheck`, and `npm run build` successfully.

### 2026-12-15 — clean dua/azkar separation

- Audited all 106 imported/curated dua rows against the 290 independent athkar using normalized exact matching, containment checks, token-similarity review, repetition counts, and editorial notes mentioning morning/evening/sleep/prayer usage.
- Added `azkarRelocationTargets` plus the `hiddenInAzkar` editorial helper in `lib/import/editorial-curation.ts`. Twenty-eight entries are now explicit hidden duplicate audit records pointing to their canonical `athkar#...` representation instead of being published in both libraries.
- Kept the boundary deliberate rather than destructive: independent general duas remain in `/duas` when they are not textually represented in `/azkar`, even when they share themes or a few common phrases. This avoids losing distinct long-form prophetic supplications merely because they overlap partially with an azkar passage.
- Strengthened `validateImportedDuas` so relocation targets must exist, relocated rows must remain unpublished duplicate records with target references, and any published normalized exact/contained overlap with the azkar dataset fails validation. A negative in-memory validation check confirmed the guard fires correctly if a relocated row is republished.
- Updated product copy so `/duas` explains the clean boundary and links to `/azkar`; empty occasion hubs now explain the same separation, and Arafah/Eid al-Adha deep-link directly to `/azkar/hajj`. Ruqyah/protection taxonomy descriptions no longer imply that fixed azkar live inside the normal dua library.
- After separation the validated pipeline contains 106 total rows, 55 published independent duas (51 verified plus 4 transparently derived), 51 unpublished audit rows, 28 azkar relocations, 247 category relations, and 5 published occasion relations. Arafah, Eid al-Adha, and Friday intentionally have zero independent general-dua rows rather than padded duplicate content.
- Re-ran `npm run content:validate`, `npm run lint`, `npm run typecheck`, and `npm run build` successfully. Reseeded Neon and re-ran `npm run db:verify-content`: 106 total, 55 published, 51 verified, 4 derived, 30 duplicate, no missing imported rows, no metadata issues, and no incorrectly published unverified rows.
- Local production verification on port 3103 confirmed HTTP 200 for major routes, `/api/offline-content` with 55 published duas and zero duplicate/unpublished rows, zero search results for representative moved azkar formulas, noindex not-found behavior for moved detail slugs, correct separation copy, and working empty-occasion azkar links in the browser.
- Pushed commit `2879977` and verified the live Vercel deployment: major routes and `/azkar` remained HTTP 200, `/api/offline-content` returned 55/12/7 with 51 verified and 4 derived entries, moved slugs were absent from the API and sitemap, representative azkar searches in `/duas` returned zero results, `/occasions/arafah` linked correctly into `/azkar/hajj`, the target azkar section rendered live, and `/duas` showed the updated count and explanatory separation copy without hydration errors.

### 2026-12-14 — service-worker update resilience and azkar accessibility polish

- Initial live verification of the pushed Azkar deployment passed in a fresh headless browser: `/azkar/morning` rendered without hydration errors, the first counter completed and persisted after reload, the production service worker activated, caches populated, and the same route reopened successfully while emulating offline mode.
- A separate browser profile with an older controlled live service worker stayed blank even for direct live URLs while a fresh profile rendered normally. Although the exact corrupted client state cannot be inspected from outside that profile, the evidence exposed a serious lifecycle risk: the earlier worker performed large install-time prefetching and awaited cache writes in the response path, so slow storage/network work could interfere with rendering and delay activation of fixed workers.
- Hardened `public/sw.js` and bumped the cache namespace to `2026-12-14-azkar-v7`. Installation now only bootstraps `/offline`, the offline snapshot, essential icons/assets, and runtime assets inside a six-second budget. Larger core/azkar/static warm-up runs after activation in prioritized batches with an eight-second outer budget, putting offline/azkar pages and runtime assets ahead of optional image backgrounds.
- Network fetches, prefetch batches, Cache API reads/writes, and cache trimming are now bounded. Cache writes are attached with `event.waitUntil` but removed from the response path, so network responses return immediately instead of waiting for storage. `/sw.js` is bypassed by the fetch handler.
- `WARM_CORE` is posted when a controller change occurs, and visible-link prefetching is also outer-budgeted. This matters because service-worker `waitUntil` work in the outgoing worker can delay `skipWaiting()` activation; long warm-up work must not hold updates hostage. Update checks now also run when the app becomes visible/online again and every 30 minutes while open, rather than depending only on a fresh launch/navigation.
- Improved azkar screen-reader labels so repeated per-section item numbers are disambiguated by their section title.
- Verified the hardened worker locally with a fresh headless browser: clean `/azkar/morning` hydration, fast service-worker activation, counter completion/persistence, 25 static cache entries, 20 page cache entries, one offline-data entry, and successful offline reopening. A simulated update produced the «تحديث الآن» prompt, activated the new worker after user action, removed old cache namespaces, and left no stuck waiting worker.
- Updated README/STACK wording for the bounded install, background warm-up, non-blocking cache writes, and update behavior.
- After live deployment of `316739e`, verified `/sw.js` serves cache namespace `2026-12-14-azkar-v7`; representative azkar routes, sitemap/manifest integration, real 404 handling, and unchanged `/api/offline-content` counts all pass. Fresh-headless live verification passed with clean hydration, counter completion/persistence, service-worker activation, 25 static/17 page/1 data cache entries, and offline reopening. In the previously affected controlled browser profile, the page rendered, the update prompt appeared, pressing «تحديث الآن» activated the worker, old cache namespaces were removed, and no waiting worker or hydration error remained.

### 2026-12-14 — independent Azkar library and repetition tracker

- Imported the pinned upstream `data/open-azkar/1_athkar.json` snapshot (CC0, unchanged) and documented its use in `data/open-azkar/README.md`.
- Added the independent static-first azkar model in `lib/import/azkar.ts` plus explicit editorial grouping in `lib/import/azkar-curation.ts`. The model validates all 133 source sections and 290 entries, stable upstream IDs/slugs, non-empty text, valid repetition counts, unique mappings, and complete group coverage without mixing azkar into the dua database tables.
- Normalized star-separated Quranic verses into readable line breaks and normalized Arabic presentation forms in section titles; prayer sections are ordered chronologically beginning with adhan rather than following incidental source ordering.
- Added `/azkar` with summary statistics, prominent morning/evening entry points, 13 curated group cards, and a transparent data/tracking note. Added statically generated `/azkar/[group]` routes with metadata and real 404 behavior for unknown groups.
- Added `components/azkar/azkar-group-experience.tsx`: Arabic search, collapsible source sections, repetition-aware cards, accessible progress bars, large increment controls, undo/reset controls, section/group progress, and localStorage persistence keyed by stable upstream IDs. Counts restore after reload and reset when a new local day begins.
- Added `components/azkar/azkar-group-card.tsx`, home-page daily-ward discovery, main/footer navigation placement after «الأدعية», a manifest shortcut, sitemap routes, offline-page access, and updated product metadata to «مكتبة الأدعية والأذكار الإسلامية».
- Extended the production service worker with all 13 azkar group prefetch routes and time-bounded prefetch fetches so slow database/API responses cannot indefinitely block service-worker installation. `npm run content:validate` now checks azkar structure and service-worker azkar route coverage.
- Browser-verified mobile rendering, clean hydration, search narrowing, first-section expansion, chronological prayer ordering, increments through completion, localStorage persistence, and no RTL slash-count ambiguity after changing counters to explicit Arabic «من» phrasing.
- Verified `npm run lint`, `npm run typecheck`, `npm run content:validate`, `npm run build`, and read-only `npm run db:verify-content`. Production smoke checks on port 3107 passed for the home page, `/azkar`, representative groups, `/offline`, `/sitemap.xml`, `/manifest.webmanifest`, `/api/offline-content`, and real 404 handling for unknown azkar groups.

### 2026-12-13 — Hijri dates, occasion timing, and account security

- Added `lib/islamic-calendar.ts` as a dependency-free runtime Islamic-calendar layer using `Intl`, preferring Umm al-Qura and falling back to the generic Islamic calendar when needed.
- Added a footer Hijri date rendered client-side through `useSyncExternalStore`, avoiding server/client hydration mismatch while continuing to work offline after the app shell loads.
- Added `lib/occasion-timing.ts` with Hijri recurrence rules for Ramadan, the last ten nights, Laylat al-Qadr, Arafah, Eid al-Adha, and Eid al-Fitr. Friday is represented as a weekly recurrence, and Laylat al-Qadr is explicitly not presented as a certainly fixed night.
- Surfaced calculated Hijri and approximate Gregorian timing on public occasion cards and detail pages, with clear Umm al-Qura/moon-sighting caveats. Admin-entered start/end dates now act as deliberate Gregorian manual overrides, and the admin form requires both override dates together.
- Added `/admin/account` with a password-change flow. The action verifies the current password, enforces the existing minimum length, rejects email-identical passwords and unchanged passwords, preserves the current session, revokes other sessions, and reports success without exposing credential details.
- Strengthened `npm run admin:create` so future admin passwords cannot exactly match the account email address.
- Verified utility output for all built-in occasion rules, `npm run typecheck`, `npm run lint`, and `npm run build`. Browser verification on the local production server confirmed the footer resolves to a real Hijri date without a hydration error, occasion pages expose the calculated timing, and `/admin/account` is proxy-protected.
- Exercised the password-change server action locally with a randomized temporary admin: wrong current passwords were rejected, the correct change succeeded, the current session remained valid, the second session was revoked, the old password no longer logged in, the new password logged in, and all temporary rows were deleted.
- After Vercel deployment, verified the live footer Hijri date in a browser without hydration errors, live compact occasion timing and Laylat al-Qadr nuance, `/admin/account` redirects for anonymous users, unchanged `/api/offline-content` counts, and successful temporary-admin login plus account-page rendering. Cleanup left one real admin row, zero sessions, and zero temporary verification admins.

### 2026-12-13 — secure admin dashboard and content CRUD

- Extended the admin data model with migration `0003_right_zemo`: revocable `admin_sessions` rows plus failed-login counters and temporary lockout timestamps on `admins`, then applied the migration to Neon.
- Implemented database-backed authentication without JWT dependencies: 256-bit random session tokens are stored only as SHA-256 peppered hashes, while cookies are HttpOnly, SameSite=Lax, seven-day, path-scoped, and Secure in production. Logout revokes the database session and clears the cookie.
- Added generic login errors, scrypt verification against a dummy hash for unknown users, last-login updates, and a five-failure fifteen-minute temporary account lockout.
- Added `proxy.ts` for fast optimistic missing-cookie redirects to `/admin/login?next=...`; protected pages and every server action still independently verify the session because Proxy is not the security boundary.
- Replaced the placeholder `/admin` page with an authenticated shell, dashboard statistics, verification-status breakdown, recent-content list, admin navigation, logout, and editorial seed-overwrite warnings.
- Implemented protected CRUD for duas, categories, and occasions. Dua editing supports source/grading metadata, publication/featured state, repeat counts, category/occasion relationships, validation errors, and transactional relationship replacement; taxonomy deletion is blocked while linked duas exist.
- Enforced publication rules inside mutations: only verified or explicitly derived records can publish, published Quran/Sunnah records require the appropriate source metadata, and derived entries require explanatory editorial notes.
- Converted admin content forms to controlled inputs and added a keyed form remount workaround so React form-action resets do not lose checkbox state after validation errors.
- Added baseline security response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and Permissions-Policy) while preserving self-initiated geolocation for prayer times.
- Browser-verified wrong-password feedback, correct login, `next` redirect preservation, logout/session revocation, dashboard counts, dua create/update/relation/delete flows, category create/update/delete, occasion create/delete, invalid-publication blocking, controlled-form preservation, and cleanup of all temporary content rows.
- Verified unauthenticated `/admin*` requests now receive HTTP 307 proxy redirects, security headers are present, `/api/offline-content` still returns 83 duas/12 categories/7 occasions with no test rows, and the temporary admin user/sessions were deleted after testing.
- Reverified `npm run typecheck`, `npm run lint`, `npm run build`, `npm run content:validate`, and read-only `npm run db:verify-content` successfully before pushing commit `34cdbbe`.
- After Vercel deployed the commit, live checks confirmed proxy redirects, noindex/robots protection, security headers, unchanged public offline counts (83 duas, 12 categories, 7 occasions), successful temporary-admin login, authenticated dashboard/CRUD-list rendering, logout/session revocation, and complete cleanup of the temporary admin/session rows. This also confirmed the Vercel environment has a working strong `SESSION_SECRET`.

### 2026-12-13 — compact source verification indicator

- Simplified dua detail metadata per product feedback: removed the separate «التوثيق»/«موثق» block and placed a green reviewed-source check icon directly beside the detailed source/reference.
- Kept editorial notes visible where nuance matters, while the full verification status, grade, and grading authority remain stored in PostgreSQL and exposed through `/api/offline-content` rather than cluttering the detail card.
- Reverified `npm run lint`, `npm run typecheck`, and `npm run build`; production smoke HTML confirmed the verification heading is absent while the green source indicator and editorial notes remain present.

### 2026-12-13 — final exact-source curation pass

- Completed the remaining exact-reference review before publication: refined the grading transparency for Ibn Majah 3851 and Sahih al-Jami 1278, clarified Tabarani numbering variants for the covering/fear/debt dua, documented its chain caveat, and corrected the Ahmad reference for «اللهم أحسن عاقبتنا» to 17628.
- Confirmed the intentionally derived Paradise/Fire formulas remain explicitly labeled as derived applications of authentic prophetic instructions rather than verbatim prophetic wording.
- Removed an accidental empty `nul` artifact from the working tree.
- Re-ran `npm run content:validate`, `npm run lint`, `npm run typecheck`, and `npm run build` successfully.
- Reseeded Neon and re-ran `npm run db:verify-content`: 106 total entries, 83 published, 78 verified, 5 derived, 23 unpublished audit records, 247 category relations, 8 occasion relations, no missing imported entries, no metadata issues, and no unverified published rows.
- Restarted the production server on port 3102 and re-ran smoke checks: major routes returned HTTP 200, `/api/offline-content` contained 83 published entries with metadata and 5 derived labels, and a sample unpublished URL exposed the not-found/noindex path.
- Pushed the editorial commit to GitHub; Vercel deployed successfully and live checks confirmed the curated counts, derived labels, corrected references, editorial notes, offline API metadata, occasion pages, and unpublished noindex behavior.

### 2026-12-11 — editorial content and taxonomy completion

- Added `lib/import/editorial-curation.ts` as the authoritative repo-controlled editorial layer for every imported entry, replacing the earlier keyword-inference taxonomy approach.
- Reviewed the raw Quran, Sunnah, and ruqyah inputs; corrected selected composite or imprecise texts, marked Quranic narrative fragments as non-independent duas, excluded weak/unestablished ruqyah material, and made duplicate/composite handling explicit.
- Added four carefully sourced curated entries for hearing/sight health, sleep trust, Laylat al-Qadr, and Arafah, using semantic slugs while preserving all existing imported numeric slugs.
- Added verification statuses end-to-end (`verified`, `derived`, `weak`, `unestablished`, `not_dua`, `duplicate`, `unverified`) plus hadith grade, grading authority, and editorial notes.
- Strengthened validation so every raw entry requires an explicit curation decision, published Quran entries require surah/ayah references, published Sunnah entries require detailed source/grade/authority, and weak/unestablished/non-dua/duplicate entries cannot be published.
- Expanded taxonomy from 8 to 12 categories and reseeded conservative occasion relationships rather than assigning unsupported occasion-specific formulas.
- Generated and applied migration `0002_faithful_agent_zero` to Neon, then seeded 106 duas, 12 categories, 7 occasions, 247 category relations, and 8 occasion relations.
- Surfaced verification metadata, editorial notes, occasions, and repetition guidance on detail pages and in offline cards; `/api/offline-content` now exposes only the 83 published curated entries.
- Audited slug compatibility: original imported slugs did not change; only four new curated additions introduced semantic slugs. Removed/unpublished entries intentionally render not-found UI with `noindex`, so no redirect map was required in this phase.
- Reverified `npm run content:validate`, `npm run db:seed`, `npm run db:verify-content`, `npm run lint`, `npm run typecheck`, `npm run build`, production HTTP smoke routes, API counts, derived-entry labeling, and unpublished-entry behavior.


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
