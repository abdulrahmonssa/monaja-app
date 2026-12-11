# AGENTS.md — Doaa App

## Session rules (read first)

1. **Read `track.md` before starting work** — it holds the current state,
   full history, and next steps.
2. **Update `track.md` after completing work** — add a dated entry to the
   Log, refresh "Current state", keep "Next up" accurate.
3. Keep `README.md`/`STACK.md`/`stack.md` in sync when adding apps, changing
   libraries, or changing structure.

## Git / commits

- **Never add "Generated with Devin", "Co-Authored-By: Devin", or any
  Devin/agent attribution to commits.** Clean commit messages only —
  subject + optional body describing the change.
- Concise messages focused on why, matching existing repo style.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
