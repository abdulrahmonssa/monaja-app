# FEATURES.md

# Islamic Duas Platform — Product Requirements & Features

## 1\. Project Overview

Build a simple, modern, responsive Arabic website dedicated to Islamic duas (supplications).

The platform allows visitors to:

- Browse a curated library of duas.
- Explore duas through categories and Islamic occasions.
- Search for specific duas.
- Create custom duas.
- Design beautiful, shareable images using predefined backgrounds.
- Download generated dua images in different social media dimensions.

The website should prioritize simplicity, accessibility, performance, and a peaceful Islamic visual identity.

### Core Principles

- Arabic-first experience.
- Fully RTL interface.
- Mobile-first responsive design.
- Clean and minimal UI.
- No unnecessary user registration.
- No paid third-party services in the initial version.
- Easy to maintain and extend.
- PostgreSQL-based architecture for future self-hosting.

---

## 2\. Technology Stack

Use the following technologies:

| Technology | Purpose |
| --- | --- |
| Next.js | Full-stack framework |
| App Router | Application routing |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Neon | Hosted PostgreSQL database |
| PostgreSQL | Database |
| Drizzle ORM | Database queries and migrations |
| Vercel Hobby | Hosting and deployment |
| html-to-image | Export HTML designs as images |
| Lucide React | Icons |

### Important Technical Requirements

- Use Next.js App Router.
- Use Server Components by default.
- Use Client Components only when interactivity is required.
- Keep database operations on the server.
- Never expose database credentials or secrets to the client.
- Use environment variables for configuration.
- Use Drizzle migrations to manage database schema.
- Keep the database layer independent from the UI.
- Use standard PostgreSQL features to make future migration to a self-hosted PostgreSQL VPS straightforward.

### Environment Variables

env

```env
DATABASE_URL=
SESSION_SECRET=
```

Do not commit `.env` files to Git.

---

## 3\. Website Pages

### 3.1 Homepage `/`

The homepage should contain:

1. Hero section:
   - Website name and short description.
   - Main call to action: Browse Duas.
   - Secondary call to action: Create Your Own Dua.
2. Featured Dua:
   - Display a featured dua.
   - Provide copy and image creation actions.
3. Dua Categories:
   - Display available categories.
   - Each category links to its dedicated page.
4. Islamic Occasions:
   - Display available occasions.
   - Highlight currently relevant occasions when configured.
5. Latest Duas:
   - Display recently published duas.
6. Footer:
   - Website branding.
   - Navigation links.
   - Copyright information.

### 3.2 All Duas `/duas`

Features:

- Display all published duas.
- Pagination.
- Search and filtering.
- Filter by category.
- Filter by occasion.
- Filter by dua type.
- Display dua cards.

Each dua card should include:

- Dua text.
- Source information when available.
- Category labels.
- Copy button.
- Create Image button.
- View Details link.

### 3.3 Dua Details `/duas/[id]`

Display:

- Full dua text.
- Source and reference, if applicable.
- Related categories.
- Related occasions.
- Similar duas.

Actions:

- Copy dua.
- Share dua.
- Create an image.
- Navigate to related duas.

### 3.4 Categories `/categories`

Display all available dua categories.

Initial categories:

- Dua for Rizq (رزق).
- Dua for Relief (الفرج).
- Prophetic Duas (أدعية الرسول صلى الله عليه وسلم).
- Dua for Forgiveness (المغفرة).
- Dua for Healing (الشفاء).
- Dua for Parents (الوالدين).

Each category should have:

- Name.
- Description.
- Optional icon.
- Number of published duas.

### 3.5 Category Details `/categories/[slug]`

Display:

- Category title.
- Description.
- Published duas belonging to the category.
- Pagination.
- Sorting and filtering options.

### 3.6 Islamic Occasions `/occasions`

Display Islamic occasions and their associated duas.

Initial occasions:

- Ramadan (رمضان).
- Eid al-Fitr (عيد الفطر).
- Eid al-Adha (عيد الأضحى).
- Day of Arafah (يوم عرفة).
- Last Ten Nights of Ramadan (العشر الأواخر).
- Laylat al-Qadr (ليلة القدر).
- Friday (يوم الجمعة).

### 3.7 Occasion Details `/occasions/[slug]`

Display:

- Occasion name.
- Description.
- Relevant duas.
- Related content.

Occasions may optionally have start and end dates.

Do not assume fixed Gregorian dates for Islamic occasions. Dates should be configurable or calculated using an appropriate Islamic calendar source.

