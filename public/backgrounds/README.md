# Background assets

The current WebP backgrounds are generated locally by `scripts/generate-backgrounds.ts` and are already enabled in `lib/data/backgrounds.ts`.

Files for each theme:

- `thumbnail.webp`
- `square.webp` — 1080×1080
- `portrait.webp` — 1080×1350
- `story.webp` — 1080×1920

Regenerate them after editing the script:

```bash
npm run assets:generate
```

If replacing them with hand-designed artwork, keep the same file names/dimensions or update `lib/data/backgrounds.ts` accordingly.
