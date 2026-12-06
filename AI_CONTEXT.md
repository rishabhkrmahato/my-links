# Project: my-links

**Goal:** Two-tier personal URL router, public directory hub, and authenticated `/maker` PWA hosted on Cloudflare Pages (`drrkm.pages.dev`). Combines static `_redirects` (0 Worker quota) with dynamic Cloudflare Workers KV shortlinks.

**Stack & Build:** Vanilla HTML/CSS/JS, Cloudflare Pages (`_redirects`, `_routes.json`, `_headers`), Pages Functions (`functions/`), Workers KV, Python 3 (`scripts/sync_repo.py`), GitHub Actions (`.github/workflows/sync-and-deploy.yml`).

## Key Files

- `_redirects` — Source of truth for permanent public `302` links (incl. `/mygists`), `/_assets/favicon`, and bottom wildcard rules (`/gh/*`, `/io/*`).
- `scripts/sync_repo.py` — Parses `_redirects` to regenerate `README.md`, `_routes.json` (priority: base -> `/*` -> `/_*` -> public; warns >=90/99), and `routes.json` (`/mail` ordered in `Messaging & Contact`).
- `.github/workflows/sync-and-deploy.yml` — Serialized via `concurrency` (`sync-and-deploy-main`); runs `sync_repo.py`, commits `[skip ci]`, deploys only on `[deploy]` or `workflow_dispatch`.
- `_routes.json` & `routes.json` — Auto-generated: `_routes.json` holds `42/100` rules (`1` include + `41` excludes); `routes.json` (`28` routes) feeds `index.html`, `404.html`, `/maker`, and `drrkm-app`.
- `index.html`, `404.html`, `mail/index.html` — 2+2 Bento hub (`/web`, `/gh`, `de-reddit`, `my-gists`) with offline QR (focus-trapped), synced `drrkm_theme_v1` light/dark theme across all three pages, and hardened `404.html` (escaped `innerHTML`, `//` open-redirect collapse, idle rAF stop).
- `maker/` (`index.html`, `manifest.webmanifest`, `sw.js`, `icon-*.png`) — Password-protected Link Maker PWA (`share_target`, KV CRUD UI, `CACHE_NAME = "drrkm-maker-v5"`).
- `functions/[[path]].js` & `functions/_api/links.js` — Root KV resolver (skips `_*` and `.*` prefixes) and Bearer-authenticated `/_api/links` KV management API.
- `_headers` & `robots.txt` — Sends global `X-Robots-Tag: noindex, nofollow` and blocks crawlers.

## Env / Secrets (Names Only)

- GitHub Actions Secret: `CF_DEPLOY_HOOK`
- Cloudflare Pages KV Binding: `LINKS` (bound to KV namespace `DRRKM_LINKS`)
- Cloudflare Pages Encrypted Secret: `ADMIN_TOKEN`

## Current State & Quirks

- **HEAD / Tag:** `212d7e9` (`chore: add AI_CONTEXT.md`); latest tag `v5.1` (`fd3b0ce`). Phase 1 (Room 1: `/mygists` permanent route, 2+2 Bento hub, hardened routing/404, synced `/mail` theme) implemented locally.
- **Deploy Trigger:** Cloudflare auto-Git deploys are OFF; include `[deploy]` in commit message (or use `workflow_dispatch`) to deploy live. Always `git pull` before editing because Actions pushes `[skip ci]` sync commits to `main`. Delete the old `/mygists` KV entry inside `/maker` after live `[deploy]` succeeds.
- **Route & Privacy Limits:** `_routes.json` caps at 100 total rules (`1` include + max `99` excludes; `sync_repo.py` prioritizes `/_*` before individual public routes and warns >=90/99). `_redirects` and `routes.json` are public; private URLs belong in `/maker` (KV). Prefix internal redirects with `/_` so `sync_repo.py` excludes them from `README.md` and `routes.json`.
- **Ordering & Cross-Repo:** Keep `/gh/*` and `/io/*` rules at bottom of `_redirects`. `/_assets/favicon` proxies `rishabhkrmahato.github.io/assets/icons/favicon.png`; `/maker` uses its own icons (bump `CACHE_NAME` in `maker/sw.js` after editing `maker/`).

## Next Up (Queue)

- Phase 2: `/maker` Admin PWA hardening, Windows transparent icons, and KV API fixes.
