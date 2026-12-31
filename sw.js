// Wait for an explicit update request or for all old windows to close.
const prefix = `logogo:${self.registration.scope}:`;
const current = prefix + "v6";
const base = self.registration.scope;
const assets = new Set([
  "index.html", "style.css", "app.js", "pwa.js", "engine.js",
  "vendor/logo.js", "vendor/turtle.js", "vendor/floodfill.js",
  "turtle.svg", "cursor.svg", "meadow.svg", "manifest.webmanifest",
  "icons/apple-touch-icon.png", "icons/icon-192.png",
  "icons/icon-512.png", "icons/maskable-512.png",
].map(path => new URL(path, base).href));

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(current);
    await cache.addAll([...assets].map(url => new Request(url, { cache: "reload" })));
  })());
});

self.addEventListener("message", event => {
  if (event.data?.type === "APPLY_UPDATE") event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== current)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  url.search = "";
  url.hash = "";
  const key = url.href === base ? new URL("index.html", base).href : url.href;
  if (!assets.has(key)) return;
  event.respondWith(caches.match(key, { cacheName: current })
    .then(response => response || fetch(request)));
});
