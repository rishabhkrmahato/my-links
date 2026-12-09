# Project: my-links

**Goal:** Two-tier personal URL router, public directory hub, and authenticated `/maker` PWA hosted on Cloudflare Pages (`drrkm.pages.dev`). Combines static `_redirects` (0 Worker quota) with dynamic Cloudflare Workers KV shortlinks.

**Stack & Build:** Vanilla HTML/CSS/JS, Cloudflare Pages (`_redirects`, `_routes.json`, `_headers`), Pages Functions (`functions/`), Workers KV, Python 3 (`scripts/sync_repo.py`), GitHub Actions (`.github/workflows/sync-and-deploy.yml`).

## Key Files

- `_redirects` — Source of truth for permanent public `302` links (`/upi` & `/pay` under `Identity & Main Hubs`; `/slate`, `/dereddit` & `/mygists` under `Projects & Web Tools`), `/_assets/favicon`, and bottom wildcard rules (`/gh/*`, `/io/*`).
- `scripts/sync_repo.py` — Parses `_redirects` to regenerate `README.md`, `_routes.json` (priority: base -> `/*` -> `/_*` -> public; warns >=90/99), and `routes.json` (`/mail` ordered in `Messaging & Contact`).
- `.github/workflows/sync-and-deploy.yml` — Serialized via `concurrency` (`sync-and-deploy-main`, `actions/checkout@v6`); runs `sync_repo.py`, commits `[skip ci]`, deploys only on `[deploy]` or `workflow_dispatch`.
- `_routes.json` & `routes.json` — Auto-generated: `_routes.json` holds `44/100` rules (`1` include + `43` excludes); `routes.json` (`30` routes) feeds `index.html`, `404.html`, `/maker`, and `drrkm-app`.
- `index.html`, `404.html`, `mail/index.html` — Room 1 public pages on `/maker` `v10` semantic light/dark tokens (`drrkm_theme_v1`, `translate="no"` / `notranslate`, touch polish, right-thumb `QR | Copy`, spring motion). `index.html` (`ui-v11` desktop-first wide `1280px` Bento cockpit) features compact `.hero-identity`, 2 Heroes (`/web`, `/gh`) and `Star Projects` (`DRRKM Slate` `/slate`, `de-reddit` `/dereddit`, `my-gists` `/mygists`) with fine-pointer cursor sheen, Command Bar with scalable `dynamicRules` wildcard mode pills (`/gh/*`, `/io/*`, ...) + `QR`/`Copy` + case-insensitive prefix dedupe & live target hints, dynamic non-empty category chips (no empty `Tools`/`Shortcuts` chips), overview single-line horizontal `.rail`s including `Star Projects` (`‹`/`›` controls, entry-only CSS `view(inline)` bloom, mouse drag-scroll with flick inertia, grid flip on filter/search), once-only below-the-fold vertical section reveal, non-iframe destination previews (`#previewPopover` fine-pointer hover + `#previewSheet` via `i` button), and offline focus-trapped QR modal; `mail/index.html` mirrors `/maker` lock screen; `404.html` keeps escaped `innerHTML`, `//` open-redirect collapse, autocomplete/fuzzy rescue, and idle rAF stop.
- `maker/` (`index.html`, `manifest.webmanifest`, `sw.js`, `favicon.svg`, `icon-*.png`) — Password-protected Link Maker PWA (`translate="no"` / `notranslate`, `share_target`, semantic light/dark tokens, sticky 2-column desktop split, single-row header/toolbar, fused alias field, 1-tap expiry chips + custom Min/Hr/Day Auto-Expire, 1-tap Create & Share, Option B cards with `Del | QR | Edit | Copy` order, click-outside/Esc disarm delete, spring micro-physics with reduced-motion guard, offline focus-trapped QR, `CACHE_NAME = "drrkm-maker-v10"`, transparent Windows `any` + opaque `maskable` icons).
- `functions/[[path]].js` & `functions/_api/links.js` — Root KV resolver (skips `_*` and `.*`) and hardened `/_api/links` KV API (blocks `_`/`.` & `_redirects` 409 conflicts, rejects same-domain `drrkm.pages.dev` targets, preserves edit TTL, UTF-8 1024-byte metadata cap, 25-key batched fallback reads).
- `LICENSE`, `_headers`, `robots.txt` — Root MIT license; sends global `X-Robots-Tag: noindex, nofollow` and blocks crawlers.

## Env / Secrets (Names Only)

- GitHub Actions Secret: `CF_DEPLOY_HOOK`
- Cloudflare Pages KV Binding: `LINKS` (bound to KV namespace `DRRKM_LINKS`)
- Cloudflare Pages Encrypted Secret: `ADMIN_TOKEN`

## Current State & Quirks

- **HEAD / Tag:** `main` is at `0c7c1ad` (Room 1 `v10` unification) preceded by `3dcc13a` (`v10` `/maker` studio & touch overhaul, `CACHE_NAME = "drrkm-maker-v10"`); local branch `ui-v11` holds the `ui-v11` desktop-first wide Bento cockpit pass + `/slate` & `/dereddit` root routes (`index.html`, `_redirects`, re-synced `routes.json`, `_routes.json`, `README.md`) ready for review (`exportdiff`).
- **Deploy Trigger:** Cloudflare auto-Git deploys are OFF; include `[deploy]` in commit message (or use `workflow_dispatch`) to deploy live. Always `git pull` before editing because Actions pushes `[skip ci]` sync commits to `main`. After live `[deploy]`: delete old `/mygists` KV entry in `/maker` and reinstall DRRKM Links PWA in Windows Edge to refresh the `.ico`.
- **Route & Privacy Limits:** `_routes.json` caps at 100 total rules (`1` include + max `99` excludes; `sync_repo.py` prioritizes `/_*` before individual public routes and warns >=90/99). `_redirects` and `routes.json` are public; private URLs belong in `/maker` (KV). Prefix internal redirects with `/_` so `sync_repo.py` excludes them from `README.md` and `routes.json`.
- **Ordering & Cross-Repo:** Keep `/gh/*` and `/io/*` rules at bottom of `_redirects`. `/_assets/favicon` proxies `rishabhkrmahato.github.io/assets/icons/favicon.png`; `/maker` uses its own local icons (`favicon.svg` + `icon-*.png`, bump `CACHE_NAME` in `maker/sw.js` after editing `maker/`).
- **Verification Discipline:** Do not spin up mock servers or browser loops for `/maker` UI tweaks unless explicitly requested.

## Next Up (Queue)

- None queued yet — add next task here.
