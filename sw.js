const CACHE_NAME = "asahikawa-guide-v4";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./spots.html",
  "./itinerary.html",
  "./nearby.html",
  "./assets/guide.css",
  "./assets/favicon.svg",
  "./assets/optimized/asahikawa-winter-cover-v2.jpg",
  "./manifest.json",
  "./data/places-data.js",
  "./data/road-status.json"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isFreshFirst = url.pathname.endsWith(".html") || url.pathname.endsWith("/") || url.pathname.endsWith("road-status.json");
  if (isFreshFirst) {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
        }
        return response;
      }).catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => cached || fetch(request).then(response => {
      if (response.ok) {
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
      }
      return response;
    }))
  );
});
