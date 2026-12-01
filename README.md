# my-links (`drrkm.pages.dev`)

Personal custom URL redirect hub powered by **Cloudflare Pages** — zero ads, zero tracking, full link ownership.

* **Permanent Links (`_redirects`):** 100% static redirects with unlimited clicks and full Git history.
* **Quick Private Links (Workers KV):** Instant (`< 1s`), unlisted root-level short links managed via the password-protected **Link Maker PWA** (`/maker`), requiring zero deploys.

## Permanent Links

<!-- LINKS:START -->

### Identity & Main Hubs

| Short URL | Destination |
| :--- | :--- |
| [https://drrkm.pages.dev/me](https://drrkm.pages.dev/me) | <https://gravatar.com/rishabhkrm> |
| [https://drrkm.pages.dev/gh](https://drrkm.pages.dev/gh) | <https://github.com/rishabhkrmahato> |
| [https://drrkm.pages.dev/web](https://drrkm.pages.dev/web) | <https://rishabhkrmahato.github.io> |
| [https://drrkm.pages.dev/lt](https://drrkm.pages.dev/lt) | <https://linktr.ee/rishabhkrm> |

### Socials

| Short URL | Destination |
| :--- | :--- |
| [https://drrkm.pages.dev/yt](https://drrkm.pages.dev/yt) | <https://www.youtube.com/@rishabhkrm> |
| [https://drrkm.pages.dev/ig/pixels](https://drrkm.pages.dev/ig/pixels) | <https://www.instagram.com/rishabhkrm.pixels> |
| [https://drrkm.pages.dev/ig](https://drrkm.pages.dev/ig) | <https://www.instagram.com/rishabhkrm> |
| [https://drrkm.pages.dev/x](https://drrkm.pages.dev/x) | <https://x.com/rishabhkrm> |
| [https://drrkm.pages.dev/li](https://drrkm.pages.dev/li) | <https://www.linkedin.com/in/rishabhkrm> |
| [https://drrkm.pages.dev/rd](https://drrkm.pages.dev/rd) | <https://www.reddit.com/user/REDACTED> |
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
| [https://drrkm.pages.dev/upi](https://drrkm.pages.dev/upi)<br>[https://drrkm.pages.dev/pay](https://drrkm.pages.dev/pay) | <https://rishabhkrmahato.github.io/upi.html> |

### Dynamic Shortcuts

| Short URL | Destination |
| :--- | :--- |
| `https://drrkm.pages.dev/gh/*` | `https://github.com/rishabhkrmahato/:splat` |
| `https://drrkm.pages.dev/io/*` | `https://rishabhkrmahato.github.io/:splat` |

<!-- LINKS:END -->

## Repository Layout

```text
.
├── _redirects                    # Permanent shortlink rules (302 redirects)
├── _routes.json                  # Auto-generated — keeps permanent links 100% static
├── routes.json                   # Auto-generated public route manifest for index & 404
├── _headers                      # Blocks search indexing (X-Robots-Tag)
├── robots.txt                    # Blocks web crawlers
├── index.html                    # Command-bar router, auto-synced directory & offline QR
├── 404.html                      # Fuzzy-matching & auto-pause fallback page
├── mail/                         # Direct email helper route (/mail)
├── maker/                        # Password-protected Link Maker PWA (/maker)
├── functions/
│   ├── [[path]].js               # Root KV redirect resolver + 404 fallback
│   └── _api/links.js             # Authenticated KV API for Link Maker
├── scripts/sync_repo.py          # Syncs README.md, _routes.json & routes.json
└── .github/workflows/
    └── sync-and-deploy.yml       # Auto-syncs on every push; deploys on [deploy]
```

## Workflow

* **Normal commits to `main`:** GitHub Actions automatically updates `README.md`, `_routes.json`, and `routes.json` — **0 Cloudflare deploys used**.
* **Publish permanent changes live:** Include `[deploy]` in your commit summary (e.g., `[deploy] add /notes`) or run **Sync README & Conditional Deploy** manually from the GitHub **Actions** tab.
* **Create instant quick links:** Open `https://drrkm.pages.dev/maker` (or share any URL directly to the installed PWA on Android).
