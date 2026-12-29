// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/my-links
const CACHE_NAME = "drrkm-maker-v19";
const SHELL_FILES = [
  "/maker/",
  "/maker/maker.css",
  "/maker/maker.js",
  "/maker/manifest.webmanifest",
  "/maker/favicon.svg",
  "/maker/icon-192.png",
  "/maker/icon-512.png",
  "/maker/icon-maskable-192.png",
  "/maker/icon-maskable-512.png",
  "/assets/theme.css",
  "/assets/theme.js",
  "/assets/qr.js",
  "/assets/fonts/newsreader-roman.woff2",
  "/assets/fonts/newsreader-italic.woff2",
  "/assets/fonts/inter.woff2",
  "/assets/fonts/jetbrains-mono.woff2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(SHELL_FILES.map((u) => cache.add(u)))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/_api/") ||
    url.pathname === "/maker/sw.js"
  ) {
    return;
  }

  // Instant app-shell & Share Target navigation (cache-first SWR)
  if (
    event.request.mode === "navigate" &&
    (url.pathname === "/maker" || url.pathname === "/maker/" || url.pathname === "/maker/index.html")
  ) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      let cached = await cache.match("/maker/");
      if (!cached) {
        const legacy = await cache.match("/maker/index.html");
        if (legacy && !legacy.redirected) cached = legacy;
      }
      const revalidate = fetch("/maker/", { cache: "no-cache" })
        .then(async (res) => {
          if (res && res.ok && !res.redirected) {
            await cache.put("/maker/", res.clone());
          }
          return res;
        })
        .catch(() => null);
      if (cached) {
        event.waitUntil(revalidate);
        return cached;
      }
      const fresh = await revalidate;
      return fresh || Response.error();
    })());
    return;
  }

  // Cache-first SWR for static /maker/* and /assets/* files
  if (!url.search && (url.pathname.startsWith("/maker/") || url.pathname.startsWith("/assets/"))) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(event.request);
      const revalidate = fetch(event.request)
        .then(async (res) => {
          if (res && res.ok && !res.redirected) {
            await cache.put(event.request, res.clone());
          }
          return res;
        })
        .catch(() => null);
      if (cached) {
        event.waitUntil(revalidate);
        return cached;
      }
      const fresh = await revalidate;
      return fresh || Response.error();
    })());
  }
});
