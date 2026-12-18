# Project: my-links

**Goal:** Two-tier personal URL router, public directory hub, and authenticated `/maker` PWA hosted on Cloudflare Pages (`drrkm.pages.dev`). Combines static `_redirects` (0 Worker quota) with dynamic Cloudflare Workers KV shortlinks.

**Stack & Build:** Vanilla HTML/CSS/JS, Cloudflare Pages (`_redirects`, `_routes.json`, `_headers`), Pages Functions (`functions/`), Workers KV, Python 3 (`scripts/sync_repo.py`), GitHub Actions (`.github/workflows/sync-and-deploy.yml`).

## Key Files

- `_redirects` — Source of truth for permanent public `302` links (`/upi` & `/pay`, `/slate`, `/dereddit`, `/gists`, `/simklhub`), `/_assets/favicon`, and bottom wildcard rules (`/gh/*`, `/io/*`).
- `scripts/sync_repo.py` — Parses `_redirects` to regenerate `README.md`, `_routes.json` (excludes `/assets/*`, `/maker/*`, `/mail/*`, `/_*`, wildcards, public routes), and `routes.json`.
- `.github/workflows/sync-and-deploy.yml` — Serialized via `concurrency` (`sync-and-deploy-main`, `actions/checkout@v6`, `actions/setup-node@v4` Node 22); runs `sync_repo.py`, detects deployable changes (or `[deploy]` / `workflow_dispatch` `deploy=true`), commits `[skip ci]`, stages `_dist/` (public assets only, no `wrangler.toml`), and runs `wrangler@4 pages deploy _dist` from repo root so `./functions/` auto-bundles (`0` Cloudflare build quota).
- `_routes.json` & `routes.json` — Auto-generated: `_routes.json` holds `46/100` rules (`1` include + `45` excludes, including `/assets/*`); `routes.json` (`31` routes) feeds `index.html`, `404.html`, `/maker`, and `drrkm-app`.
- `assets/` (`theme.css`, `theme.js`, `mesh.js`, `qr.js`, `hub.css`, `hub.js`, `tagline.js`, `fonts/*.woff2`) — Shared **Obsidian Atelier** design system: true `#000000` AMOLED dark + `#EFECE6` Warm Ceramic Paper light (`drrkm_theme_v1` cross-tab sync + View Transitions radial wave + desktop `.sheen-card`), shared conditional TV-ticker marquee (`.drrkm-marquee` + `DRRKM_THEME.syncMarquees`, `IntersectionObserver` offscreen pause, hover/reduced-motion handling, scale compensation) wired across Room 1 and `/maker`, universal Room 1 depth-layered "Beams & Nodes" constellation canvas (`mesh.js` on `index.html`, `404.html`, `mail/`; 68 desktop / 28 mobile nodes), self-hosted Latin variable fonts (`Newsreader` roman/italic, `Inter`, `JetBrains Mono`) plus custom `rishabhkrm.woff2` signature font (zero CDN requests), and EC Level H offline QR engine (`window.DRRKM_QR`) with centered `RKM` badge.
- `index.html`, `assets/hub.css`, `assets/tagline.js`, `assets/hub.js` — Modularized Obsidian Atelier directory hub (`max-width: 980px`; inline anti-FOUC `<head>` script only): top bar with live IST clock + radial theme toggle, Bento hero (`@rishabhkrm`, `RKM` avatar fallback, standalone `tagline.js` `window.DRRKM_TAGLINE` procedural grapheme-safe human-typing 3-line tagline with `6.17s` hold + `2.95em` mobile min-height, `/web` & `/gh` primary doors), spring-pill control dock (`Featured`/`Builds`/`Socials`/`All`) + contextual jump strip (with dynamic `/gh/*` & `/io/*` target previews and `/?search=1` deep-link), symmetrical bands (`Selected Builds`, `Connect & Socials`, `Profiles & Utilities` with uniform full-row odd-count cap), conditional marquees on overflowing slots (inner `<span>` inside `.utility-name` keeping stretched `.card-link` intact), and layered-depth EC-H `RKM` QR modal.
- `404.html` & `mail/index.html` — Single-file pages unified on Obsidian Atelier tokens (`theme.css` / `theme.js`): `404.html` keeps escaped `innerHTML`, `//` open-redirect collapse, seamless `drrkm.pages.dev/` path bar, rescue/fuzzy/autocomplete logic (with marquee on `.brand span:last-child` and `.ac-dest`), top-right clickable countdown pill (no mousemove hair-trigger), and `/?search=1` action; `mail/index.html` keeps obfuscated `mailto:` launch & copy feedback (static, no marquee).
- `maker/` (`index.html`, `maker.css`, `maker.js`, `manifest.webmanifest`, `sw.js`, `favicon.svg`, `icon-*.png`) — Modularized password-protected Link Maker PWA (inline anti-FOUC `<head>` script only) unified onto Obsidian Atelier tokens, `DRRKM_THEME` (with marquee on `.brand-home` and `.item-target`; toasts static), and EC-H `DRRKM_QR` while keeping sticky 2-column desktop split, Option B cards (`Del | QR | Edit | Copy`), expiry chips, `share_target`, local obsidian/amber PWA icons, and `CACHE_NAME = "drrkm-maker-v13"` (pre-caching `/maker/` incl. `maker.{css,js}` + `/assets/`).
- `functions/[[path]].js` & `functions/_api/links.js` — Root KV resolver (skips `_*` and `.*`) and hardened `/_api/links` KV API (blocks `_`/`.` & `_redirects` 409 conflicts, rejects same-domain `drrkm.pages.dev` targets, preserves edit TTL, UTF-8 1024-byte metadata cap, 25-key batched fallback reads).
- `.gitignore` — Ignores `.dev.vars`, `.dev.vars.*`, `.wrangler/`, and `_dist/` for local `/maker` sandbox (`npx wrangler pages dev . --kv=LINKS --ip 0.0.0.0`).
- `LICENSE`, `_headers`, `robots.txt` — Root MIT license; sends global `X-Robots-Tag: noindex, nofollow` and blocks crawlers.