---

## 4\. Custom Dua Creation

### Page: `/create`

Allow visitors to write their own dua and convert it into a shareable image.

Features:

- Large Arabic text input.
- Live preview.
- Select a predefined background.
- Choose image dimensions.
- Customize text color.
- Customize font size.
- Select Arabic font.
- Adjust text alignment.
- Optional website branding.
- Download generated image as PNG.

Example inputs:

- يا رب ارحمني واغفر لي.
- اللهم ارزقني من حيث لا أحتسب.
- يا رب فرج همي ويسر أمري.

### Important Rules

- Custom duas should NOT be saved to the database in the initial version.
- Do not require user registration.
- Keep custom dua content in client-side state.
- Generate the final image directly in the browser.
- Do not send custom dua text to external image-generation APIs.

---

## 5\. Image Generator

This is one of the main features of the platform.

### 5.1 Predefined Backgrounds

Background images will be stored locally inside the Next.js `public` directory.

Directory structure:

text

```text
public/
  backgrounds/
    beige/
      thumbnail.webp
      square.webp
      portrait.webp
      story.webp

    green/
      thumbnail.webp
      square.webp
      portrait.webp
      story.webp

    lavender/
      thumbnail.webp
      square.webp
      portrait.webp
      story.webp

    ramadan/
      thumbnail.webp
      square.webp
      portrait.webp
      story.webp
```

### 5.2 Background Metadata

Initially, background metadata should be stored in a local TypeScript or JSON file.

Example:

json

```json
{
  "id": "beige-01",
  "name": "Warm Beige",
  "category": "minimal",
  "thumbnail": "/backgrounds/beige/thumbnail.webp",
  "sizes": {
    "square": "/backgrounds/beige/square.webp",
    "portrait": "/backgrounds/beige/portrait.webp",
    "story": "/backgrounds/beige/story.webp"
  },
  "active": true
}
```

Do not store background image binary files in PostgreSQL.

### 5.3 Supported Image Dimensions

Initially support:

| Format | Dimensions | Use |
| --- | --- | --- |
| Square | 1080 × 1080 | Instagram/Facebook posts |
| Portrait | 1080 × 1350 | Instagram portrait posts |
| Story | 1080 × 1920 | Instagram/Facebook stories |

Each background can have a dedicated image for each dimension.

### 5.4 Image Editor UI

The editor should contain:

1. Live image preview.
2. Background selection gallery.
3. Image dimension selector.
4. Font family selector.
5. Font size control.
6. Text color selector.
7. Text alignment control.
8. Optional branding toggle.
9. Download button.

### 5.5 Arabic Fonts

Use suitable Arabic fonts, preferably:

- Amiri.
- Noto Naskh Arabic.
- Cairo.

Make sure Arabic text is rendered correctly, including:

- RTL direction.
- Arabic letter shaping.
- Proper line wrapping.
- Correct font loading before image export.

### 5.6 Image Export

Use `html-to-image` or an equivalent browser-side solution.

Requirements:

- Export as PNG.
- Preserve selected dimensions.
- Wait for fonts and background images to load before exporting.
- Prevent text overflow.
- Keep the final output visually consistent with the preview.

No backend image processing is required in the initial version.

---

## 6\. Admin Dashboard

### Route: `/admin`

Create a protected admin dashboard.

Only authorized administrators can access it.

### 6.1 Authentication

- Admin email/password authentication.
- Secure password hashing.
- Secure server-side session management.
- Protected admin routes.
- Logout functionality.
- Do not implement public user registration.

Never store plaintext admin passwords.

### 6.2 Dashboard Overview

Display:

- Total duas.
- Published duas.
- Draft duas.
- Total categories.
- Total occasions.

### 6.3 Dua Management

Admin can:

- Create a dua.
- Edit a dua.
- Delete a dua.
- Publish a dua.
- Unpublish a dua.
- Assign multiple categories.
- Assign multiple occasions.
- Add source information.
- Specify dua type.

### 6.4 Category Management

Admin can:

- Add categories.
- Edit categories.
- Delete categories.
- Manage descriptions.
- Manage slugs.

Prevent deletion when doing so would leave invalid relationships.

### 6.5 Occasion Management

Admin can:

- Add occasions.
- Edit occasions.
- Delete occasions.
- Manage descriptions.
- Configure optional start/end dates.

### 6.6 Dua Submission

Not required in the initial version.

Future feature:

