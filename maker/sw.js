const CACHE_NAME = "drrkm-maker-v13";
const SHELL_FILES = [
  "/maker/",
  "/maker/index.html",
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
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES)).catch(() => {})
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
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.pathname.startsWith("/_api/")) {
    return;
  }

  if (url.pathname.startsWith("/maker/") || url.pathname.startsWith("/assets/")) {
    const cacheable = !url.search;
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res.ok && cacheable) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() =>
          (cacheable ? caches.match(event.request) : Promise.resolve(null))
            .then((r) => r || (url.pathname.startsWith("/maker/") ? caches.match("/maker/index.html") : Response.error()))
        )
    );
  }
});
