/* Effabile service worker: safe caching for static sites (GitHub Pages). */

const VERSION = "v1";
const STATIC = `effabile-static-${VERSION}`;
const HTML = `effabile-html-${VERSION}`;
const DATA = `effabile-data-${VERSION}`;

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith("effabile-") && ![STATIC, HTML, DATA].includes(k))
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const accept = req.headers.get("accept") || "";
  const isHTML = accept.includes("text/html");
  const isJSON = url.pathname.endsWith(".json");

  if (isHTML) {
    event.respondWith(networkFirst(req, HTML));
    return;
  }

  if (isJSON) {
    event.respondWith(networkFirst(req, DATA));
    return;
  }

  event.respondWith(staleWhileRevalidate(req, STATIC));
});

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req);
  if (cached) return cached;
  const fresh = await fetch(req);
  if (fresh.ok) cache.put(req, fresh.clone());
  return fresh;
}

async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req);

  const update = fetch(req)
    .then((fresh) => {
      if (fresh.ok) cache.put(req, fresh.clone());
      return fresh;
    })
    .catch(() => null);

  return cached || (await update) || cached;
}

async function networkFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const fresh = await fetch(req);
    if (fresh.ok) cache.put(req, fresh.clone());
    return fresh;
  } catch {
    const cached = await cache.match(req);
    if (cached) return cached;
    throw new Error("Offline and no cache.");
  }
}
