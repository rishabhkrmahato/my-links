# Project: my-links

**Goal:** Two-tier personal URL router, public directory hub, and authenticated `/maker` PWA hosted on Cloudflare Pages (`drrkm.pages.dev`). Combines static `_redirects` (0 Worker quota) with dynamic Cloudflare Workers KV shortlinks.

**Stack & Build:** Vanilla HTML/CSS/JS, Cloudflare Pages (`_redirects`, `_routes.json`, `_headers`), Pages Functions (`functions/`), Workers KV, Python 3 (`scripts/sync_repo.py`), GitHub Actions (`.github/workflows/sync-and-deploy.yml`).

## Key Files

- `_redirects` — Source of truth for permanent public `302` links (incl. `/mygists`), `/_assets/favicon`, and bottom wildcard rules (`/gh/*`, `/io/*`).
- `scripts/sync_repo.py` — Parses `_redirects` to regenerate `README.md`, `_routes.json` (priority: base -> `/*` -> `/_*` -> public; warns >=90/99), and `routes.json` (`/mail` ordered in `Messaging & Contact`).
- `.github/workflows/sync-and-deploy.yml` — Serialized via `concurrency` (`sync-and-deploy-main`, `actions/checkout@v6`); runs `sync_repo.py`, commits `[skip ci]`, deploys only on `[deploy]` or `workflow_dispatch`.
- `_routes.json` & `routes.json` — Auto-generated: `_routes.json` holds `42/100` rules (`1` include + `41` excludes); `routes.json` (`28` routes) feeds `index.html`, `404.html`, `/maker`, and `drrkm-app`.
- `index.html`, `404.html`, `mail/index.html` — 2+2 Bento hub (`/web`, `/gh`, `de-reddit`, `my-gists`) with offline QR (focus-trapped), synced `drrkm_theme_v1` light/dark theme across all three pages, and hardened `404.html` (escaped `innerHTML`, `//` open-redirect collapse, idle rAF stop).
- `maker/` (`index.html`, `manifest.webmanifest`, `sw.js`, `favicon.svg`, `icon-*.png`) — Password-protected Link Maker PWA (`share_target`, offline QR, expiry preservation & custom Min/Hr/Day Auto-Expire, custom SVG `<select>` chevron & `48px` control alignment, clean `.btn-primary` blue shadow, non-destructive `Refresh` + header `Update`, `CACHE_NAME = "drrkm-maker-v8"`, transparent Windows `any` + opaque `maskable` icons).
- `functions/[[path]].js` & `functions/_api/links.js` — Root KV resolver (skips `_*` and `.*`) and hardened `/_api/links` KV API (blocks `_`/`.` & `_redirects` 409 conflicts, preserves edit TTL, UTF-8 1024-byte metadata cap, 25-key batched fallback reads).
- `LICENSE`, `_headers`, `robots.txt` — Root MIT license; sends global `X-Robots-Tag: noindex, nofollow` and blocks crawlers.

## Env / Secrets (Names Only)

- GitHub Actions Secret: `CF_DEPLOY_HOOK`
- Cloudflare Pages KV Binding: `LINKS` (bound to KV namespace `DRRKM_LINKS`)
- Cloudflare Pages Encrypted Secret: `ADMIN_TOKEN`

## Current State & Quirks

- **HEAD / Tag:** Preceded by `75061b7` / tag `v7` (`[deploy] Add custom Auto-Expire durations to /maker`); current release ships `/maker` CSS polish (`CACHE_NAME = "drrkm-maker-v8"`, custom `<select>` chevron & `.btn-primary` shadow/bleed fix).
- **Deploy Trigger:** Cloudflare auto-Git deploys are OFF; include `[deploy]` in commit message (or use `workflow_dispatch`) to deploy live. Always `git pull` before editing because Actions pushes `[skip ci]` sync commits to `main`. After live `[deploy]`: delete old `/mygists` KV entry in `/maker` and reinstall DRRKM Links PWA in Windows Edge to refresh the `.ico`.
- **Route & Privacy Limits:** `_routes.json` caps at 100 total rules (`1` include + max `99` excludes; `sync_repo.py` prioritizes `/_*` before individual public routes and warns >=90/99). `_redirects` and `routes.json` are public; private URLs belong in `/maker` (KV). Prefix internal redirects with `/_` so `sync_repo.py` excludes them from `README.md` and `routes.json`.
- **Ordering & Cross-Repo:** Keep `/gh/*` and `/io/*` rules at bottom of `_redirects`. `/_assets/favicon` proxies `rishabhkrmahato.github.io/assets/icons/favicon.png`; `/maker` uses its own local icons (`favicon.svg` + `icon-*.png`, bump `CACHE_NAME` in `maker/sw.js` after editing `maker/`).
- **Verification Discipline:** Do not spin up mock servers or browser loops for `/maker` UI tweaks unless explicitly requested.

## Next Up (Queue)

- None queued yet — add next task here.
