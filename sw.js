// LababoChess Offline-Cache. Bei Änderungen an den Dateien VERSION erhöhen.
const VERSION = "lababochess-v6";
const FILES = [
  "./", "index.html", "css/app.css", "manifest.webmanifest",
  ...["data-openings", "data-courses", "data-puzzles", "data-eco", "data-stats", "core", "board", "home", "learn", "train", "play", "main"].map(f => `js/${f}.js`),
  "vendor/chess.min.js", "vendor/stockfish.js", "vendor/stockfish.wasm.js", "vendor/stockfish.wasm", "vendor/fonts.css",
  "vendor/fonts/manrope-latin.woff2", "vendor/fonts/manrope-latin-ext.woff2",
  "icons/icon-192.png", "icons/icon-512.png",
  ...["w","b"].flatMap(c => ["K","Q","R","B","N","P"].map(p => `pieces/${c}${p}.svg`))
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Erst vom lokalen Server (immer aktuell), ohne Server aus dem Cache.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  const key = e.request.mode === "navigate" ? "index.html" : e.request;
  e.respondWith(caches.open(VERSION).then(async cache => {
    // no-cache: beim Server nachfragen (ETag), damit Updates sofort ankommen
    const req = e.request.mode === "navigate" ? new Request(e.request.url) : e.request;
    try { const r = await fetch(req, {cache: "no-cache"}); if (r.ok) cache.put(key, r.clone()); return r; }
    catch (x) { return (await cache.match(key, {ignoreSearch: true})) || new Response("Offline", {status: 503}); }
  }));
});
