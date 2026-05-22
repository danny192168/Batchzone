// sw.js
const CACHE_NAME = "pwa-v1";
const ASSETS_TO_PRECACHE = [
  "/",
  "/index.html",
  "/css/style.css",
  "/js/app.js",
  "/images/logo.png",
  "/manifest.json",
  // Add ALL static resources your app needs offline
];

// Install: Pre-cache all essential assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_PRECACHE);
    }),
  );
  self.skipWaiting(); // Activate immediately
});

// Activate: Clean old caches, claim all clients
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keyList) => {
        return Promise.all(
          keyList.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
        );
      })
      .then(() => self.clients.claim()),
  );
});

// Fetch: Offline-first strategy
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((responseFromCache) => {
      if (responseFromCache) {
        return responseFromCache; // Serve from cache first
      }

      return fetch(event.request)
        .then((response) => {
          if (!response || response.status !== 200 || event.request.method !== "GET") {
            return response;
          }

          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });

          return response;
        })
        .catch(() => {
          // Offline fallback for navigation
          if (event.request.mode === "navigate") {
            return caches.match("/index.html");
          }
          return new Response("Offline", { status: 408 });
        });
    }),
  );
});
