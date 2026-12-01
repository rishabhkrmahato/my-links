const CACHE_NAME = "drrkm-maker-v1";
const SHELL_FILES = [
  "/maker/",
  "/maker/index.html",
  "/maker/manifest.webmanifest",
  "/maker/icon-192.png",
  "/maker/icon-512.png"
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
  // Never cache API calls or non-GET requests
  if (event.request.method !== "GET" || url.pathname.startsWith("/_api/")) {
    return;
  }

  // Network-first for /maker/ so updates arrive immediately while still supporting offline shell
  if (url.pathname.startsWith("/maker/")) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((r) => r || caches.match("/maker/index.html")))
    );
  }
});
