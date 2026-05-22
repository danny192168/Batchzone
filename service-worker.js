// sw.js
const CACHE_NAME = "pwa-v1";
const ASSETS_TO_PRECACHE = [
  "./",
  "./index.html",
  "./notice.html",
  "./rolecards.html",
  "./setup.html",
  "./timer.html",
  "./vote.html",
  "./wordlist-panel.html",
  "./manifest.json",
  "./styles/index.css",
  "./styles/output.css",
  "./styles/card-flip.css",
  "./styles/impostor.css",
  "./styles/panel.css",
  "./styles/pattern.css",
  "./styles/setup.css",
  "./scripts/index.js",
  "./scripts/panel.js",
  "./scripts/rolecards.js",
  "./scripts/setup.js",
  "./scripts/timer.js",
  "./scripts/vote.js",
  "./scripts/wordlist.js",
  "./images/logo-icon.svg",
  "./images/logo.svg",
  "./images/draft1.png",
  "./images/draft2.png",
  "./images/game2.jpg",
  "./Pinoy Henyo/index.html",
  "./Pinoy Henyo/index.css",
  "./Pinoy Henyo/index.js",
  "./Pinoy Henyo/henyo-wordlist.js",
  "./Pinoy Henyo/timer.html",
  "./Pinoy Henyo/timer.js",
  "./Pinoy Henyo/celebrate.gif",
  // Add ALL static resources your app needs offline
];

// Install: Pre-cache all essential assets (robust: fetch each and cache successes)
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE_NAME);
        const urls = ASSETS_TO_PRECACHE.map((a) => (typeof a === "string" ? encodeURI(a) : a));

        await Promise.all(
          urls.map(async (url) => {
            try {
              const resp = await fetch(url, { credentials: "same-origin" });
              if (!resp || !resp.ok) {
                console.warn("SW precache skipped (bad response):", url, resp && resp.status);
                return;
              }
              await cache.put(url, resp.clone());
            } catch (err) {
              console.warn("SW precache fetch failed for:", url, err);
            }
          }),
        );
      } catch (err) {
        console.error("SW precache overall error:", err);
      }
    })(),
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
            return caches.match("./index.html");
          }
          return new Response("Offline", { status: 408 });
        });
    }),
  );
});
