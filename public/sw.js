/* Mobic AI service worker.
 * Lets the app open and run offline (notes, flashcards, saved chats, saved papers all live on the device).
 * The tutor and marking need a connection, so /api/ is never touched here.
 * Pages: network first, falling back to the last copy. Built files (hashed, never change): cache first.
 */
const VERSION = "v3";
const PAGES = `mobic-pages-${VERSION}`;
const ASSETS = `mobic-assets-${VERSION}`;
const MAX_ASSETS = 300;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((c) => c.add(new Request("/", { cache: "reload" })))
      .catch(() => {})
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("mobic-") && k !== PAGES && k !== ASSETS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const trim = async (name, max) => {
  const c = await caches.open(name);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
};

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || req.headers.has("RSC") || url.searchParams.has("_rsc")) return;
  if (req.headers.has("range")) return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && url.pathname === "/") {
            const copy = res.clone();
            caches.open(PAGES).then((c) => c.put("/", copy));
          }
          return res;
        })
        .catch(async () => (await caches.match("/", { cacheName: PAGES })) || new Response("You are offline.", { status: 503, headers: { "Content-Type": "text/plain" } })),
    );
    return;
  }

  const isBuilt = url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/");
  if (isBuilt) {
    event.respondWith(
      caches.open(ASSETS).then(async (c) => {
        const hit = await c.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) {
          c.put(req, res.clone()).then(() => trim(ASSETS, MAX_ASSETS));
        }
        return res;
      }),
    );
    return;
  }

  // Everything else on our own origin (logo, manifest): show the cached copy at once, refresh it in the background.
  event.respondWith(
    caches.open(ASSETS).then(async (c) => {
      const hit = await c.match(req);
      const fresh = fetch(req)
        .then((res) => {
          if (res.ok) c.put(req, res.clone());
          return res;
        })
        .catch(() => hit);
      return hit || fresh;
    }),
  );
});