## Env / Secrets (Names Only)

- GitHub Actions Secrets: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` (`Account → Cloudflare Pages → Edit`)
- Cloudflare Pages KV Binding: `LINKS` (bound to KV namespace `DRRKM_LINKS`)
- Cloudflare Pages Encrypted Secret: `ADMIN_TOKEN`

## Current State & Quirks

- **Live Design System:** Obsidian Atelier is live on `main` across all 4 pages, modularized (`assets/hub.{css,js}`, `assets/tagline.js`, `maker/maker.{css,js}`), with self-hosted `assets/fonts/`, `assets/mesh.js`, `assets/theme.{css,js}` (incl. `.drrkm-marquee` + `syncMarquees`), `assets/qr.js`, `_routes.json` (`46/100`), and `drrkm-maker-v13`; `404.html` & `mail/index.html` remain single-file.
- **Deploy Trigger & Config:** Cloudflare Git auto-deploys stay OFF; `sync-and-deploy.yml` uses **Wrangler Direct Upload** (`0`/500 monthly build slots) on deployable file/function changes or sync-modified `_routes.json`/`routes.json`, skips docs-only commits (`README.md`, `AI_CONTEXT.md`, `LICENSE`), and keeps `[deploy]` / `workflow_dispatch` overrides. Deliberately omits `wrangler.toml`/`wrangler.jsonc` so Dashboard-managed `LINKS` KV bindings and `ADMIN_TOKEN` stay out of Git. Always `git pull` before editing because Actions pushes `[skip ci]` sync commits to `main`.
- **Route & Privacy Limits:** `_routes.json` caps at 100 total rules (`1` include + max `99` excludes; `sync_repo.py` prioritizes `/_*` before individual public routes and warns >=90/99). `_redirects` and `routes.json` are public; private URLs belong in `/maker` (KV). Prefix internal redirects with `/_` so `sync_repo.py` excludes them from `README.md` and `routes.json`.
- **Ordering & Cross-Repo:** Keep `/gh/*` and `/io/*` rules at bottom of `_redirects`. `/_assets/favicon` proxies `rishabhkrmahato.github.io/assets/icons/favicon.png`; `/maker` uses its own local icons (`favicon.svg` + `icon-*.png`, bump `CACHE_NAME` in `maker/sw.js` after editing `maker/`).

## Next Up (Queue)

- None.
