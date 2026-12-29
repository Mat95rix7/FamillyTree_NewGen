/* Service Worker de l'application My Genealogy (PWA) */

const SW_VERSION = "v2";
const CACHE_PREFIX = "genealogy-";
const STATIC_CACHE = `${CACHE_PREFIX}static-${SW_VERSION}`;
const RUNTIME_CACHE = `${CACHE_PREFIX}runtime-${SW_VERSION}`;
const OFFLINE_URL = "/offline.html";
const MAX_RUNTIME_ENTRIES = 80;
const MAX_STATIC_ENTRIES = 200;

// En développement, on n'intercepte pas les assets Next.js
// pour ne pas servir de chunks obsolètes pendant le HMR.
const IS_DEV = new URL(self.location.href).searchParams.get("dev") === "1";

const PRECACHE_URLS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/arbre.png",
  "/default.png",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/icons/icon-maskable-192x192.png",
  "/icons/icon-maskable-512x512.png",
  "/icons/apple-touch-icon.png",
];

const STATIC_ASSET_PATTERN =
  /\.(?:png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|css|js)$/i;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      await Promise.all(
        PRECACHE_URLS.map((url) =>
          cache
            .add(new Request(url, { cache: "reload" }))
            .catch(() => undefined)
        )
      );
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith(CACHE_PREFIX) &&
              key !== STATIC_CACHE &&
              key !== RUNTIME_CACHE
          )
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (data === "SKIP_WAITING" || data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.length - maxEntries;
  await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response && response.ok && response.type === "basic") {
    const cache = await caches.open(STATIC_CACHE);
    await cache.put(request, response.clone());
    trimCache(STATIC_CACHE, MAX_STATIC_ENTRIES).catch(() => undefined);
  }
  return response;
}

function staleWhileRevalidate(event, request) {
  // Mise à jour en arrière-plan du cache (le SW reste actif le temps du fetch).
  const updatePromise = caches
    .open(RUNTIME_CACHE)
    .then(async (cache) => {
      const response = await fetch(request);
      if (response && response.ok && response.type === "basic") {
        await cache.put(request, response.clone());
        await trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES);
      }
      return response;
    });

  event.waitUntil(updatePromise.catch(() => undefined));

  event.respondWith(
    (async () => {
      const cache = await caches.open(RUNTIME_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;

      try {
        const response = await updatePromise;
        return response || Response.error();
      } catch {
        return Response.error();
      }
    })()
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Les API et l'authentification ne sont jamais mises en cache.
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/")) {
    return;
  }

  // Navigations : réseau d'abord, page hors-ligne en secours.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const offline = await caches.match(OFFLINE_URL);
        if (offline) return offline;

        return new Response(
          "<!doctype html><html lang=\"fr\"><meta charset=\"utf-8\"><title>Hors ligne</title><body><h1>Vous êtes hors ligne</h1><p>Reconnectez-vous à Internet puis réessayez.</p></body></html>",
          {
            status: 503,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          }
        );
      })
    );
    return;
  }

  if (IS_DEV) return;

  // Assets immuables Next.js et icônes de l'application : cache d'abord.
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Manifest, images optimisées et médias : cache + revalidation en arrière-plan.
  if (
    url.pathname === "/manifest.webmanifest" ||
    url.pathname.startsWith("/_next/image") ||
    STATIC_ASSET_PATTERN.test(url.pathname)
  ) {
    staleWhileRevalidate(event, request);
  }
});
