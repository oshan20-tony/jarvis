// Service worker de Jarvis: lo mínimo para poder instalarlo como app.
// Estrategia: red primero (así ves siempre la última versión) y, si no hay red, lo guardado.
const V = "jarvis-v5";
const BASE = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  // Solo archivos propios; Spotify, el tiempo y las fuentes van directos a internet.
  if (e.request.method !== "GET" || u.origin !== location.origin || u.search) return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copia = r.clone(); caches.open(V).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))
  );
});
