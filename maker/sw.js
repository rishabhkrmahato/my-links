const CACHE_NAME = "drrkm-maker-v10";
const SHELL_FILES = [
  "/maker/",
  "/maker/index.html",
  "/maker/manifest.webmanifest",
  "/maker/favicon.svg",
  "/maker/icon-192.png",
  "/maker/icon-512.png",
  "/maker/icon-maskable-192.png",
  "/maker/icon-maskable-512.png"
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

  if (url.pathname.startsWith("/maker/")) {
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
            .then((r) => r || caches.match("/maker/index.html"))
        )
    );
  }
});
