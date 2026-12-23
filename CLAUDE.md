# Sillon

Personal vinyl record collection app connected to Discogs.

## Commands

```bash
source ~/.nvm/nvm.sh && nvm use   # Node 24 (.nvmrc); the default shell node is older
pnpm dev                          # Start dev server
pnpm build                        # Production build
pnpm test                         # Run tests (vitest)
pnpm check                        # Fix formatting and lint (rewrites files)
pnpm verify                       # Run after every code change: what CI runs (format, lint, typecheck, test), read-only
```

## Stack

- TanStack Start + TanStack Router (file-based) + TanStack Query
- Tailwind CSS v4 + shadcn/ui (style `base-nova`, Base UI + vaul)
- Motion: CSS + Web Animations API, no animation library; landing films are CSS 3D scores played with WAAPI (ADR 0005)
- Discogs OAuth 1.0a — auth & collection data
- Deezer API — HD cover art
- Zod — schema validation at API boundaries

## Structure

```
src/
  routes/      ← file-based routing only, no logic
  features/    ← domain logic by feature
  services/    ← external connections (Discogs, Deezer, session)
  shared/      ← cross-feature components, hooks, utils
  styles.css   ← design tokens, type roles, motion
```

Imports use `#/` for `src/`.

## Docs

- `docs/conventions.md` — read before creating a file: folder and suffix for each role
- `docs/react-best-practices.md` — read before writing a component, hook or Effect
- `docs/design-system.md` — read before touching UI, motion or user-facing copy
- `CONTEXT.md` — read when naming a domain concept
- `docs/adr/` — read before changing dependencies, caching or money-related behaviour
- `docs/mock-mode.md` — read before verifying a feature locally (`pnpm dev:mock`, no Discogs login)

## Agent skills

### Issue tracker

Issues tracked in GitHub Issues (asuteau/sillon) via `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default canonical labels: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context — root `CONTEXT.md` + `docs/adr/`. See `docs/agents/domain.md`.
