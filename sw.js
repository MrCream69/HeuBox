// Speichert die Seite auf dem Handy, damit sie ohne Internet laeuft
const LAGER = "heu-timer";
const DATEIEN = ["./", "index.html", "manifest.webmanifest", "icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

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
