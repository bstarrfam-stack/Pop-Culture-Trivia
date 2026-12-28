// Keeps a copy of the game on the device. It opens from that copy right away,
// and quietly downloads any newer files for next time when there's a connection.
const CACHE = "pop-culture-trivia";
const FILES = ["./", "index.html", "style.css", "app.js", "trivia.json",
               "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(FILES.map(f => new Request(f, { cache: "reload" })))));
});

self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(req, { ignoreSearch: true });
    const update = fetch(req.url, { cache: "no-cache" }).then(async res => {
      if (res.ok) await cache.put(req.url.split("?")[0], res.clone());
      return res;
    });
    if (!saved) return update;
    event.waitUntil(update.catch(() => {}));
    return saved;
  })());
});
