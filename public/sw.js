// Service worker : app shell en cache, mise à jour en arrière-plan
const VERSION = "__BUILD__";
const CACHE = "op8mars-" + VERSION;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "index.html", "css/style.css", "css/enquete.css", "js/app.js", "manifest.webmanifest"])).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  // Ne jamais intercepter l'auth Firebase ni les API Google
  if (url.pathname.startsWith("/__/") || /googleapis\.com$|firebaseio|identitytoolkit|securetoken/.test(url.hostname)) return;
  const sameOrigin = url.origin === location.origin;
  const isStatic = sameOrigin || /gstatic\.com$|fonts\.googleapis\.com$/.test(url.hostname);
  if (!isStatic) return;
  // Réseau d'abord pour le HTML, stale-while-revalidate pour le reste
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match("index.html"))));
    return;
  }
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const cached = await c.match(e.request);
      const net = fetch(e.request).then((r) => { if (r.ok || r.type === "opaque") c.put(e.request, r.clone()); return r; }).catch(() => cached);
      return cached || net;
    })
  );
});
