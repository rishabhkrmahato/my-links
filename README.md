# my-links · [`drrkm.pages.dev`](https://drrkm.pages.dev)

Personal custom URL router and redirect hub for **Dr. Rishabh Kumar Mahato** (`@rishabhkrm`), built on **Cloudflare Pages** — zero ads, zero tracking, full link ownership.

---

## How It Works

This hub uses a **two-tier architecture** so permanent links stay 100% static while ad-hoc links go live in under a second:

| Tier | Where It Lives | Speed & Deploy | Limits |
| :--- | :--- | :--- | :--- |
| **Permanent Public Links** | `_redirects` (Git) | Auto via Wrangler Direct Upload (~20s) · 0 build quota | Unlimited clicks · 0 Worker quota · up to 2,100 rules |
| **Quick Private Links** | Cloudflare Workers KV | Instant (`< 1s`) via `/maker` PWA · **0 deploys** | 100k reads/day · 1k writes/day · unlisted from GitHub |

---

## Permanent Links

> Auto-synced from [`_redirects`](./_redirects) by GitHub Actions on every push to `main`. Internal routes starting with `/_` (such as `/_assets/favicon`) are excluded automatically.

<!-- LINKS:START -->

### Identity & Main Hubs

| Short URL | Destination |
| :--- | :--- |
| [https://drrkm.pages.dev/me](https://drrkm.pages.dev/me) | <https://gravatar.com/rishabhkrm> |
| [https://drrkm.pages.dev/gh](https://drrkm.pages.dev/gh) | <https://github.com/rishabhkrmahato> |
| [https://drrkm.pages.dev/web](https://drrkm.pages.dev/web) | <https://rishabhkrmahato.github.io> |
| [https://drrkm.pages.dev/lt](https://drrkm.pages.dev/lt) | <https://linktr.ee/rishabhkrm> |
| [https://drrkm.pages.dev/upi](https://drrkm.pages.dev/upi)<br>[https://drrkm.pages.dev/pay](https://drrkm.pages.dev/pay) | <https://rishabhkrmahato.github.io/upi.html> |

### Socials

| Short URL | Destination |
| :--- | :--- |
| [https://drrkm.pages.dev/yt](https://drrkm.pages.dev/yt) | <https://www.youtube.com/@rishabhkrm> |
| [https://drrkm.pages.dev/ig/pixels](https://drrkm.pages.dev/ig/pixels) | <https://www.instagram.com/rishabhkrm.pixels> |
| [https://drrkm.pages.dev/ig](https://drrkm.pages.dev/ig) | <https://www.instagram.com/rishabhkrm> |
| [https://drrkm.pages.dev/x](https://drrkm.pages.dev/x) | <https://x.com/rishabhkrm> |
| [https://drrkm.pages.dev/li](https://drrkm.pages.dev/li) | <https://www.linkedin.com/in/rishabhkrm> |
| [https://drrkm.pages.dev/th](https://drrkm.pages.dev/th) | <https://www.threads.net/@rishabhkrm> |
| [https://drrkm.pages.dev/fb](https://drrkm.pages.dev/fb) | <https://www.facebook.com/rishabhkrm> |
| [https://drrkm.pages.dev/pin](https://drrkm.pages.dev/pin) | <https://www.pinterest.com/rishabhkrmahato/> |
| [https://drrkm.pages.dev/tw](https://drrkm.pages.dev/tw) | <https://twitch.tv/rishabhkrm> |
| [https://drrkm.pages.dev/stk](https://drrkm.pages.dev/stk) | <https://stackoverflow.com/users/13811022/rishabhkrm> |
| [https://drrkm.pages.dev/gitl](https://drrkm.pages.dev/gitl) | <https://gitlab.com/rishabhkrm> |

### Gaming, Media & Reviews

| Short URL | Destination |
| :--- | :--- |
| [https://drrkm.pages.dev/steam](https://drrkm.pages.dev/steam) | <https://steamcommunity.com/id/rishabhkrm> |
| [https://drrkm.pages.dev/simkl](https://drrkm.pages.dev/simkl) | <https://simkl.com/9146065> |
| [https://drrkm.pages.dev/ytm](https://drrkm.pages.dev/ytm) | <https://music.youtube.com/@rishabhkrm> |
| [https://drrkm.pages.dev/gmaps](https://drrkm.pages.dev/gmaps) | <https://www.google.com/maps/contrib/117507521715756662572/> |

### Messaging & Contact

| Short URL | Destination |
| :--- | :--- |
| [https://drrkm.pages.dev/tg](https://drrkm.pages.dev/tg) | <https://t.me/rishabhkrm> |
| [https://drrkm.pages.dev/dc](https://drrkm.pages.dev/dc) | <https://discord.com/users/1219433904717566104> |
| [https://drrkm.pages.dev/wa](https://drrkm.pages.dev/wa) | <https://wa.me/917002904839> |
| [https://drrkm.pages.dev/mail](https://drrkm.pages.dev/mail) | Static email helper page (`mail/index.html`) |

### Projects & Web Tools

| Short URL | Destination |
| :--- | :--- |
| [https://drrkm.pages.dev/slate](https://drrkm.pages.dev/slate) | <https://rishabhkrmahato.github.io/slate/> |
| [https://drrkm.pages.dev/dereddit](https://drrkm.pages.dev/dereddit) | <https://rishabhkrmahato.github.io/de-reddit/> |
| [https://drrkm.pages.dev/gists](https://drrkm.pages.dev/gists) | <https://rishabhkrmahato.github.io/my-gists/> |
| [https://drrkm.pages.dev/simklhub](https://drrkm.pages.dev/simklhub) | <https://rishabhkrmahato.github.io/simkl-search-hub/> |

### Dynamic Shortcuts

| Short URL | Destination |
| :--- | :--- |
| `https://drrkm.pages.dev/gh/*` | `https://github.com/rishabhkrmahato/:splat` |
| `https://drrkm.pages.dev/io/*` | `https://rishabhkrmahato.github.io/:splat` |

<!-- LINKS:END -->

---

## Repository Map

```text
my-links/
├── _redirects                    # Permanent public links (302) + internal /_assets/favicon
├── _routes.json                  # Auto-generated — keeps permanent & internal routes 100% static
├── routes.json                   # Auto-generated public directory data (for index, 404 & /maker)
├── _headers                      # Sends X-Robots-Tag: noindex, nofollow globally
├── robots.txt                    # Blocks search engine crawling
├── index.html                    # Obsidian Atelier link hub, router, procedural tagline & offline QR
├── 404.html                      # Auto-pausing fallback with typo rescue & autocomplete
├── assets/                       # Shared theme.{css,js} (tokens & marquee), hub.{css,js}, tagline.js, mesh.js, qr.js & self-hosted fonts/
├── mail/                         # Direct mailto: helper route (/mail)
├── maker/                        # Password-protected Link Maker PWA (modular maker.{css,js}, sw.js & self-contained icons)
├── functions/
│   ├── [[path]].js               # Root KV resolver for unlisted quick links
│   └── _api/links.js             # Authenticated KV API powering the Link Maker PWA
├── scripts/
│   └── sync_repo.py              # Regenerates README.md, _routes.json & routes.json
├── .github/workflows/
│   └── sync-and-deploy.yml       # Auto-syncs & Direct Uploads via Wrangler on site changes
├── .gitignore                    # Excludes local .dev.vars, .wrangler/, and _dist/
└── LICENSE                       # MIT License at repository root
```

---

## Maintenance Guide (Future-Me Cheat Sheet)

A quick public-safe reference so this repo still makes instant sense months from now.

### 1. Committing vs. Deploying
* Hosted on **Cloudflare Pages** under project **`drrkm`** (`drrkm.pages.dev`).
* **Automatic Git deployments stay OFF** in Cloudflare; GitHub Actions pushes live via **Wrangler Direct Upload** (`0` of the 500 monthly Cloudflare build slots).
* **Site/function push to `main`:** Runs `scripts/sync_repo.py`, commits synced files (`[skip ci]`), stages `_dist/`, and auto-deploys via Wrangler whenever deployable files (`_headers`, `_redirects`, `_routes.json`, `index.html`, `404.html`, `robots.txt`, `routes.json`, `assets/`, `mail/`, `maker/`, `functions/`, or `sync-and-deploy.yml`) change — or when sync updates `_routes.json` / `routes.json`.
* **Docs-only commits (`README.md`, `AI_CONTEXT.md`, `LICENSE`):** Still sync automatically, and **skip deploy**. Include **`[deploy]`** in the commit message to force-deploy, or run **Sync README & Conditional Deploy** manually via `workflow_dispatch`.
* **Local `/maker` sandbox:** Create a gitignored `.dev.vars` containing `ADMIN_TOKEN=dev-local-token`, then run `npx wrangler pages dev . --kv=LINKS` (never touches live KV).
* **PC workflow habit:** Always run **`git pull`** (or click **Pull** in GitHub Desktop) before editing locally, because GitHub Actions commits synced files back to `main`.

### 2. Cross-Repo Dependencies
* **Personal Brand Favicon (`/_assets/favicon`):** Public pages (`index.html`, `404.html`, and `mail/index.html`) load their tab icon through the internal redirect `/_assets/favicon` → `https://rishabhkrmahato.github.io/assets/icons/favicon.png` (single source of truth in the main website repo; automatically hidden from the public hub & README tables by its `/_` prefix while remaining 100% static in `_routes.json`).
* **Keeping it synced:**
  * Updating the icon image with the **same filename & extension** (`favicon.png`) in `rishabhkrmahato.github.io` propagates here automatically with **zero commits**.
  * If you ever change the **extension or path** (e.g., `favicon.png` → `favicon.svg` or `.ico`), update the single `/_assets/favicon` line in [`_redirects`](./_redirects) and push to `main` (auto-deploys via Wrangler Direct Upload).
* **Local exception (`/maker`):** The Link Maker PWA intentionally keeps its own local obsidian/amber chain-link icons inside `maker/` (`favicon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-*.png`) so the installed Windows/Android app stays visually distinct and self-contained offline.

### 3. Adding New Links
* **Permanent / public link:** Add a lowercase `302` rule above the `Internal & Cross-Repo Assets` / `DYNAMIC RULES` blocks in [`_redirects`](./_redirects). Grouping multiple aliases to the same destination URL automatically merges them into one clean row in this README and one card on the home page (with an alias switcher inside the QR modal).
* **Internal non-public redirect:** Prefix with `/_` (e.g., `/_assets/...`) — `sync_repo.py` keeps it static in `_routes.json` while omitting it from `README.md` and `routes.json`.
* **Quick / private / temporary link:** Open the installed **DRRKM Links** PWA (at `/maker`) or share any URL straight to it from Android — saves to KV instantly with optional expiry, alias rename support, and zero deploys.

### 4. Dashboard Bindings & Secrets Checklist
If you ever migrate, debug, or rotate credentials, these are the exact names expected by the code *(no secret values are ever stored in this repo)*:

* **Cloudflare Pages → `drrkm` → Settings → Bindings:**
  * KV Namespace **`DRRKM_LINKS`** bound as variable name **`LINKS`**
* **Cloudflare Pages → `drrkm` → Settings → Variables and Secrets:**
  * Encrypted Secret **`ADMIN_TOKEN`** — unlocks `/maker` (update here if you ever forget or want to rotate your password)
* **GitHub Repo → Settings → Secrets and variables → Actions:**
  * Repository Secret **`CLOUDFLARE_ACCOUNT_ID`** — Cloudflare account ID
  * Repository Secret **`CLOUDFLARE_API_TOKEN`** — API token scoped to **`Account → Cloudflare Pages → Edit`**

### 5. Quotas & Limits Worth Remembering
* **`_routes.json` cap:** Cloudflare allows **100 total include/exclude rules**. Keep permanent + internal links under ~85 so every static route bypasses Functions completely (extra rules still work via pass-through, just counting as Function requests).
* **Workers & KV free tier:** **100,000** Function requests/day and **100,000** KV reads/day (resets daily at **00:00 UTC / 05:30 IST**). Permanent `_redirects` links never touch this quota.
* **Privacy boundary:** `_redirects` and `routes.json` are public. Never place private or token-bearing URLs in `_redirects` — always use `/maker` (KV) for those.

### 6. Refreshing PWA Icons or Cache on Android & Windows
If you ever tweak files inside `maker/` or shared `assets/` (like CSS/JS, icons, or `manifest.webmanifest`):
1. Bump `CACHE_NAME` in `maker/sw.js` (e.g., `drrkm-maker-v5` → `drrkm-maker-v6`).
2. Push to `main` (auto-deploys via Wrangler Direct Upload in ~20s).
3. Tap **Update** in the `/maker` header to clear cached PWA assets & reload (vs **Refresh**, which syncs live KV & `_redirects` lists without losing form drafts), or uninstall & reinstall the **DRRKM Links** PWA on Android/Windows to refresh app icons.

---

## License

Source code is licensed under the [MIT License](./LICENSE). The personal handwriting font `assets/fonts/rishabhkrm.woff2` is **All Rights Reserved** and excluded from MIT — see [`assets/fonts/FONT-LICENSE.txt`](./assets/fonts/FONT-LICENSE.txt). Sibling third-party webfonts in `assets/fonts/` remain under their original SIL Open Font License terms.
