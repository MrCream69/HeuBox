// Speichert die Seite auf dem Handy, damit sie ohne Internet laeuft
const LAGER = "heu-timer-3";
const DATEIEN = ["./", "index.html", "manifest.webmanifest", "icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: "reload" })))).then(() => self.skipWaiting()));
});
// Alte Versionen loeschen
self.addEventListener("activate", e => e.waitUntil(
  caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith("heu-timer") && n !== LAGER).map(n => caches.delete(n))))
    .then(() => self.clients.claim())
));

// Sofort aus dem Speicher antworten, im Hintergrund aktualisieren
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const lager = await caches.open(LAGER);
    const alt = await lager.match(e.request);
    const neu = fetch(e.request).then(async r => {
      if (r.ok) await lager.put(e.request, r.clone());
      return r;
    });
    if (alt) { e.waitUntil(neu.catch(() => {})); return alt; }
    return neu;
  })());
});
