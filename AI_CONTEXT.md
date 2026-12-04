# Project: my-links

**Goal:** Two-tier personal URL router, public directory hub, and authenticated `/maker` PWA hosted on Cloudflare Pages (`drrkm.pages.dev`). Combines static `_redirects` (0 Worker quota) with dynamic Cloudflare Workers KV shortlinks.

**Stack & Build:** Vanilla HTML/CSS/JS, Cloudflare Pages (`_redirects`, `_routes.json`, `_headers`), Pages Functions (`functions/`), Workers KV, Python 3 (`scripts/sync_repo.py`), GitHub Actions (`.github/workflows/sync-and-deploy.yml`).

## Key Files

- `_redirects` — Source of truth for permanent public `302` links, `/_assets/favicon`, and bottom wildcard rules (`/gh/*`, `/io/*`).
- `scripts/sync_repo.py` — Parses `_redirects` to regenerate `README.md` (`<!-- LINKS:START/END -->`), `_routes.json`, and `routes.json`.
- `.github/workflows/sync-and-deploy.yml` — Runs `sync_repo.py` on `push` to `main`, commits `[skip ci]` changes back, and triggers Cloudflare deploy hook only when `[deploy]` is in commit message (or `workflow_dispatch` `deploy: true`).
- `_routes.json` & `routes.json` — Auto-generated: `_routes.json` excludes static/permanent paths from Functions; `routes.json` feeds `index.html`, `404.html`, `/maker`, and `drrkm-app`.
- `index.html`, `404.html`, `mail/index.html` — Public link directory (synced light/dark theme + offline QR), auto-pausing typo rescue 404, and static `/mail` helper.
- `maker/` (`index.html`, `manifest.webmanifest`, `sw.js`, `icon-*.png`) — Password-protected Link Maker PWA (`share_target`, KV CRUD UI, `CACHE_NAME = "drrkm-maker-v5"`).
- `functions/[[path]].js` & `functions/_api/links.js` — Root KV redirect resolver and Bearer-authenticated `/_api/links` KV management API.
- `_headers` & `robots.txt` — Sends global `X-Robots-Tag: noindex, nofollow` and blocks crawlers.

## Env / Secrets (Names Only)

- GitHub Actions Secret: `CF_DEPLOY_HOOK`
- Cloudflare Pages KV Binding: `LINKS` (bound to KV namespace `DRRKM_LINKS`)
- Cloudflare Pages Encrypted Secret: `ADMIN_TOKEN`

## Current State & Quirks

- **HEAD / Tag:** `32dd028` (`Add MIT License to the project`); latest tag `v5.1` (`fd3b0ce`).
- **Deploy Trigger:** Cloudflare auto-Git deploys are OFF; include `[deploy]` in commit message (or use `workflow_dispatch`) to deploy live. Always `git pull` before editing because Actions pushes `[skip ci]` sync commits to `main`.
- **Route & Privacy Limits:** `_routes.json` caps at 100 total rules (`1` include + max `99` excludes enforced by `sync_repo.py`). `_redirects` and `routes.json` are public; private URLs belong in `/maker` (KV). Prefix internal redirects with `/_` so `sync_repo.py` excludes them from `README.md` and `routes.json`.
- **Ordering & Cross-Repo:** Keep `/gh/*` and `/io/*` rules at bottom of `_redirects`. `/_assets/favicon` proxies `rishabhkrmahato.github.io/assets/icons/favicon.png`; `/maker` uses its own icons (bump `CACHE_NAME` in `maker/sw.js` after editing `maker/`).

## Next Up (Queue)

- None queued yet — add next task here.