- Visitors can submit duas.
- Submissions remain pending.
- Admin reviews submissions.
- Admin approves or rejects them.
- Approved duas become publicly visible.

---

## 7\. Search

Implement a simple server-side search.

Search should support:

- Dua text.
- Dua categories.
- Occasion names.

Requirements:

- Arabic text support.
- Case-insensitive search where applicable.
- Pagination.
- Empty search state.
- No-results state.

Do not introduce Elasticsearch or external search infrastructure in the initial version.

---

## 8\. Favorites and Sharing

### Favorites

Allow visitors to save favorite duas using LocalStorage.

No accounts or database storage are required.

### Sharing

Provide:

- Copy dua text.
- Native Web Share API when available.
- Copy page URL.
- Share generated images where supported by the browser.

Provide fallback behavior when Web Share API is unavailable.

---

## 9\. Database Schema

Use PostgreSQL with Drizzle ORM.

Suggested tables:

### categories

- id: UUID, primary key.
- name: VARCHAR.
- slug: VARCHAR, unique.
- description: TEXT, nullable.
- icon: VARCHAR, nullable.
- created\_at: TIMESTAMP.

### occasions

- id: UUID, primary key.
- name: VARCHAR.
- slug: VARCHAR, unique.
- description: TEXT, nullable.
- start\_date: DATE, nullable.
- end\_date: DATE, nullable.
- created\_at: TIMESTAMP.

### duas

- id: UUID, primary key.
- text: TEXT, not null.
- type: ENUM or VARCHAR.
- source: VARCHAR, nullable.
- source\_reference: VARCHAR, nullable.
- published: BOOLEAN, default false.
- featured: BOOLEAN, default false.
- created\_at: TIMESTAMP.
- updated\_at: TIMESTAMP.

Dua types:

- quran
- sunnah
- general

### dua\_categories

- dua\_id: UUID, foreign key.
- category\_id: UUID, foreign key.
- Composite primary key (dua\_id, category\_id).

### dua\_occasions

- dua\_id: UUID, foreign key.
- occasion\_id: UUID, foreign key.
- Composite primary key (dua\_id, occasion\_id).

### admins

- id: UUID, primary key.
- email: VARCHAR, unique.
- name: VARCHAR, nullable.
- password\_hash: VARCHAR, stores a scrypt hash.
- role: admin/editor.
- is\_active: BOOLEAN.
- last\_login\_at: TIMESTAMP, nullable.
- created\_at / updated\_at: TIMESTAMP.

Add appropriate indexes for:

- Published duas.
- Dua categories.
- Dua occasions.
- Slugs.
- Searchable text.

Use foreign keys and appropriate cascading behavior.

---

## 10\. UI/UX Requirements

### Design Direction

The overall design should feel:

- Peaceful.
- Minimal.
- Elegant.
- Spiritual.
- Modern.
- Easy to navigate.

### Suggested Color Palette

- Warm beige.
- Cream.
- Muted sage green.
- Soft olive.
- Light gray.
- Dark charcoal for text.

Avoid:

- Excessive gradients.
- Bright saturated colors.
- Too many decorative elements.
- Crowded layouts.

### Typography

Use Arabic-friendly typography.

Prioritize readability and proper Arabic shaping.

### Responsive Design

The website must work properly on:

- Mobile phones.
- Tablets.
- Desktop screens.

Mobile-first design is mandatory.

### Accessibility

- Semantic HTML.
- Proper heading hierarchy.
- Keyboard navigation.
- Visible focus states.
- Accessible button labels.
- Sufficient text contrast.

---

## 11\. SEO Requirements

Implement:

- Arabic page titles.
- Arabic meta descriptions.
- Dynamic metadata for dua pages.
- Dynamic metadata for category pages.
- Dynamic metadata for occasion pages.
- Open Graph metadata.
- Sitemap.
- Robots.txt.
- Canonical URLs.

Use clean URLs and meaningful slugs.

Ensure published duas are indexable and unpublished duas are not publicly accessible.

---

## 12\. Security Requirements

- Validate all server-side input.
- Protect admin routes and mutations.
- Hash passwords using a secure password hashing algorithm.
- Use secure HTTP-only cookies for sessions.
- Apply appropriate CSRF protections where required.
- Never expose database credentials.
- Never trust client-side authorization.
- Use parameterized database queries through Drizzle.
- Apply rate limiting to sensitive authentication endpoints.
- Do not allow visitors to modify published database content.

---

## 13\. Performance Requirements

