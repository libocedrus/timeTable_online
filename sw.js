const CACHE_NAME = "timeTable-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./styles/reset.css",
  "./styles/tokens.css",
  "./styles/app.css",
  "./scripts/app.js",
  "./scripts/storage.js",
  "./scripts/core/format.js",
  "./scripts/core/gcd.js",
  "./scripts/core/time.js",
  "./scripts/core/plant.js",
  "./scripts/core/modules.js",
  "./data/presets.js",
  "./assets/icons/icon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(event.request);
    })
  );
});
