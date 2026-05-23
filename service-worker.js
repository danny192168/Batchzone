// sw.js
const CACHE_NAME = "pwa-v1";
const ASSETS_TO_PRECACHE = [
  "./",
  "./index.html",
  "./start.html",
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
  // CDN assets
  "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/7.0.1/css/all.min.css",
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
              // Use CORS mode for CDN resources
              const resp = await fetch(url, { mode: "cors", credentials: "omit" });
              if (!resp || !resp.ok) {
                console.warn("SW precache skipped (bad response):", url, resp && resp.status);
                return;
              }

              // Put the resource in cache
              await cache.put(url, resp.clone());

              // If this is a CSS file, try to parse and preload any referenced font files
              const contentType = resp.headers.get("content-type") || "";
              if (contentType.includes("text/css")) {
                try {
                  const text = await resp.text();
                  const urlMatches = Array.from(text.matchAll(/url\(["']?([^"')]+)["']?\)/g)).map(
                    (m) => m[1],
                  );
                  await Promise.all(
                    urlMatches
                      .filter((u) => u && !u.startsWith("data:"))
                      .map(async (u) => {
                        try {
                          // Resolve relative URLs against the CSS file
                          const resolved =
                            u.startsWith("http") || u.startsWith("//")
                              ? u.startsWith("//")
                                ? "https:" + u
                                : u
                              : new URL(u, url).href;
                          const fontResp = await fetch(resolved, {
                            mode: "cors",
                            credentials: "omit",
                          });
                          if (fontResp && fontResp.ok) {
                            await cache.put(resolved, fontResp.clone());
                          }
                        } catch (err) {
                          console.warn("Failed to fetch referenced asset", u, err);
                        }
                      }),
                  );
                } catch (err) {
                  console.warn("Failed to parse CSS for assets:", url, err);
                }
              }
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