- Use Server Components wherever possible.
- Avoid unnecessary client-side JavaScript.
- Optimize static background images.
- Prefer WebP backgrounds.
- Lazy-load non-critical images.
- Implement pagination for large dua lists.
- Add appropriate caching for public content.
- Avoid unnecessary database queries.
- Keep image generation client-side.

---

## 14\. Deployment and Infrastructure

### Initial Deployment

- GitHub for source control.
- Vercel Hobby for Next.js hosting.
- Neon Free Plan for PostgreSQL.
- Local static backgrounds in `public/`.

### Future Infrastructure

The architecture should allow migration to a VPS.

Potential future setup:

- Linux VPS.
- Docker.
- Next.js.
- PostgreSQL.
- Nginx reverse proxy.
- Automated database backups.
- Optional object storage for uploaded media.

Avoid Vercel-specific dependencies in the core business logic.

---

## 15\. Out of Scope for Version 1

Do NOT implement these features initially:

- Public user accounts.
- Social login.
- User profiles.
- Public dua submissions.
- Comments.
- Likes stored in the database.
- Notifications.
- Paid subscriptions.
- AI-generated duas.
- AI-generated backgrounds.
- Cloud image storage.
- Mobile applications.
- Complex analytics.

Keep the architecture extensible so these can be added later.

---

## 16\. Implementation Order

Implement the project in the following order:

### Phase 1 — Project Setup

- Initialize Next.js.
- Configure TypeScript.
- Configure Tailwind CSS.
- Set up Drizzle ORM.
- Connect Neon PostgreSQL.
- Create initial database migrations.
- Establish the project structure.

### Phase 2 — Public Website

- Build the layout and navigation.
- Build the homepage.
- Build the categories pages.
- Build the occasions pages.
- Build dua listing and details pages.
- Implement search and pagination.

### Phase 3 — Image Generator

- Prepare background assets.
- Implement background selection.
- Implement dimension selection.
- Implement Arabic typography controls.
- Implement live preview.
- Implement PNG export.

### Phase 4 — Admin Dashboard

- Implement secure admin authentication.
- Build dashboard overview.
- Implement dua CRUD.
- Implement category CRUD.
- Implement occasion CRUD.

### Phase 5 — Finalization

- Responsive testing.
- Arabic RTL testing.
- Accessibility checks.
- SEO.
- Security review.
- Performance optimization.
- Vercel deployment.

---

## 17\. Development Instructions for AI Agents

1. Read this entire document before starting implementation.
2. Follow the specified technology stack.
3. Do not introduce Firebase.
4. Do not introduce paid services.
5. Do not introduce unnecessary dependencies.
6. Keep components modular and reusable.
7. Follow TypeScript best practices.
8. Keep database access in dedicated server-side modules.
9. Never expose secrets or admin credentials.
10. Implement features incrementally according to the implementation phases.
11. Do not build all features in one giant component.
12. Use realistic sample data for development.
13. Do not invent Quranic verses or attribute unverified duas to Prophet Muhammad (peace be upon him).
14. Preserve the Arabic-first and RTL design direction.
15. Document important setup steps in README.md.

### Definition of Done

The initial release is considered complete when:

- Visitors can browse published duas.
- Visitors can browse categories and occasions.
- Visitors can search for duas.
- Visitors can copy and share duas.
- Visitors can create custom duas.
- Visitors can select predefined backgrounds.
- Visitors can export images in all three dimensions.
- Admin can securely manage duas, categories, and occasions.
- Data persists in Neon PostgreSQL.
- The website is responsive and deployed successfully.

End of document.

## إزاي تخلي الـ AI يبدأ صح؟

أنصحك تحط الملف في Root المشروع باسم `FEATURES.md`، وبعدها تديله التعليمات دي:

Writing

Read FEATURES.md completely and treat it as the primary product requirements document.

Before implementing anything:

1. Inspect the existing project structure.
2. Identify missing dependencies and configuration.
3. Propose a clean implementation plan based on the document.
4. Identify any technical decisions that need clarification.

Then start with Phase 1 only.

Do not implement all phases at once. Complete each phase, verify it works, and then proceed to the next one.

Follow the specified stack strictly. Do not use Firebase or introduce paid services.

ملحوظة: خلي الـ AI يبدأ بالـ Phase 1 فقط، ويراجع معاك الـ Database Schema وإعداد Neon وDrizzle قبل ما يدخل في تصميم الواجهات. ده هيوفر عليك إعادة شغل كتير بعدين.