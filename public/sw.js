// Keeps the site's code and images in the browser between visits.
// The server lets browsers keep files for only 4 hours, so later visits downloaded everything
// again. Here:
// - /_astro/ files carry a content hash in their name, so a cached copy is always right: cache first.
// - /assets/ files keep their names across builds: answer from the cache at once, refresh it behind.
// - Pages go to the network first, so a new build shows at once; the cache answers offline.
// - Everything else (the preview sites, market data) is left to the browser.
const CODE = "code-v1";
const ASSETS = "assets-v1";
const PAGES = "pages-v1";
const KEEP = [CODE, ASSETS, PAGES];

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/** Old builds' hashed files pile up: keep the newest entries only. */
async function trim(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (const req of keys.slice(0, Math.max(0, keys.length - max))) await cache.delete(req);
}

async function cacheFirst(req) {
  const cache = await caches.open(CODE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone()).then(() => trim(CODE, 60));
  return res;
}

async function staleWhileRevalidate(req, e) {
  const cache = await caches.open(ASSETS);
  const hit = await cache.match(req);
  const fresh = fetch(req).then((res) => {
    if (res.ok && res.status === 200) cache.put(req, res.clone());
    return res;
  });
  if (hit) {
    e.waitUntil(fresh.catch(() => {}));
    return hit;
  }
  return fresh;
}

async function networkFirst(req) {
  const cache = await caches.open(PAGES);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req);
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const p = url.pathname;
  if (p.startsWith("/previews/") || p.startsWith("/dl/")) return;
  // Range requests (video) need the server's partial answers.
  if (req.headers.has("range")) return;
  if (p.startsWith("/_astro/")) e.respondWith(cacheFirst(req));
  else if (p.startsWith("/assets/") || /^\/(favicon|apple-touch-icon)[^/]*\.png$/.test(p)) e.respondWith(staleWhileRevalidate(req, e));
  else if (req.mode === "navigate" && !p.startsWith("/demo/")) e.respondWith(networkFirst(req));
});
